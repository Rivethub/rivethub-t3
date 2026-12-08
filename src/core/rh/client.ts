import type * as Rpc from "../rpc/contract";
import { RhRpcError } from "../rpc/errors";
import { matchProjectByWorkspaceCwd } from "../session/harnessMap";
import { isMissingRoute, RhHttpError, RhTimeoutError, type RhBridge } from "./bridge";
import { record, string, type JsonRecord } from "./nodeLifecycle";
import { SlowRoute } from "./slowRoute";

const IMPORT_KEY = /^import:[0-9a-f]{64}$/;
const CATALOG_LIMIT = 200;
const TRANSCRIPT_LIMIT = 200;
const BROWSE_LIMIT = 200;
const BROWSE_MAX_PAGES = 40;

export function isImportKey(id: string): boolean {
  return IMPORT_KEY.test(id);
}

export function sessionSegment(id: string): string {
  return isImportKey(id) ? id : Buffer.from(id, "utf8").toString("base64url");
}

function sessionPath(id: string): string {
  return `/api/sessions/${encodeURIComponent(sessionSegment(id))}`;
}

export function list(value: unknown, ...keys: string[]): unknown[] {
  if (Array.isArray(value)) return value;
  const object = record(value);
  for (const key of keys) {
    const candidate = Object.hasOwn(object, key) ? object[key] : undefined;
    if (Array.isArray(candidate)) return candidate;
  }
  return [];
}

function responseList(value: unknown, ...keys: string[]): unknown[] {
  if (Array.isArray(value)) return value;
  const object = record(value);
  if (!keys.some((key) => Object.hasOwn(object, key) && Array.isArray(object[key]))) {
    throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "RivetHub returned an invalid list response." });
  }
  return list(value, ...keys);
}

export function number(...values: unknown[]): number | undefined {
  return values.find((value): value is number => typeof value === "number" && Number.isFinite(value));
}

export function time(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value !== "number" && typeof value !== "string") continue;
    const date = new Date(value);
    if (Number.isFinite(date.getTime())) return date.toISOString();
  }
  return null;
}

export function idOf(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "number" && Number.isSafeInteger(value)) return String(value);
    if (typeof value === "string" && value.length > 0) return value;
  }
  return null;
}

function strings(value: unknown): string[] {
  return list(value).flatMap((row) => typeof row === "string" && row ? [row] : []);
}

function tagName(value: unknown): string | null {
  if (typeof value === "string") return string(value);
  const row = record(value);
  const key = string(row.key);
  const tag = string(row.value);
  return string(row.display, row.name, key && tag ? `${key}:${tag}` : tag);
}

function tagNames(value: unknown): string[] {
  return [...new Set(list(value).flatMap((row) => tagName(row) ?? []))];
}

function requireId(id: string | null): string {
  if (!id) throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "RivetHub returned an item with no identifier." });
  return id;
}

function badRequest(message: string): RhRpcError {
  return new RhRpcError({ code: "RH_BAD_REQUEST", message });
}

function unavailable(error: unknown): boolean {
  return isMissingRoute(error) || error instanceof RhHttpError && error.status === 503;
}

function optionalRoute(error: unknown) {
  if (isMissingRoute(error) || error instanceof RhRpcError && error.code === "RH_NOT_FOUND") return undefined;
  throw error;
}

export function toSession(raw: unknown): Rpc.SessionSummary {
  const row = record(raw);
  const id = requireId(idOf(row.id, row.sessionId, row.session_id, row.session, row.key));
  const imported = isImportKey(id);
  const separator = id.indexOf(":");
  const origin = record(row.origin);
  return {
    id,
    title: string(row.title, row.name),
    harness: string(row.harness, row.harnessId, row.harness_id) ?? (imported ? "shared" : string(row.agent) ?? (separator > 0 ? id.slice(0, separator) : "unknown")),
    project: string(row.project, row.projectName, row.project_name),
    cwd: string(row.cwd, row.workingDirectory, row.working_directory),
    nativeSessionId: imported ? null : idOf(row.nativeSessionId, row.native_session_id, separator > 0 ? id.slice(separator + 1) : undefined),
    importKey: string(row.importKey, row.import_key) ?? (imported ? id : null),
    startedAt: time(row.startedAt, row.started_at, row.createdAt, row.created_at, row.first, origin.createdAt),
    updatedAt: time(row.updatedAt, row.updated_at, row.endedAt, row.ended_at, row.lastActive, row.last, origin.updatedAt, row.startedAt),
    messageCount: number(row.messageCount, row.message_count, row.messages),
    summary: string(row.summary, row.gist),
    tags: tagNames(row.tags),
    sourceLabel: string(row.sourceLabel, row.source_label, origin.author, row.author, row.imported_from),
  };
}

