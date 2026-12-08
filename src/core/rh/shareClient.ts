import { createHash, randomUUID } from "node:crypto";
import type * as Rpc from "../rpc/contract";
import { redactSensitiveText, RhRpcError } from "../rpc/errors";
import { RhHttpError, type RhBridge } from "./bridge";
import { idOf, list, number, time, toSession } from "./client";
import { record, string } from "./nodeLifecycle";

const CLOUD = "https://rivethub.cloud";
const SHARE_TIMEOUT = 120_000;
const STATE_TTL = 10 * 60_000;
const MAX_PENDING = 64;

interface Selection {
  readonly sessionId: string;
  readonly conversationId: string;
}

interface DraftFlag {
  readonly number: number;
  readonly sessionId: string;
  readonly score: number;
  readonly text: string;
  readonly state: "open" | "keep" | "redact" | "map";
}

interface Draft {
  readonly id: string;
  readonly expires: number;
  readonly flags: readonly DraftFlag[];
  readonly warnings: readonly string[];
  readonly scanned: boolean;
  readonly terms: readonly string[];
}

interface Plan {
  readonly principal: string;
  readonly selection: readonly Selection[];
  readonly serverId?: string;
  readonly serverUrl: string;
  readonly recipient?: string;
  readonly includeArtifacts: boolean;
  draft: Draft;
  scanId?: string;
  busy: boolean;
}

interface Inspection {
  readonly expires: number;
  readonly principal: string;
  readonly codeHash: string;
  readonly serverId?: string;
  readonly label: string | null;
  readonly choices: readonly { n: number; decision: "import" | "hold_spans" }[];
}

type Requester = Pick<RhBridge, "request">;

function invalid(message: string): RhRpcError {
  return new RhRpcError({ code: "RH_BAD_REQUEST", message });
}

function unsupported(message: string): RhRpcError {
  return new RhRpcError({ code: "RH_UPSTREAM_ERROR", message });
}

function missing(message: string): RhRpcError {
  return new RhRpcError({ code: "RH_NOT_FOUND", message });
}

function required(value: string | null): string {
  if (!value) throw unsupported("RivetHub returned an incomplete sharing response.");
  return value;
}

function rows(body: unknown, key: string): unknown[] {
  const values = record(body)[key];
  if (!Array.isArray(values)) throw unsupported("RivetHub returned an invalid sharing response.");
  return values;
}

function caller(principal: string | undefined): string {
  if (!principal) throw new RhRpcError({ code: "RH_PERMISSION_DENIED", message: "Sharing requires an authenticated owner." });
  return principal;
}

function serverOrigin(text: string): string {
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw invalid("Enter an HTTPS share server origin.");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw invalid("Enter an HTTPS share server origin.");
  }
  return url.origin;
}