function toTopic(raw: unknown): Rpc.TopicRef {
  const row = record(raw);
  const id = requireId(idOf(row.id, row.topicId, row.topic_id, row.slug));
  return {
    id, name: string(row.name, row.title) ?? id,
    slug: string(row.slug) ?? undefined, summary: string(row.summary, row.currentState),
    sessionCount: number(row.sessionCount, row.session_count),
    updatedAt: time(row.updatedAt, row.updated_at, row.lastActive),
  };
}

function toEntity(raw: unknown): Rpc.EntityRef {
  const row = record(raw);
  const id = requireId(idOf(row.id, row.entityId, row.entity_id));
  return {
    id, name: string(row.name, row.title) ?? id,
    type: string(row.type, row.typeName, row.type_name) ?? "entity",
    summary: string(row.summary, row.lead),
    mentionCount: number(row.mentionCount, row.mention_count, row.sessionCount),
    updatedAt: time(row.updatedAt, row.updated_at),
  };
}

function toReview(raw: unknown): Rpc.ReviewItem {
  const row = record(raw);
  const id = requireId(idOf(row.id));
  const subject = record(row.subject);
  return {
    id, kind: string(row.kind, row.group) ?? "review", title: string(row.title, subject.title) ?? id,
    summary: string(row.summary, row.text), status: string(row.status) ?? "pending",
    confidence: number(row.confidence), sessionId: idOf(row.sessionId, row.session_id, subject.kind === "session" ? subject.id : undefined),
    createdAt: time(row.createdAt, row.created_at),
    payload: row,
  };
}

function summaryNode(raw: unknown): Rpc.SummaryNode {
  const row = record(raw);
  const id = requireId(idOf(row.id));
  return {
    id, title: string(row.title, row.kind) ?? id, summary: string(row.summary, row.content),
    depth: number(row.depth, row.level) ?? 0,
    kind: string(row.kind) ?? undefined,
    startMessageIndex: number(row.startMessageIndex, row.start_message_index),
    endMessageIndex: number(row.endMessageIndex, row.end_message_index),
  };
}

function toMessage(raw: unknown): Rpc.TranscriptMessage {
  const row = record(raw);
  const id = requireId(idOf(row.id, row.messageId, row.message_id));
  const toolName = string(row.toolName, row.tool_name);
  const toolCalls = list(row, "toolCalls", "tool_calls").map((rawCall) => {
    const call = record(rawCall);
    return {
      id: requireId(idOf(call.id, call.toolCallId)), name: string(call.name, call.toolName) ?? "tool",
      status: string(call.status), preview: string(call.preview), hasOutput: call.hasOutput === true,
    };
  });
  if (toolName) toolCalls.push({
    id: `stored:${id}`, name: toolName, status: null, preview: null,
    hasOutput: row.toolResult != null || row.tool_result != null,
  });
  return {
    id, role: string(row.role) ?? "assistant", text: typeof row.content === "string" ? row.content : typeof row.text === "string" ? row.text : "",
    createdAt: time(row.createdAt, row.created_at), toolCalls,
  };
}

function boundedInteger(value: number | undefined, fallback: number, min: number, max: number): number {
  if (value === undefined) return fallback;
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw badRequest(`Expected an integer from ${min} to ${max}.`);
  }
  return value;
}

export class RhClient {
  readonly #todayRoute = new SlowRoute<unknown>();
  #cwdCache: { expiresAt: number; map: ReadonlyMap<string, string> } | null = null;
  #cwdInFlight: Promise<ReadonlyMap<string, string>> | null = null;

  constructor(private readonly bridge: Pick<RhBridge, "request">) {}