function shareCode(value: string): { code: string; origin: string } {
  const text = value.trim();
  if (text.startsWith("rhb1:")) {
    const match = /^rhb1:(?:([^/\s#]+)\/)?([A-Za-z0-9_-]+)#[A-Za-z0-9_-]+$/.exec(text);
    if (!match) throw invalid("Enter a complete RivetHub share code.");
    return { code: text, origin: match[1] ? serverOrigin(`https://${match[1]}`) : CLOUD };
  }
  try {
    const url = new URL(text);
    const id = url.pathname.split("/").at(-1);
    if (url.protocol === "https:" && !url.username && !url.password && !url.search &&
      id && /^[A-Za-z0-9_-]+$/.test(id) && /^#[A-Za-z0-9_-]+$/.test(url.hash)) {
      return { code: `rhb1:${url.origin === CLOUD ? "" : `${url.host}/`}${id}${url.hash}`, origin: url.origin };
    }
  } catch {
    // Normalize invalid URLs and invalid codes to the same RPC error.
  }
  throw invalid("Enter a complete RivetHub share code or HTTPS share link.");
}

function toServer(raw: unknown): Rpc.ShareServerEntry {
  const row = record(raw);
  const origin = required(string(row.origin, row.url));
  const url = serverOrigin(origin.includes("://") ? origin : `https://${origin}`);
  return {
    id: string(row.id) ?? url, url, label: string(row.label, row.name) ?? new URL(url).host,
    kind: row.kind === "cloud" || row.kind === "enterprise" ? row.kind : "team",
    signedIn: row.signedIn === true || row.signed_in === true,
    username: string(row.username, row.user), tlsPinned: row.tlsPinned === true || row.tls_pinned === true,
    isDefault: row.isDefault === true || row.default === true,
  };
}

function toSpace(raw: unknown): Rpc.ShareSpaceSummary {
  const row = record(raw);
  const id = required(idOf(row.id));
  return {
    id, name: string(row.name) ?? id, description: string(row.description), serverId: idOf(row.serverId, row.server_id),
    role: string(row.role) ?? "member",
    memberCount: number(row.memberCount, row.member_count) ?? list(row, "members").length,
    itemCount: number(row.itemCount, row.item_count) ?? 0,
    updatedAt: time(row.updatedAt, row.updated_at),
  };
}

function sameSessions(expected: readonly Selection[], actual: readonly string[]): boolean {
  const ids = new Set(actual);
  return ids.size === expected.length && ids.size === actual.length && expected.every(({ sessionId }) => ids.has(sessionId));
}

function draftPath(id: string): string {
  return `/api/share/drafts/${encodeURIComponent(id)}`;
}

export class ShareClient {
  readonly #plans = new Map<string, Plan>();
  readonly #inspections = new Map<string, Inspection>();
  readonly #configuredServers = new Map<string, Rpc.ShareServerEntry>();

  constructor(
    private readonly bridge: Requester,
    private readonly resolveConversationId: (sessionId: string) => Promise<string>,
    private readonly hasSigningKey: () => Promise<boolean>,
  ) {}

  #prune(): void {
    const now = Date.now();
    for (const [id, plan] of this.#plans) if (!plan.busy && plan.draft.expires <= now) this.#plans.delete(id);
    for (const [id, inspected] of this.#inspections) if (inspected.expires <= now) this.#inspections.delete(id);
  }

  dispose(): void {
    this.#plans.clear();
    this.#inspections.clear();
    this.#configuredServers.clear();
  }

  async #spaces(): Promise<Rpc.ShareSpaceSummary[]> {
    const body = await this.bridge.request("/api/me");
    return rows(body, "spaces").map(toSpace);
  }

  async #servers(): Promise<Rpc.ShareServerEntry[]> {
    const body = await this.bridge.request("/api/share/servers");
    const servers = new Map(this.#configuredServers);
    for (const raw of rows(body, "servers")) {
      const live = toServer(raw);
      const label = servers.get(live.url)?.label;
      servers.set(live.url, label ? { ...live, label } : live);
    }
    return [...servers.values()];
  }

  async #server(id: string): Promise<Rpc.ShareServerEntry> {
    const item = (await this.#servers()).find((server) => server.id === id || server.url === id);
    if (!item) throw missing("The selected share server is unavailable.");
    return item;
  }

  async status(): Promise<Rpc.ShareStatusResponse> {
    const [servers, spaces, keyExists] = await Promise.all([this.#servers(), this.#spaces(), this.hasSigningKey()]);
    const signedIn = servers.find((server) => server.signedIn && server.isDefault) ?? servers.find((server) => server.signedIn);
    return {
      signedIn: Boolean(signedIn), servers, activeKeys: Number(keyExists), spacesCount: spaces.length,
      identity: signedIn?.username ? { handle: signedIn.username, displayName: null, serverUrl: signedIn.url } : null,
    };
  }

  async spaces(serverId?: string): Promise<{ spaces: Rpc.ShareSpaceSummary[] }> {
    if (serverId) await this.#server(serverId);
    return { spaces: await this.#spaces() };
  }

  async spaceDetail(spaceId: string, serverId?: string): Promise<Rpc.ShareSpaceDetailResponse> {
    const { spaces } = await this.spaces(serverId);
    const space = spaces.find((space) => space.id === spaceId);
    if (!space) throw missing("The selected RivetHub space is unavailable.");
    const items: Rpc.ShareSpaceDetailResponse["items"][number][] = [];
    const cursors = new Set<string>();
    let cursor: string | undefined;
    do {
      const page = await this.bridge.request("/api/sessions", { query: { cursor, limit: 200, includeChildren: true } });
      for (const value of rows(page, "items")) {
        const row = record(value);
        const visibility = record(row.visibility);
        if (row.visibility !== spaceId && (visibility.kind !== "space" || visibility.space !== spaceId)) continue;
        const session = toSession(row);
        items.push({
          id: session.id, title: session.title ?? session.id, kind: "session", author: session.sourceLabel ?? string(row.owner),
          sessionId: session.id, sharedAt: session.updatedAt, summary: session.summary ?? null,
        });
      }
      const next = string(record(page).next);
      if (next && cursors.has(next)) throw unsupported("RivetHub repeated a session page.");
      if (next) cursors.add(next);
      cursor = next ?? undefined;
    } while (cursor);
    return { space: { ...space, itemCount: items.length }, members: [], items };
  }

  async keys(): Promise<{ keys: Rpc.ShareKeyInfo[] }> {
    if (!(await this.hasSigningKey())) return { keys: [] };
    const key = record(await this.bridge.request("/api/share/key"));
    const fingerprint = required(string(key.fingerprint));
    return { keys: [{ id: fingerprint, fingerprint, algorithm: "Ed25519", label: "RivetHub node", createdAt: null, active: true }] };
  }

  async servers(): Promise<{ servers: Rpc.ShareServerEntry[] }> {
    return { servers: await this.#servers() };
  }

  async serverAdd(input: Rpc.ShareServerAddInput): Promise<{ server: Rpc.ShareServerEntry }> {
    const url = serverOrigin(input.url);
    const existing = (await this.#servers()).find((entry) => entry.url === url);
    if (!this.#configuredServers.has(url) && this.#configuredServers.size >= MAX_PENDING) throw invalid("Too many configured share servers.");
    const server: Rpc.ShareServerEntry = {
      id: existing?.id ?? url, url, label: string(input.label, existing?.label) ?? new URL(url).host,
      kind: existing?.kind ?? input.kind ?? "team", signedIn: existing?.signedIn ?? false,
      username: existing?.username ?? null, tlsPinned: existing?.tlsPinned ?? false, isDefault: existing?.isDefault ?? false,
    };
    this.#configuredServers.set(url, server);
    return { server };
  }

  async serverRemove(serverId: string): Promise<{ ok: true }> {
    const server = await this.#server(serverId);
    if (server.signedIn) {
      await this.bridge.request("/api/share/servers/logout", { method: "POST", body: { origin: server.url } });
    }
    this.#configuredServers.delete(server.url);
    return { ok: true };
  }

  async #draft(selection: readonly Selection[], terms: readonly string[], includeArtifacts: boolean): Promise<Draft> {
    const sessions = selection.map(({ conversationId }) =>
      terms.length === 0 && includeArtifacts
        ? { id: conversationId, decision: "approve" }
        : { id: conversationId, decision: "redact", redact: { terms, drop_tool_outputs: !includeArtifacts } },
    );
    const send = (decide: boolean) => this.bridge.request("/api/share/drafts", {
      method: "POST", timeoutMs: SHARE_TIMEOUT, body: { sessions, decide, block: decide },
    });
    let scanned = true;
    const body = record(await send(true).catch((error: unknown) => {
      if (!(error instanceof RhHttpError) || error.reason !== "decide_unconfigured") throw error;
      scanned = false;
      return send(false);
    }));
    const byConversation = new Map(selection.map(({ conversationId, sessionId }) => [conversationId.toLowerCase(), sessionId]));
    const draftSessions = rows(body, "sessions").map((raw) => required(idOf(record(raw).id)).toLowerCase());
    if (new Set(draftSessions).size !== selection.length || draftSessions.length !== selection.length ||
      !draftSessions.every((id) => byConversation.has(id))) throw unsupported("RivetHub prepared a different set of sessions.");
    const flags = rows(body, "flags").map((value): DraftFlag => {
      const row = record(value);
      const state = record(row.state).kind;
      const flagNumber = number(row.number);
      const source = string(row.session)?.toLowerCase() ?? draftSessions[number(record(row.place).session) ?? -1];
      const sessionId = byConversation.get(source ?? "");
      if (!sessionId || flagNumber === undefined || !Number.isSafeInteger(flagNumber) || flagNumber < 1 ||
        (state !== "open" && state !== "keep" && state !== "redact" && state !== "map")) {
        throw unsupported("RivetHub returned a privacy finding that could not be matched to a session.");
      }
      return { number: flagNumber, sessionId, score: number(row.score) ?? 0, text: string(row.text) ?? "", state };
    });
    if (new Set(flags.map(({ number }) => number)).size !== flags.length) throw unsupported("RivetHub returned duplicate privacy findings.");
    return {
      id: required(string(body.draft)), expires: Date.parse(time(body.expires_at) ?? new Date(Date.now() + STATE_TTL).toISOString()),
      flags, scanned, terms,
      warnings: [!scanned ? "RivetHub applied its redaction rules. The optional privacy review model is unavailable." : null,
        string(body.not_scanned), string(body.best_effort)].filter((warning): warning is string => Boolean(warning)),
    };
  }

  #plan(id: string, principal: string | undefined): Plan {
    this.#prune();
    const plan = this.#plans.get(id);
    if (!plan || plan.principal !== caller(principal)) throw missing("This share plan has expired. Create a new plan.");
    if (plan.busy) throw invalid("This share plan is already being processed.");
    return plan;
  }

  async sendPlan(input: Rpc.ShareSendPlanInput, principal: string | undefined): Promise<Rpc.ShareSendPlanResponse> {
    const owner = caller(principal);
    this.#prune();
    if (this.#plans.size >= MAX_PENDING) throw invalid("Too many pending share plans.");
    if (!input.sessionIds.length || input.sessionIds.length > 100 || new Set(input.sessionIds).size !== input.sessionIds.length) {
      throw invalid("Select from one to 100 distinct sessions.");
    }
    if (input.spaceId) throw invalid("This RivetHub node creates encrypted share codes. Publishing a share directly to a space is unavailable.");
    const servers = await this.#servers();
    const server = input.serverId ? servers.find((item) => item.id === input.serverId || item.url === input.serverId)
      : servers.find((item) => item.isDefault && item.signedIn) ?? servers.find((item) => item.signedIn);
    if (input.serverId && !server) throw missing("The selected share server is unavailable.");
    if (!server?.signedIn) throw new RhRpcError({ code: "RH_AUTH_FAILED", message: "Sign in to a share server with rh share login before sending." });
    const selection = await Promise.all(input.sessionIds.map(async (sessionId) => ({
      sessionId, conversationId: await this.resolveConversationId(sessionId),
    })));
    if (new Set(selection.map((item) => item.conversationId.toLowerCase())).size !== selection.length) {
      throw invalid("The selected sessions refer to the same stored conversation.");
    }
    const includeArtifacts = input.includeArtifacts === true;
    const draft = await this.#draft(selection, [], includeArtifacts);
    const planId = randomUUID();
    const recipient = input.recipient?.trim() || undefined;
    this.#plans.set(planId, {
      principal: owner, selection, serverId: input.serverId, serverUrl: server.url, recipient, includeArtifacts, draft, busy: false,
    });
    return {
      planId, mode: "direct", sessionCount: selection.length, estimatedBytes: 0, recipients: recipient ? [recipient] : [],
      warnings: [...draft.warnings, "Anyone with the resulting encrypted share code can open it."],
    };
  }

  async sendScan(input: Rpc.ShareSendScanInput, principal: string | undefined): Promise<Rpc.ShareSendScanResponse> {
    const plan = this.#plan(input.planId, principal);
    if (!sameSessions(plan.selection, input.sessionIds)) throw invalid("The sessions changed. Create a new share plan.");
    const terms = [...new Set((input.extraRedactions ?? []).map((term) => term.trim()).filter(Boolean))].sort();
    plan.busy = true;
    try {
      if (JSON.stringify(terms) !== JSON.stringify(plan.draft.terms)) {
        const previous = plan.draft.id;
        plan.draft = await this.#draft(plan.selection, terms, plan.includeArtifacts);
        await this.bridge.request(draftPath(previous), { method: "DELETE" }).catch(() => undefined);
      }
      const scanId = randomUUID();
      plan.scanId = scanId;
      const findings = plan.draft.flags.flatMap((flag): Rpc.PrivacyFinding[] =>
        flag.state === "map" || flag.state === "redact" ? [] : [{
          id: String(flag.number), sessionId: flag.sessionId, category: "privacy",
          severity: flag.score >= 0.8 ? "high" : flag.score >= 0.5 ? "medium" : "low",
          preview: redactSensitiveText(flag.text).slice(0, 240), defaultAction: "redact",
        }],
      );
      return { scanId, findings, clean: plan.draft.scanned && findings.length === 0 };
    } finally {
      plan.busy = false;
    }
  }

  async sendConfirm(input: Omit<Rpc.ShareSendConfirmInput, "confirmToken">, principal: string | undefined): Promise<Rpc.ShareSendConfirmResponse> {
    const plan = this.#plan(input.planId, principal);
    if (!plan.scanId || input.scanId !== plan.scanId || input.spaceId || input.serverId !== plan.serverId ||
      (input.recipient?.trim() || undefined) !== plan.recipient || !sameSessions(plan.selection, input.sessions)) {
      throw invalid("The approved share differs from its scanned plan.");
    }
    if (input.label || input.expiresInHours !== undefined) throw invalid("This RivetHub node sets the share label and expiry.");
    const flags = new Map(plan.draft.flags.map((flag) => [String(flag.number), flag]));
    const kept = new Set<string>();
    const groups = new Set<string>();
    for (const entry of input.kept_flags) {
      if (groups.has(entry.session_id) || !plan.selection.some(({ sessionId }) => sessionId === entry.session_id)) {
        throw invalid("Kept findings must refer to sessions in this share plan.");
      }
      groups.add(entry.session_id);
      for (const id of entry.kept) {
        const flag = flags.get(id);
        if (kept.has(id) || flag?.sessionId !== entry.session_id || flag.state === "map" || flag.state === "redact") {
          throw invalid("Kept findings must match the reviewed scan.");
        }
        kept.add(id);
      }
    }
    plan.busy = true;
    try {
      const marks = [...flags.values()].filter((flag) => flag.state === "open" || flag.state === "keep").map((flag) => ({
        number: flag.number, choice: { kind: kept.has(String(flag.number)) ? "keep" : "redact" },
      }));
      const path = draftPath(plan.draft.id);
      if (marks.length) await this.bridge.request(`${path}/marks`, { method: "POST", body: { marks }, timeoutMs: SHARE_TIMEOUT });
      const body = record(await this.bridge.request(`${path}/send`, {
        method: "POST", timeoutMs: SHARE_TIMEOUT,
        body: { server: plan.serverUrl, signed: true, confirm: { sessions: plan.selection.length, kept_flags: kept.size } },
      }));
      this.#plans.delete(input.planId);
      return {
        shareId: required(string(body.shareId, body.share_id, body.id, plan.draft.id)),
        shareCode: required(string(body.code, body.shareCode)), shareUrl: string(body.shareUrl, body.share_url),
        expiresAt: time(body.expires_at, body.expiresAt), recipientSummary: plan.recipient ?? new URL(plan.serverUrl).host,
      };
    } catch (error) {
      // The remote send can succeed before its response arrives. A new plan is required after any send attempt.
      this.#plans.delete(input.planId);
      throw error;
    } finally {
      plan.busy = false;
    }
  }

  async receiveInspect(input: Rpc.ShareReceiveInspectInput, principal: string | undefined): Promise<Rpc.ShareReceiveInspectResponse> {
    const owner = caller(principal);
    this.#prune();
    if (this.#inspections.size >= MAX_PENDING) throw invalid("Too many pending share inspections.");
    const { code, origin } = shareCode(input.shareCodeOrUrl);
    if (input.serverId && serverOrigin((await this.#server(input.serverId)).url) !== origin) {
      throw invalid("The share code belongs to a different server.");
    }
    const body = record(await this.bridge.request("/api/share/receive", { method: "POST", body: { code }, timeoutMs: SHARE_TIMEOUT }));
    const reportedServer = required(string(body.server, body.serverUrl));
    if (serverOrigin(reportedServer.includes("://") ? reportedServer : `https://${reportedServer}`) !== origin) {
      throw unsupported("The inspected share belongs to a different server.");
    }
    const seen = new Set<number>();
    const choices: Inspection["choices"][number][] = [];
    const sessions = rows(body, "sessions").map((value) => {
      const row = record(value);
      const n = number(row.n);
      if (n === undefined || !Number.isSafeInteger(n) || n < 1 || seen.has(n)) throw unsupported("RivetHub returned an invalid share session number.");
      seen.add(n);
      const allowed = list(row, "allowed");
      if (row.secret === false && number(row.findings) === 0 && allowed.includes("import")) choices.push({ n, decision: "import" });
      else if (allowed.includes("hold_spans")) choices.push({ n, decision: "hold_spans" });
      return toSession({ ...row, id: String(n) });
    });
    const label = string(body.label);
    const inspectId = randomUUID();
    this.#inspections.set(inspectId, {
      principal: owner, expires: Date.now() + STATE_TTL, codeHash: createHash("sha256").update(code).digest("hex"),
      serverId: input.serverId, label, choices,
    });
    return {
      inspectId, serverUrl: origin,
      manifest: {
        sender: string(body.author, body.sender), senderFingerprint: string(record(body.signer).fingerprint), label, serverUrl: origin,
        createdAt: time(body.createdAt, body.created_at), expiresAt: time(body.expiresAt, body.expires_at),
        sessionCount: sessions.length, sessions, verified: body.verification === "verified",
      },
    };
  }

  async receiveImport(input: Omit<Rpc.ShareReceiveImportInput, "confirmToken">, principal: string | undefined): Promise<Rpc.ShareReceiveImportResponse> {
    this.#prune();
    const inspection = this.#inspections.get(input.inspectId);
    if (!inspection || inspection.principal !== caller(principal)) throw missing("This share inspection has expired.");
    if (input.targetSpaceId) throw invalid("This RivetHub node imports shares into private memory.");
    const { code } = shareCode(input.shareCodeOrUrl);
    const hash = createHash("sha256").update(code).digest("hex");
    if (inspection.codeHash !== hash || inspection.serverId !== input.serverId) throw invalid("The share code differs from the inspected share.");
    if (!inspection.choices.length) throw invalid("There are no inspected sessions that RivetHub can safely import.");
    this.#inspections.delete(input.inspectId);
    const body = await this.bridge.request("/api/share/receive/import", {
      method: "POST", body: { code, sessions: inspection.choices }, timeoutMs: SHARE_TIMEOUT,
    });
    const imported = rows(body, "imported").map((row) => required(idOf(record(row).key, record(row).id)));
    return { importedCount: imported.length, importedSessionIds: imported, label: inspection.label };
  }
}