  #matchesProject(projectFilter: string, project: string | null, cwd: string | null): boolean {
    if (cwd && matchProjectByWorkspaceCwd(cwd, [{ id: projectFilter, workspaceRoot: projectFilter }]) !== null) {
      return true;
    }
    return project === projectFilter;
  }

  async #loadCwdIndex(): Promise<ReadonlyMap<string, string>> {
    const map = new Map<string, string>();
    const harnessList = await this.harnesses().catch(() => [] as Rpc.HarnessInfo[]);
    const detected = harnessList.filter((item) => item.detected).map((item) => item.id);
    const ids = detected.length > 0 ? detected : ["claude-code", "codex", "pi", "cursor", "opencode"];
    const pages = await Promise.allSettled(
      ids.map((id) =>
        this.bridge.request(`/api/harnesses/${encodeURIComponent(id)}/sessions`, {
          query: { limit: 500 },
          timeoutMs: 6_000,
        }),
      ),
    );
    for (const settled of pages) {
      if (settled.status !== "fulfilled") continue;
      for (const item of list(settled.value, "sessions", "items")) {
        const row = record(item);
        const id = idOf(row.sessionId, row.session_id, row.id, row.key);
        const cwd = string(row.cwd, row.workingDirectory, row.working_directory);
        if (id && cwd) map.set(id, cwd);
      }
    }
    return map;
  }

  #getCwdIndex(): Promise<ReadonlyMap<string, string>> {
    const now = Date.now();
    if (this.#cwdCache && this.#cwdCache.expiresAt > now) {
      return Promise.resolve(this.#cwdCache.map);
    }
    return (this.#cwdInFlight ??= this.#loadCwdIndex()
      .then((map) => {
        this.#cwdCache = { expiresAt: Date.now() + 60_000, map };
        return map;
      })
      .finally(() => {
        this.#cwdInFlight = null;
      }));
  }

  async today({ readOnly = false }: { readOnly?: boolean } = {}): Promise<Rpc.TodayResponse> {
    // The digest GET can queue regeneration on 0.8.3. Build a read-only view when callers must avoid writes.
    if (readOnly) return this.#todayFromMemory();
    let response: unknown;
    try {
      response = await this.#todayRoute.read(() => this.bridge.request("/api/today", { timeoutMs: 8_000 }));
    } catch (error) {
      if (unavailable(error) || error instanceof RhTimeoutError) return this.#todayFromMemory();
      throw error;
    }
    const body = record(response);
    if (!Array.isArray(body.entries) && !Array.isArray(body.recentSessions) && !Array.isArray(body.recent_sessions)) {
      throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "RivetHub returned an invalid Today response." });
    }
    const subjects = list(body, "recentlyUpdated", "recently_updated").map(record);
    const recent = list(body, "recentSessions", "recent_sessions").map(toSession);
    const stats = record(body.stats);
    return {
      generatedAt: time(body.generatedAt, body.generated_at, body.date) ?? new Date().toISOString(),
      summary: string(body.summary, body.headline),
      pendingReviewCount: number(body.pendingReviewCount, body.reviewCount, body.review_count) ?? list(body, "needsYou").length,
      recentSessions: recent.length ? recent : list(body, "entries").map((entry) => toSession(record(entry).session)),
      activeTopics: list(body, "activeTopics", "active_topics").concat(subjects.filter((row) => row.kind === "topic")).map(toTopic),
      keyEntities: list(body, "keyEntities", "key_entities").concat(subjects.filter((row) => row.kind === "entity")).map(toEntity),
      stats: Object.keys(stats).length ? {
        totalSessions: number(stats.totalSessions, stats.total_sessions),
        totalTopics: number(stats.totalTopics, stats.total_topics),
        totalEntities: number(stats.totalEntities, stats.total_entities),
      } : undefined,
    };
  }

  async #todayFromMemory(): Promise<Rpc.TodayResponse> {
    const [recent, upkeep] = await Promise.all([
      this.sessions({ limit: 10 }),
      this.bridge.request("/api/memory/upkeep").then(record).catch((error: unknown) => {
        if (unavailable(error)) return {};
        throw error;
      }),
    ]);
    return {
      generatedAt: new Date().toISOString(), summary: null,
      pendingReviewCount: number(record(upkeep).pendingProposals) ?? 0,
      recentSessions: recent.sessions, activeTopics: [], keyEntities: [],
    };
  }

  async review(): Promise<Rpc.ReviewQueueResponse> {
    try {
      const body = await this.bridge.request("/api/review");
      const items = responseList(body, "items", "review").map(toReview);
      return { items, pendingCount: number(record(body).pendingCount, record(body).pending_count) ?? items.length };
    } catch (error) {
      if (!unavailable(error)) throw error;
      const body = await this.bridge.request("/api/memory/tags/pending");
      const items = responseList(body, "tags").map(record).filter((row) => row.action !== "remove").map((row) => {
        const sessionId = idOf(row.sessionKey, row.session_key);
        return toReview({
          ...row, id: `pending-tag:${requireId(idOf(row.id))}`, kind: "tag", sessionId,
          title: string(row.title, sessionId) ?? "Session tag",
          summary: `${row.action === "remove" ? "Remove" : "Add"} ${tagName(row) ?? "tag"}`,
        });
      });
      return { items, pendingCount: items.length };
    }
  }

  async reviewResolve(input: Rpc.ReviewResolveInput): Promise<{ ok: true }> {
    const { resolution, id } = input;
    if (id.startsWith("pending-tag:")) {
      if (resolution !== "approve" && resolution !== "dismiss") throw badRequest("A tag can be approved or dismissed.");
      const tagId = id.slice("pending-tag:".length);
      if (!tagId) throw badRequest("Select a pending tag.");
      await this.bridge.request("/api/memory/tags/decide", {
        method: "POST", body: { ids: [tagId], state: resolution === "approve" ? "accepted" : "rejected" },
      });
      return { ok: true };
    }
    const kind = { approve: "accept", dismiss: "reject", edit: "edit", merge: "choose" }[resolution];
    const value = string(input.editedSummary, input.note);
    if ((kind === "edit" || kind === "choose") && !value) throw badRequest("Enter the value to save for this review item.");
    await this.bridge.request(`/api/review/${encodeURIComponent(id)}/decision`, {
      method: "POST", body: kind === "edit" || kind === "choose" ? { kind, value } : { kind },
    });
    return { ok: true };
  }

  async search(input: Rpc.SearchInput): Promise<Rpc.SearchResponse> {
    const q = input.query.trim();
    const limit = boundedInteger(input.limit, 25, 1, 200);
    if (!q) return { query: input.query, total: 0, hits: [] };
    const kind = input.kind ?? "all";
    const scoped = Boolean(input.harness || input.project);
    const [subjects, memory, cwdIndex] = await Promise.all([
      !scoped && (kind === "all" || kind === "topics" || kind === "entities")
        ? this.bridge.request("/api/topics/search", { query: { q, limit: Math.min(limit, 100), kind: kind === "entities" ? "entity" : kind === "topics" ? "work" : "all" } })
          .then((body) => responseList(body, "topics").map(record))
        : [],
      kind === "all" || kind === "messages"
        ? this.bridge.request("/api/memory/search", { query: { q, limit: Math.min(limit, 50), scope: kind === "messages" ? "messages" : undefined } })
          .then((body) => responseList(body, "results", "hits").map(record))
        : [],
      input.project ? this.#getCwdIndex() : Promise.resolve<ReadonlyMap<string, string> | null>(null),
    ]);
    const topicHits: Rpc.SearchHit[] = [];
    const entityHits: Rpc.SearchHit[] = [];
    for (const row of subjects) {
      const topic = toTopic(row);
      const hit: Rpc.SearchHit = {
        kind: row.kind === "entity" ? "entity" : "topic",
        id: topic.id,
        title: topic.name,
        snippet: topic.summary ?? null,
        updatedAt: topic.updatedAt,
      };
      if (hit.kind === "entity") entityHits.push(hit);
      else topicHits.push(hit);
    }
    const sessionHits: Rpc.SearchHit[] = [];
    if (kind === "sessions" || kind === "all") {
      const { sessions } = await this.sessions({ query: q, project: input.project, harness: input.harness, limit });
      sessionHits.push(...sessions.map((session) => ({
        kind: "session", id: session.id, title: session.title ?? session.id,
        snippet: session.summary ?? null, sessionId: session.id, harness: session.harness,
        project: session.project, cwd: session.cwd, nativeSessionId: session.nativeSessionId, updatedAt: session.updatedAt,
      })));
    }
    const messageHits: Rpc.SearchHit[] = [];
    const details = new Map<string, Promise<Rpc.SessionSummary | undefined>>();
    let fallbackDetailCount = 0;
    for (const row of memory) {
      const sessionId = idOf(row.sessionId, row.session_id);
      const rowHarness = string(row.harness, sessionId?.split(":")[0]);
      if (input.harness && rowHarness !== input.harness) continue;
      let project = string(row.project);
      let cwd = string(row.cwd) ?? (sessionId ? cwdIndex?.get(sessionId) ?? null : null);
      if (input.project && !project && !cwd && sessionId && fallbackDetailCount < 12) {
        if (!details.has(sessionId)) {
          fallbackDetailCount += 1;
          details.set(sessionId, this.sessionDetail(sessionId).then((detail) => detail.session, optionalRoute));
        }
        const session = await details.get(sessionId);
        project = session?.project ?? null;
        cwd = session?.cwd ?? null;
      }
      if (input.project && !this.#matchesProject(input.project, project, cwd)) continue;
      const id = requireId(idOf(row.id));
      const snippet = string(row.snippet, row.content);
      messageHits.push({
        kind: string(row.source, row.kind) ?? "message", id, title: string(row.title, sessionId) ?? "Memory match",
        snippet, score: number(row.score), harness: rowHarness, project, cwd, sessionId,
        updatedAt: time(row.createdAt, row.updatedAt),
      });
    }
    const combined: Rpc.SearchHit[] = [];
    if (kind === "all") {
      const buckets = [sessionHits, messageHits, topicHits, entityHits];
      for (let idx = 0; combined.length < limit; idx += 1) {
        let added = false;
        for (const bucket of buckets) {
          if (idx < bucket.length) {
            combined.push(bucket[idx]!);
            added = true;
            if (combined.length >= limit) break;
          }
        }
        if (!added) break;
      }
    } else {
      combined.push(...topicHits, ...entityHits, ...sessionHits, ...messageHits);
    }
    const totalAvailable = topicHits.length + entityHits.length + sessionHits.length + messageHits.length;
    return { query: input.query, total: totalAvailable, hits: combined.slice(0, limit) };
  }

  async sessions(input: Rpc.SessionsListInput = {}): Promise<Rpc.SessionsListResponse> {
    const limit = boundedInteger(input.limit, 50, 1, CATALOG_LIMIT);
    const offset = boundedInteger(input.offset, 0, 0, Number.MAX_SAFE_INTEGER);
    const cwdIndex = input.project ? await this.#getCwdIndex() : null;
    const deadlineMs = Date.now() + 4_000;
    const sessions: Rpc.SessionSummary[] = [];
    const cursors = new Set<string>();
    let matched = 0;
    let cursor: string | undefined;
    let reportedTotal: number | undefined;
    let pageCount = 0;
    let detailLookups = 0;
    const maxPages = input.project || input.tag ? 10 : 50;
    do {
      pageCount += 1;
      const body = record(await this.bridge.request("/api/sessions", {
        query: {
          text: input.query?.trim() || undefined, harness: input.harness, cursor,
          limit: input.project || input.tag ? CATALOG_LIMIT : Math.min(CATALOG_LIMIT, limit + Math.max(0, offset - matched)),
        },
      }));
      const rows = responseList(body, "items", "sessions").map(toSession);
      const tags = input.tag && rows.length ? await this.#sessionTags(rows.map((row) => row.id)) : null;
      for (let row of rows) {
        if (cwdIndex && !row.cwd) {
          const mappedCwd = cwdIndex.get(row.id);
          if (mappedCwd) row = { ...row, cwd: mappedCwd };
        }
        if (input.project && !row.project && !row.cwd && detailLookups < 12 && Date.now() < deadlineMs) {
          detailLookups += 1;
          row = await this.sessionDetail(row.id).then((detail) => detail.session, (error: unknown) => optionalRoute(error) ?? row);
        }
        if (input.project && !this.#matchesProject(input.project, row.project, row.cwd)) continue;
        if (input.tag && !tagNames(tags?.[row.id]).includes(input.tag) && !row.tags?.includes(input.tag)) continue;
        if (matched >= offset && sessions.length < limit) sessions.push(row);
        matched += 1;
      }
      if (!input.project && !input.tag) reportedTotal = number(body.total, reportedTotal);
      const next = string(body.next, body.nextCursor, body.next_cursor);
      if (next && cursors.has(next)) throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "RivetHub repeated a session page." });
      if (next) cursors.add(next);
      cursor = next ?? undefined;
    } while (cursor && sessions.length < limit && pageCount < maxPages && Date.now() < deadlineMs);
    const hasMore = Boolean(cursor) || matched > offset + sessions.length;
    return { sessions, hasMore, total: reportedTotal ?? Math.max(matched, hasMore ? offset + sessions.length + 1 : 0) };
  }

  async #sessionRaw(id: string): Promise<JsonRecord> {
    const body = record(await this.bridge.request(sessionPath(id)));
    const nested = record(body.session);
    return Object.keys(nested).length ? { ...body, ...nested } : body;
  }

  async sessionDetail(id: string): Promise<Rpc.SessionDetailResponse> {
    const [row, summaries] = await Promise.all([
      this.#sessionRaw(id),
      this.bridge.request(`/api/memory/summaries/${encodeURIComponent(id)}`).catch(optionalRoute),
    ]);
    const session = toSession(row);
    const topic = record(row.topic);
    const linkedTopics = list(row, "linkedTopics", "linked_topics").map(toTopic);
    if (!linkedTopics.length && topic.id) linkedTopics.push(toTopic({ ...topic, name: strings(topic.path).at(-1) }));
    return {
      session, summaryTree: list(summaries, "summaries").concat(list(row, "summaryTree", "summary_tree")).map(summaryNode),
      tags: tagNames(row.tags), linkedTopics, linkedEntities: list(row, "linkedEntities", "linked_entities", "entities").map(toEntity),
    };
  }

  async #storedPage(id: string, cursor: string | undefined, limit: number) {
    const response = await this.bridge.request(`${sessionPath(id)}/messages`, { query: { cursor, limit } });
    const body = record(response);
    return {
      rows: responseList(response, "items", "messages"),
      total: number(body.total),
      next: string(body.next, body.nextCursor, body.next_cursor) ?? undefined,
    };
  }

  async #browseSession(id: string, session: Rpc.SessionSummary | undefined) {
    const padded = (date: string, delta: number) => new Date(Date.parse(date) + delta).toISOString();
    const since = session?.startedAt ? padded(session.startedAt, isImportKey(id) ? -86_400_000 : -1000) : undefined;
    let before = session?.updatedAt && session.updatedAt !== session.startedAt ? padded(session.updatedAt, 1000) : undefined;
    const rows = new Map<string, JsonRecord>();
    let partial = false;
    for (let index = 0; index < BROWSE_MAX_PAGES; index += 1) {
      const page = responseList(await this.bridge.request("/api/memory/browse", { query: { since, before, limit: BROWSE_LIMIT } }), "messages").map(record);
      for (const row of page) {
        if (idOf(row.sessionId, row.session_id) === id) rows.set(requireId(idOf(row.id)), row);
      }
      partial = page.length >= BROWSE_LIMIT;
      const lastAt = time(page.at(-1)?.createdAt, page.at(-1)?.created_at);
      if (!partial || !lastAt || lastAt === before) break;
      before = lastAt;
    }
    return { rows: [...rows.values()], partial };
  }

  async shareConversationId(id: string): Promise<string> {
    // The share API addresses stored conversations by UUID instead of the catalog's session key.
    const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
    if (uuid.test(id)) return id;
    const raw = await this.#sessionRaw(id);
    const explicit = string(raw.conversationId, raw.conversation_id);
    if (explicit && uuid.test(explicit)) return explicit;
    const { rows } = await this.#browseSession(id, toSession(raw));
    const ids = new Set(rows.flatMap((row) => {
      const conversation = string(row.conversationId, row.conversation_id);
      return conversation && uuid.test(conversation) ? [conversation] : [];
    }));
    const conversation = ids.size === 1 ? ids.values().next().value : undefined;
    if (!conversation) throw new RhRpcError({ code: "RH_NOT_FOUND", message: "RivetHub could not identify a single stored conversation for a selected session." });
    return conversation;
  }

  async #nativeTranscript(id: string): Promise<Rpc.TranscriptMessage[] | undefined> {
    if (isImportKey(id)) return undefined;
    const body = await this.bridge.request(`/api/harness-sessions/${encodeURIComponent(sessionSegment(id))}/transcript`, {
      timeoutMs: 5_000,
    }).then(record, (error: unknown) => {
      if (error instanceof RhHttpError && [400, 403, 404, 405, 422, 503].includes(error.status) ||
        error instanceof RhRpcError && error.code === "RH_OFFLINE") return undefined;
      throw error;
    });
    if (!body || (number(body.earlier) ?? 0) > 0) return undefined;
    return responseList(body, "turns").map((value, index): Rpc.TranscriptMessage => {
      const turn = record(value);
      const toolCalls = list(turn, "tools").flatMap((value) => {
        const tool = record(value);
        const id = idOf(tool.id);
        return id ? [{
          id, name: string(tool.name) ?? "tool", status: string(tool.status), preview: null,
          hasOutput: tool.status === "done" || tool.status === "error" || typeof tool.resultText === "string",
        }] : [];
      });
      return {
        id: idOf(turn.id) ?? `native:${index}`, role: string(turn.role) ?? "assistant",
        text: string(turn.text, turn.replyText) ?? "", createdAt: time(turn.startedAtMs, turn.endedAtMs),
        toolCalls,
      };
    });
  }

  async sessionTranscript(input: Rpc.SessionTranscriptInput): Promise<Rpc.SessionTranscriptResponse> {
    const { sessionId } = input;
    const limit = boundedInteger(input.limit, 50, 1, TRANSCRIPT_LIMIT);
    const offset = boundedInteger(input.offset, 0, 0, Number.MAX_SAFE_INTEGER);
    const messages: Rpc.TranscriptMessage[] = [];
    const cursors = new Set<string>();
    let cursor: string | undefined;
    let seen = 0;
    let total: number | undefined;
    try {
      do {
        const page = await this.#storedPage(sessionId, cursor, Math.min(TRANSCRIPT_LIMIT, limit + Math.max(0, offset - seen)));
        for (const row of page.rows) {
          if (seen >= offset && messages.length < limit) messages.push(toMessage(row));
          seen += 1;
        }
        if (page.next && cursors.has(page.next)) throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "RivetHub repeated a transcript page." });
        if (page.next) cursors.add(page.next);
        cursor = page.next;
        total = page.total ?? total;
      } while (cursor && messages.length < limit);
    } catch (error) {
      const noMessagesRoute = isMissingRoute(error) || error instanceof RhHttpError && error.status === 404;
      if (!noMessagesRoute || seen) throw error;
      const native = await this.#nativeTranscript(sessionId);
      if (native?.length) return {
        sessionId, messages: native.slice(offset, offset + limit), total: native.length,
        hasMore: native.length > offset + limit,
      };
      const session = await this.#sessionRaw(sessionId).then(toSession);
      const { rows, partial } = await this.#browseSession(sessionId, session);
      const fallback = rows.map(toMessage).sort((a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? ""));
      if (partial && offset + limit > fallback.length) {
        throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "RivetHub could only read part of this session through memory browsing." });
      }
      return {
        sessionId, messages: fallback.slice(offset, offset + limit), total: fallback.length,
        hasMore: partial || fallback.length > offset + limit,
      };
    }
    return { sessionId, messages, total: total ?? seen, hasMore: Boolean(cursor) || seen > offset + messages.length };
  }

  async toolOutput(input: Rpc.ToolOutputInput): Promise<Rpc.ToolOutputResponse> {
    if (!input.toolCallId.startsWith("stored:")) {
      const path = `/api/harness-sessions/${encodeURIComponent(sessionSegment(input.sessionId))}/tools/${encodeURIComponent(input.toolCallId)}/output`;
      const body = record(await this.bridge.request(path));
      return { toolCallId: input.toolCallId, name: string(body.name), output: string(body.text, body.output) ?? "", truncated: body.truncated === true, status: body.isError === true ? "error" : string(body.status) };
    }
    const id = input.toolCallId.slice("stored:".length);
    const cursors = new Set<string>();
    let cursor: string | undefined;
    do {
      const page = await this.#storedPage(input.sessionId, cursor, TRANSCRIPT_LIMIT);
      const row = page.rows.map(record).find((row) => idOf(row.id, row.messageId) === id);
      if (row) return {
        toolCallId: input.toolCallId, name: string(row.toolName, row.tool_name),
        output: string(row.toolResult, row.tool_result) ?? "", truncated: row.truncated === true, status: string(row.status),
      };
      if (page.next && cursors.has(page.next)) break;
      if (page.next) cursors.add(page.next);
      cursor = page.next;
    } while (cursor);
    throw new RhRpcError({ code: "RH_NOT_FOUND", message: "No stored output was found for this tool call." });
  }

  async topics(input: typeof Rpc.TopicsListInputSchema.Type = {}): Promise<typeof Rpc.TopicsListResponseSchema.Type> {
    const query = input.query?.trim();
    const limit = boundedInteger(input.limit, 100, 1, 200);
    const body = await this.bridge.request(query ? "/api/topics/search" : "/api/topics", {
      query: query ? { q: query, limit, kind: "work" } : undefined,
    });
    return { topics: responseList(body, "topics").slice(0, limit).map(toTopic) };
  }

  async topicDetail(id: string): Promise<Rpc.TopicDetailResponse> {
    const path = `/api/topics/${encodeURIComponent(id)}`;
    const [body, sessions] = await Promise.all([
      this.bridge.request(`${path}/page`).then(record),
      this.bridge.request(`${path}/sessions`),
    ]);
    const page = record(body.page);
    return {
      topic: toTopic(body.topic ?? body), description: string(page.article, page.currentState, body.description),
      relatedSessions: responseList(sessions, "sessions", "items").map(toSession),
      relatedEntities: list(body, "relatedEntities", "entities").map(toEntity),
    };
  }

  async entities(input: typeof Rpc.EntitiesListInputSchema.Type = {}): Promise<typeof Rpc.EntitiesListResponseSchema.Type> {
    const query = input.query?.trim().toLowerCase();
    const limit = boundedInteger(input.limit, 100, 1, 200);
    const body = await this.bridge.request("/api/entities", { query: { type: input.type } }).catch((error: unknown) => {
      if (!unavailable(error)) throw error;
      return this.bridge.request("/api/topics", { query: { kind: "entity" } });
    });
    const entities = responseList(body, "entities", "topics").map(toEntity)
      .filter((entity) => !input.type || entity.type === input.type);
    return { entities: entities.filter((entity) => !query || entity.name.toLowerCase().includes(query)).slice(0, limit) };
  }

  async entityDetail(id: string): Promise<Rpc.EntityDetailResponse> {
    const body = record(await this.bridge.request(`/api/entities/${encodeURIComponent(id)}`).catch(async (error: unknown) => {
      if (!unavailable(error)) throw error;
      const path = `/api/topics/${encodeURIComponent(id)}`;
      const [details, sessions] = await Promise.all([
        this.bridge.request(`${path}/page`).then(record),
        this.bridge.request(`${path}/sessions`),
      ]);
      return {
        entity: details.topic,
        description: string(record(details.page).article, record(details.page).currentState),
        sessions: responseList(sessions, "sessions", "items"),
      };
    }));
    const topic = record(body.topic);
    const relatedTopics = list(body, "relatedTopics", "topics").map(toTopic);
    if (!relatedTopics.length && topic.id) relatedTopics.push(toTopic({ ...topic, name: strings(topic.path).at(-1) }));
    return {
      entity: toEntity(body.entity ?? body), description: string(body.description, body.lead),
      relatedSessions: list(body, "relatedSessions", "sessions").map(toSession), relatedTopics,
    };
  }

  async #sessionTags(ids: readonly string[]): Promise<JsonRecord> {
    const raw = await this.bridge.request("/api/memory/tags/lookup", {
      method: "POST", body: { session_keys: ids, states: ["accepted"] },
    });
    return record(record(raw).sessions);
  }

  async tags(input: typeof Rpc.TagsListInputSchema.Type = {}): Promise<typeof Rpc.TagsListResponseSchema.Type> {
    if (input.targetType && input.targetType !== "session") throw badRequest("This RivetHub node supports session tags.");
    if (input.targetId) {
      const tags = await this.#sessionTags([input.targetId]);
      return { tags: tagNames(tags[input.targetId]).map((name) => ({ name })) };
    }
    const raw = await this.bridge.request("/api/memory/tags/counts");
    return { tags: responseList(raw, "counts", "tags").map((value) => {
      const row = record(value);
      return { name: requireId(tagName(row)), count: number(row.conversations, row.count) };
    }) };
  }

  async tagsMutate(input: Rpc.TagsMutateInput): Promise<typeof Rpc.TagsMutateResponseSchema.Type> {
    if (input.targetType !== "session") throw badRequest("This RivetHub node supports session tags.");
    const tag = input.tag.trim();
    if (!tag) throw badRequest("Enter a tag.");
    if (input.op === "add") {
      await this.bridge.request("/api/memory/tags/add", { method: "POST", body: { entity_type: "conversation", session_key: input.targetId, tag } });
    } else {
      const current = await this.#sessionTags([input.targetId]);
      const ids = list(current[input.targetId]).filter((row) => tagName(row) === tag).map((row) => requireId(idOf(record(row).id)));
      if (ids.length) {
        await this.bridge.request("/api/memory/tags/decide", { method: "POST", body: { ids, state: "rejected" } });
      }
    }
    const { tags } = await this.tags({ targetType: "session", targetId: input.targetId });
    return { ok: true, tags: tags.map((row) => row.name) };
  }

  async sessionExport(input: typeof Rpc.SessionExportInputSchema.Type): Promise<Rpc.SessionExportResponse> {
    const { sessionId, format = "markdown" } = input;
    const detail = await this.sessionDetail(sessionId);
    const messages: Rpc.TranscriptMessage[] = [];
    let offset = 0;
    for (;;) {
      const page = await this.sessionTranscript({ sessionId, limit: TRANSCRIPT_LIMIT, offset });
      messages.push(...page.messages);
      if (!page.hasMore || !page.messages.length) break;
      offset += page.messages.length;
    }
    const base = (detail.session.title ?? sessionId).replace(/[^a-z\d._-]+/gi, "-").replace(/^[.\-]+|[.\-]+$/g, "").slice(0, 90) || "session";
    const content = format === "json" ? JSON.stringify({ ...detail, messages }, null, 2)
      : [`# ${detail.session.title ?? sessionId}`, detail.session.summary, ...messages.map((message) => `## ${message.role}\n\n${message.text}`)].filter(Boolean).join("\n\n");
    return { sessionId, format, filename: `${base}.${format === "json" ? "json" : "md"}`, content };
  }

  async harnesses(): Promise<Rpc.HarnessInfo[]> {
    const raw = await this.bridge.request("/api/capture/status");
    return responseList(raw, "harnesses").map((value) => {
      const row = record(value);
      const capture = record(row.capture);
      const id = requireId(idOf(row.id, row.harnessId));
      return {
        id, name: string(row.name) ?? id, detected: row.found === true || row.detected === true,
        configured: row.configured === true || ["receiving", "stale", "idle"].includes(string(capture.state) ?? ""),
        version: string(row.version), configPath: string(row.configPath, row.path), statusMessage: string(row.statusMessage, capture.detail),
      };
    });
  }

  async #connectHarness(harnessId: string, dryRun: boolean): Promise<JsonRecord> {
    return record(await this.bridge.request(`/api/harnesses/${encodeURIComponent(harnessId)}/connect`, {
      method: "POST", body: { part: "capture", dryRun },
    }));
  }

  async harnessPreview(harnessId: string): Promise<Rpc.HarnessPreviewResponse> {
    const row = await this.#connectHarness(harnessId, true);
    const diff = string(row.diff) ?? "";
    const paths = [...diff.matchAll(/^--- (.+)\r?\n\+\+\+ (.+)/gm)];
    const changes: Rpc.HarnessPreviewResponse["changes"] = paths.length ? paths.map((path) => ({
      path: (path[2] === "/dev/null" ? path[1] : path[2])?.replace(/^[ab]\//, "") ?? harnessId,
      action: path[1] === "/dev/null" ? "create" : path[2] === "/dev/null" ? "remove" : "update",
      diff: diff.slice(path.index, paths.find((other) => other.index > path.index)?.index),
    })) : diff ? [{ path: string(row.path, row.backupPath) ?? harnessId, action: "update", diff }] : [];
    return { harnessId, summary: diff ? "Preview capture configuration changes." : "Capture configuration is current.", changes };
  }

  async harnessApply(harnessId: string): Promise<typeof Rpc.HarnessApplyResponseSchema.Type> {
    const row = await this.#connectHarness(harnessId, false);
    return { harnessId, applied: true, message: string(row.message) ?? "Capture configuration applied." };
  }
}
