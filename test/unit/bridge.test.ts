import { execFileSync } from "node:child_process";
import { X509Certificate } from "node:crypto";
import { chmod, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createServer, type Server } from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { RhBridge, RhTimeoutError, readOwnerToken } from "../../src/core/rh/bridge";
import { isImportKey, RhClient, sessionSegment } from "../../src/core/rh/client";
import { ShareClient } from "../../src/core/rh/shareClient";
import type { NodeStatus } from "../../src/core/rpc/contract";

let directory: string;
const active: { server: Server; bridge: RhBridge }[] = [];
const fixtureToken = "fixture_owner_token";
const owner = { principalId: "owner" };

const json = (response: ServerResponse, status: number, body: unknown) => {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
};

async function requestBody(request: IncomingMessage): Promise<unknown> {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function openssl(...args: string[]) {
  execFileSync("openssl", args, { cwd: directory, stdio: "ignore" });
}

beforeAll(async () => {
  directory = await mkdtemp(join(tmpdir(), "rh-bridge-tls-"));
  await writeFile(join(directory, "owner.token"), fixtureToken + "\n", { mode: 0o600 });
  await writeFile(join(directory, "extensions"), [
    "basicConstraints=critical,CA:FALSE",
    "keyUsage=critical,digitalSignature,keyEncipherment",
    "extendedKeyUsage=serverAuth",
    "subjectAltName=DNS:localhost,IP:127.0.0.1,IP:::1",
  ].join("\n"));
  openssl("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=Test RivetRoot", "-keyout", "ca.key", "-out", "ca.pem");
  for (const name of ["holder", "other"]) {
    openssl("req", "-new", "-newkey", "rsa:2048", "-nodes", "-subj", "/CN=localhost", "-keyout", `${name}.key`, "-out", `${name}.csr`);
    openssl("x509", "-req", "-in", `${name}.csr`, "-CA", "ca.pem", "-CAkey", "ca.key", "-CAcreateserial", "-days", "2", "-extfile", "extensions", "-out", `${name}.pem`);
  }
  openssl("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=localhost", "-keyout", "self.key", "-out", "self.pem");
}, 20_000);

afterEach(async () => {
  await Promise.all(active.splice(0).map(async ({ server, bridge }) => {
    bridge.dispose();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }));
});

afterAll(async () => {
  if (directory) await rm(directory, { recursive: true, force: true });
});

function nodeStatus(origin: string, tls: NodeStatus["tls"]): NodeStatus {
  return {
    installed: true, running: true, version: "0.8.3", cliVersion: "0.8.3", origin, tls,
    healthError: null, systemd: null, platform: "linux", supported: true, error: null,
  };
}

async function fixture(
  serve: (request: IncomingMessage, response: ServerResponse) => void | Promise<void>,
  actualLeaf = "holder",
  expectedLeaf = "holder",
) {
  const [key, cert, pinned] = await Promise.all([
    readFile(join(directory, `${actualLeaf}.key`)),
    readFile(join(directory, `${actualLeaf}.pem`)),
    readFile(join(directory, `${expectedLeaf}.pem`)),
  ]);
  const server = createServer({ key, cert }, (request, response) => {
    Promise.resolve(serve(request, response)).catch(() => json(response, 500, { error: "fixture request failed" }));
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("fixture has no TCP port");
  const origin = `https://localhost:${address.port}`;
  const status = nodeStatus("https://localhost:5174", {
    cert: join(directory, `${expectedLeaf}.pem`),
    ca: expectedLeaf === "self" ? null : join(directory, "ca.pem"),
    sha256: new X509Certificate(pinned).fingerprint256, notAfter: null,
  });
  const bridge = new RhBridge({
    testLoopbackOrigin: origin,
    lifecycle: { nodeDir: directory, tokenPath: join(directory, "owner.token"), getNodeStatus: async () => status },
  });
  active.push({ bridge, server });
  return { bridge, origin };
}

function signInFixture(onRequest: (request: IncomingMessage, response: ServerResponse, number: number) => void) {
  let mints = 0;
  let exchanges = 0;
  let requests = 0;
  let expectedHost: string | undefined;
  return {
    expectHost: (host: string) => { expectedHost = host; },
    counts: () => ({ mints, exchanges, requests }),
    serve: async (request: IncomingMessage, response: ServerResponse) => {
      expect(request.headers.host).toBe(expectedHost);
      if (request.url === "/api/auth/login-codes") {
        expect(request.method).toBe("POST");
        expect(request.headers.authorization).toBe(`Bearer ${fixtureToken}`);
        expect(request.headers.cookie).toBeUndefined();
        mints += 1;
        json(response, 201, { code: `login_${mints}` });
        return;
      }
      if (request.url === "/api/auth/session") {
        expect(request.method).toBe("POST");
        expect(request.headers.authorization).toBeUndefined();
        exchanges += 1;
        expect(await requestBody(request)).toEqual({ code: `login_${exchanges}` });
        response.setHeader("set-cookie", [`__Host-rh_session=cookie_${exchanges}; Secure; HttpOnly; Path=/`, "unrelated=value; Path=/"]);
        json(response, 200, { csrf: `csrf_${exchanges}` });
        return;
      }
      expect(request.headers.authorization).toBeUndefined();
      expect(request.headers.cookie).toBe(`__Host-rh_session=cookie_${exchanges}`);
      expect(request.headers["x-rh-csrf"]).toBe(`csrf_${exchanges}`);
      requests += 1;
      onRequest(request, response, requests);
    },
  };
}

describe("RivetHub HTTPS bridge", () => {
  it.each([
    "https://rivet.example:5174",
    "http://localhost:5174",
    "https://localhost:5174@rivet.example:5174",
    "https://127.0.0.2:5174",
    "https://2130706433:5174",
    "https://localhost:5174/api",
    "https://localhost",
  ])("rejects origin %s before connecting", async (origin) => {
    const bridge = new RhBridge({
      lifecycle: {
        nodeDir: directory, tokenPath: join(directory, "owner.token"),
        getNodeStatus: async () => nodeStatus(origin, null),
      },
    });
    try {
      await expect(bridge.request("/api/today")).rejects.toMatchObject({ code: "RH_BAD_REQUEST" });
      expect(() => new RhBridge({ testLoopbackOrigin: origin })).toThrow("[RH_BAD_REQUEST]");
    } finally {
      bridge.dispose();
    }
  });

  it.each(["holder", "self"])("accepts the pinned %s leaf with certificate validation enabled", async (leaf) => {
    const auth = signInFixture((_request, response) => json(response, 200, { ready: true }));
    const { bridge, origin } = await fixture(auth.serve, leaf, leaf);
    auth.expectHost(new URL(origin).host);
    await expect(bridge.request("/api/today")).resolves.toEqual({ ready: true });
    expect(auth.counts()).toEqual({ mints: 1, exchanges: 1, requests: 1 });
  });

  it("refuses a different leaf signed by the trusted CA before sending authentication", async () => {
    let requests = 0;
    const { bridge } = await fixture((_request, response) => {
      requests += 1;
      json(response, 200, {});
    }, "other", "holder");
    await expect(bridge.request("/api/today")).rejects.toMatchObject({ code: "RH_TLS_PIN_MISMATCH" });
    expect(requests).toBe(0);
  });

  it("rejects symlinks, group or world access, and invalid token content", async () => {
    const token = join(directory, "owner.token");
    const link = join(directory, "symlink.token");
    const unsafe = join(directory, "unsafe.token");
    await symlink(token, link);
    await writeFile(unsafe, fixtureToken, { mode: 0o600 });
    await expect(readOwnerToken(link)).rejects.toMatchObject({ code: "RH_AUTH_FAILED" });
    for (const mode of [0o640, 0o604, 0o610]) {
      await chmod(unsafe, mode);
      await expect(readOwnerToken(unsafe)).rejects.toMatchObject({ code: "RH_AUTH_FAILED" });
    }
    await chmod(unsafe, 0o600);
    await writeFile(unsafe, "contains spaces");
    await expect(readOwnerToken(unsafe)).rejects.toMatchObject({ code: "RH_AUTH_FAILED" });
    await expect(readOwnerToken(token)).resolves.toBe(fixtureToken);
  });

  it.each([401, 403])("exchanges CSRF credentials and retries HTTP %s once", async (failure) => {
    const auth = signInFixture((request, response, count) => {
      expect(request.url).toBe("/api/today");
      if (count === 1) json(response, failure, { code: "forbidden", reason: "csrf_invalid" });
      else json(response, 200, { authenticated: true });
    });
    const { bridge, origin } = await fixture(auth.serve);
    auth.expectHost(new URL(origin).host);
    await expect(bridge.request("/api/today")).resolves.toEqual({ authenticated: true });
    expect(auth.counts()).toEqual({ mints: 2, exchanges: 2, requests: 2 });
  });

  it("does not loop on a second authentication failure or retry a permission refusal", async () => {
    const auth = signInFixture((request, response) => {
      const permission = request.url === "/api/owner";
      json(response, permission ? 403 : 401, { error: permission ? "owner required" : "session expired" });
    });
    const { bridge, origin } = await fixture(auth.serve);
    auth.expectHost(new URL(origin).host);
    await expect(bridge.request("/api/today")).rejects.toMatchObject({ code: "RH_AUTH_FAILED" });
    expect(auth.counts()).toEqual({ mints: 2, exchanges: 2, requests: 2 });
    await expect(bridge.request("/api/owner")).rejects.toMatchObject({ code: "RH_PERMISSION_DENIED" });
    expect(auth.counts()).toEqual({ mints: 3, exchanges: 3, requests: 3 });
  });

  it("coalesces concurrent initial logins and refuses requests after disposal", async () => {
    const auth = signInFixture((_request, response) => json(response, 200, { ready: true }));
    const { bridge, origin } = await fixture(auth.serve);
    auth.expectHost(new URL(origin).host);
    await Promise.all([bridge.request("/api/today"), bridge.request("/api/sessions")]);
    expect(auth.counts()).toEqual({ mints: 1, exchanges: 1, requests: 2 });
    bridge.dispose();
    await expect(bridge.request("/api/today")).rejects.toMatchObject({ code: "RH_OFFLINE" });
  });
});

describe("raw requests for the RivetHub web app", () => {
  it("keeps status codes and returns no cookie or auth header", async () => {
    const auth = signInFixture((request, response) => {
      response.setHeader("set-cookie", "__Host-rh_session=rotated; Secure");
      response.setHeader("x-rh-csrf", "leak");
      if (request.url === "/api/me?x=1") json(response, 200, { name: "owner" });
      else json(response, request.url === "/api/topics/gone" ? 404 : 405, { error: "not found" });
    });
    const { bridge, origin } = await fixture(auth.serve);
    auth.expectHost(new URL(origin).host);
    await expect(bridge.rawRequest({ method: "GET", path: "/api/me?x=1" })).resolves.toEqual({
      status: 200, headers: { "content-type": "application/json" }, body: '{"name":"owner"}',
    });
    await expect(bridge.rawRequest({ method: "GET", path: "/api/topics/gone" })).resolves.toMatchObject({ status: 404 });
    await expect(bridge.rawRequest({ method: "PUT", path: "/api/topics", body: "{}" })).resolves.toMatchObject({ status: 405 });
  });

  it("refuses auth routes without contacting the node", async () => {
    const auth = signInFixture((_request, response) => json(response, 200, {}));
    const { bridge } = await fixture(auth.serve);
    await expect(bridge.rawRequest({ method: "POST", path: "/api/auth/login-codes" })).rejects.toMatchObject({ code: "RH_BAD_REQUEST" });
    expect(auth.counts()).toEqual({ mints: 0, exchanges: 0, requests: 0 });
  });

  it("passes reauth_required through until forceRelogin, and renews an expired session by itself", async () => {
    const auth = signInFixture((request, response, number) => {
      if (number === 3) json(response, 401, { error: "unauthorized" });
      else if (request.headers.cookie?.endsWith("cookie_1")) json(response, 401, { error: "reauth_required" });
      else json(response, 200, { ok: true });
    });
    const { bridge, origin } = await fixture(auth.serve);
    auth.expectHost(new URL(origin).host);
    const signOut = () => bridge.rawRequest({ method: "POST", path: "/api/account/signout" });
    await expect(signOut()).resolves.toMatchObject({ status: 401, body: '{"error":"reauth_required"}' });
    expect(auth.counts().mints).toBe(1);
    await bridge.forceRelogin();
    await expect(signOut()).resolves.toMatchObject({ status: 200 });
    expect(auth.counts().mints).toBe(2);
    await expect(signOut()).resolves.toMatchObject({ status: 200 });
    expect(auth.counts().mints).toBe(3);
  });

  it("reports a slow route as a timeout, not as an offline node", async () => {
    const auth = signInFixture((request, response) => { if (request.url !== "/api/today") json(response, 200, {}); });
    const { bridge, origin } = await fixture(auth.serve);
    auth.expectHost(new URL(origin).host);
    await bridge.request("/api/me");
    await expect(bridge.request("/api/today", { timeoutMs: 50 })).rejects.toBeInstanceOf(RhTimeoutError);
  });
});

describe("step-up confirmation", () => {
  it("binds tokens to canonical parameters, action, and principal, and rejects replay", () => {
    const bridge = new RhBridge();
    const other = { principalId: "other" };
    const params = { z: [1, { b: true, a: "nested" }], a: "first" };
    const reordered = { a: "first", z: [1, { a: "nested", b: true }] };
    const prepared = bridge.prepareAction("share.sendConfirm", "Send", params, owner);
    expect(prepared.paramsHash).toBe(bridge.prepareAction("share.sendConfirm", "Send", reordered, owner).paramsHash);
    expect(() => bridge.confirmAction(prepared.challengeId, true, other)).toThrow("[RH_STEP_UP_REQUIRED]");
    const { confirmToken } = bridge.confirmAction(prepared.challengeId, true, owner);
    expect(() => bridge.confirmAction(prepared.challengeId, true, owner)).toThrow("[RH_STEP_UP_REQUIRED]");
    expect(() => bridge.consumeStepUp(undefined, "share.sendConfirm", params, owner)).toThrow("[RH_STEP_UP_REQUIRED]");
    expect(() => bridge.consumeStepUp(confirmToken, "share.sendConfirm", params, other)).toThrow("[RH_STEP_UP_REQUIRED]");
    expect(() => bridge.consumeStepUp(confirmToken, "share.serverRemove", params, owner)).toThrow("[RH_STEP_UP_REQUIRED]");
    expect(() => bridge.consumeStepUp(confirmToken, "share.sendConfirm", { ...params, a: "changed" }, owner)).toThrow("[RH_STEP_UP_REQUIRED]");
    bridge.consumeStepUp(confirmToken, "share.sendConfirm", reordered, owner);
    expect(() => bridge.consumeStepUp(confirmToken, "share.sendConfirm", params, owner)).toThrow("[RH_STEP_UP_REQUIRED]");
    bridge.dispose();
  });

  it("expires challenges and tokens at 60 seconds and discards denied challenges", () => {
    let now = 0;
    const bridge = new RhBridge({ now: () => now });
    const challenge = () => bridge.prepareAction("node.install", "Install", {}, owner).challengeId;
    const expired = challenge();
    now += 60_000;
    expect(() => bridge.confirmAction(expired, true, owner)).toThrow("[RH_STEP_UP_REQUIRED]");
    const denied = challenge();
    expect(() => bridge.confirmAction(denied, false, owner)).toThrow("[RH_PERMISSION_DENIED]");
    expect(() => bridge.confirmAction(denied, true, owner)).toThrow("[RH_STEP_UP_REQUIRED]");
    const { confirmToken } = bridge.confirmAction(challenge(), true, owner);
    now += 60_000;
    expect(() => bridge.consumeStepUp(confirmToken, "node.install", {}, owner)).toThrow("[RH_STEP_UP_REQUIRED]");
    bridge.dispose();
  });

  it("binds challenges and confirm tokens to connectionId when present", () => {
    const bridge = new RhBridge();
    const connA = { principalId: "owner", connectionId: "conn-a" };
    const connB = { principalId: "owner", connectionId: "conn-b" };
    const prepared = bridge.prepareAction("share.sendConfirm", "Send", { x: 1 }, connA);
    expect(() => bridge.confirmAction(prepared.challengeId, true, connB)).toThrow("[RH_STEP_UP_REQUIRED]");
    const { confirmToken } = bridge.confirmAction(prepared.challengeId, true, connA);
    expect(() => bridge.consumeStepUp(confirmToken, "share.sendConfirm", { x: 1 }, connB)).toThrow("[RH_STEP_UP_REQUIRED]");
    bridge.consumeStepUp(confirmToken, "share.sendConfirm", { x: 1 }, connA);
    bridge.dispose();
  });
});

it("encodes native session keys as unpadded base64url and preserves import keys", () => {
  const native = "claude-code:native/é";
  const imported = `import:${"a".repeat(64)}`;
  expect(isImportKey(native)).toBe(false);
  expect(Buffer.from(sessionSegment(native), "base64url").toString("utf8")).toBe(native);
  expect(sessionSegment(native)).toMatch(/^[A-Za-z0-9_-]+$/);
  expect(isImportKey(imported)).toBe(true);
  expect(sessionSegment(imported)).toBe(imported);
});

it("maps the wire Today digest to the plugin contract during normal operation", async () => {
  const request = vi.fn<RhBridge["request"]>().mockResolvedValue({
    date: "2026-12-08", summary: "Captured one session.", reviewCount: 2,
    entries: [{ session: { id: "codex:session-1", harness: "codex", startedAt: "2026-12-08T10:00:00Z", gist: "Session summary" } }],
    recentlyUpdated: [{ id: "topic-1", title: "Work topic", kind: "topic" }],
  });
  await expect(new RhClient({ request }).today()).resolves.toMatchObject({
    generatedAt: "2026-12-08T00:00:00.000Z", pendingReviewCount: 2, summary: "Captured one session.",
    recentSessions: [{ id: "codex:session-1", nativeSessionId: "session-1", summary: "Session summary" }],
    activeTopics: [{ id: "topic-1", name: "Work topic" }],
  });
  expect(request).toHaveBeenCalledWith("/api/today", { timeoutMs: 8_000 });
});

describe("RivetHub share wire mapping", () => {
  it("marks only explicitly kept flags before sending the runtime-confirmed counts", async () => {
    const sessionId = "codex:native";
    const conversationId = "00000000-0000-4000-8000-000000000001";
    const request = vi.fn<RhBridge["request"]>(async (path) => {
      if (path === "/api/share/servers") return { servers: [{ origin: "members.example", kind: "team", signed_in: true, default: true }] };
      if (path === "/api/share/drafts") return {
        draft: "draft", sessions: [{ id: conversationId, agent: "codex", messages: 3 }],
        flags: [
          { number: 1, score: 0.9, session: conversationId, text: "first preview", state: { kind: "open" } },
          { number: 2, score: 0.4, session: conversationId, text: "second preview", state: { kind: "open" } },
        ],
      };
      if (path.endsWith("/marks")) return {};
      if (path.endsWith("/send")) return { code: "fixture-code", expires_at: "2026-12-08T19:30:00Z" };
      throw new Error("Unexpected route");
    });
    const client = new ShareClient({ request }, async () => conversationId, async () => false);
    const plan = await client.sendPlan({ sessionIds: [sessionId], recipient: "recipient" }, owner.principalId);
    const scan = await client.sendScan({ planId: plan.planId, sessionIds: [sessionId] }, owner.principalId);
    expect(scan.findings).toEqual([
      { id: "1", sessionId, category: "privacy", severity: "high", preview: "first preview", defaultAction: "redact" },
      { id: "2", sessionId, category: "privacy", severity: "low", preview: "second preview", defaultAction: "redact" },
    ]);
    const input = { planId: plan.planId, scanId: scan.scanId, recipient: "recipient", sessions: [sessionId] };
    await expect(client.sendConfirm({ ...input, kept_flags: [{ session_id: "other", kept: ["1"] }] }, owner.principalId))
      .rejects.toMatchObject({ code: "RH_BAD_REQUEST" });
    expect(request.mock.calls.some(([path]) => path.endsWith("/send"))).toBe(false);
    await expect(client.sendConfirm({ ...input, kept_flags: [{ session_id: sessionId, kept: ["1"] }] }, owner.principalId))
      .resolves.toMatchObject({ shareCode: "fixture-code", expiresAt: "2026-12-08T19:30:00.000Z" });
    expect(request).toHaveBeenCalledWith("/api/share/drafts/draft/marks", expect.objectContaining({
      body: { marks: [{ number: 1, choice: { kind: "keep" } }, { number: 2, choice: { kind: "redact" } }] },
    }));
    expect(request).toHaveBeenCalledWith("/api/share/drafts/draft/send", expect.objectContaining({
      body: { server: "https://members.example", signed: true, confirm: { sessions: 1, kept_flags: 1 } },
    }));
    await expect(client.sendConfirm({ ...input, kept_flags: [] }, owner.principalId))
      .rejects.toMatchObject({ code: "RH_NOT_FOUND" });
  });

  it("binds import to the inspected code and sends the allowed per-session choices", async () => {
    const request = vi.fn<RhBridge["request"]>(async (path) => {
      if (path === "/api/share/receive") return {
        bundle: "bundle", server: "members.example", author: "sender", downloaded: true, verification: "verified",
        sessions: [
          { n: 1, title: "First", agent: "codex", findings: 0, secret: false, allowed: ["import", "skip"] },
          { n: 2, title: "Second", agent: "codex", findings: 1, secret: true, allowed: ["skip", "hold_spans"] },
          { n: 3, title: "Third", agent: "codex", findings: 1, secret: true, allowed: ["skip"] },
        ],
      };
      if (path === "/api/share/receive/import") return { imported: [{ key: "import:first" }, { key: "import:second" }] };
      throw new Error("Unexpected route");
    });
    const client = new ShareClient({ request }, async (id) => id, async () => false);
    const shareCodeOrUrl = "rhb1:members.example/drop#fixture_key";
    const inspect = await client.receiveInspect({ shareCodeOrUrl }, owner.principalId);
    expect(inspect.manifest).toMatchObject({ verified: true, sessionCount: 3, serverUrl: "https://members.example" });
    const input = { inspectId: inspect.inspectId, shareCodeOrUrl };
    await expect(client.receiveImport({ ...input, shareCodeOrUrl: shareCodeOrUrl + "_other" }, owner.principalId))
      .rejects.toMatchObject({ code: "RH_BAD_REQUEST" });
    await expect(client.receiveImport(input, owner.principalId)).resolves.toMatchObject({ importedCount: 2 });
    expect(request).toHaveBeenCalledWith("/api/share/receive/import", expect.objectContaining({
      body: { code: shareCodeOrUrl, sessions: [{ n: 1, decision: "import" }, { n: 2, decision: "hold_spans" }] },
    }));
  });

  it("sends approve decision when includeArtifacts is true with zero redaction terms", async () => {
    const sessionId = "codex:native";
    const conversationId = "00000000-0000-4000-8000-000000000001";
    const request = vi.fn<RhBridge["request"]>(async (path) => {
      if (path === "/api/share/servers") return { servers: [{ origin: "members.example", kind: "team", signed_in: true, default: true }] };
      if (path === "/api/share/drafts") return { draft: "draft-approve", sessions: [{ id: conversationId, agent: "codex", messages: 1 }], flags: [] };
      throw new Error(`Unexpected route: ${path}`);
    });
    const client = new ShareClient({ request }, async () => conversationId, async () => false);
    const plan = await client.sendPlan({ sessionIds: [sessionId], includeArtifacts: true }, owner.principalId);
    expect(plan.sessionCount).toBe(1);
    expect(request).toHaveBeenCalledWith("/api/share/drafts", expect.objectContaining({
      body: {
        sessions: [{ id: conversationId, decision: "approve" }],
        decide: true,
        block: true,
      },
    }));
  });

  it("preserves allowed per-session choices on repeat receiveInspect when downloaded is false", async () => {
    const request = vi.fn<RhBridge["request"]>(async (path) => {
      if (path === "/api/share/receive") return {
        bundle: "bundle-inbox", server: "members.example", author: "sender", downloaded: false, verification: "verified",
        sessions: [
          { n: 1, title: "Already received", agent: "codex", findings: 0, secret: false, allowed: ["import", "skip"] },
          { n: 2, title: "Held spans", agent: "codex", findings: 1, secret: true, allowed: ["skip", "hold_spans"] },
        ],
      };
      if (path === "/api/share/receive/import") return { imported: [{ key: "import:one" }, { key: "import:two" }] };
      throw new Error(`Unexpected route: ${path}`);
    });
    const client = new ShareClient({ request }, async (id) => id, async () => false);
    const shareCodeOrUrl = "rhb1:members.example/drop#repeat_key";
    const inspect = await client.receiveInspect({ shareCodeOrUrl }, owner.principalId);
    await expect(client.receiveImport({ inspectId: inspect.inspectId, shareCodeOrUrl }, owner.principalId))
      .resolves.toMatchObject({ importedCount: 2 });
    expect(request).toHaveBeenCalledWith("/api/share/receive/import", expect.objectContaining({
      body: { code: shareCodeOrUrl, sessions: [{ n: 1, decision: "import" }, { n: 2, decision: "hold_spans" }] },
    }));
  });
});

it("falls back to stored memory browsing for imported sessions on older nodes", async () => {
  const sessionId = `import:${"a".repeat(64)}`;
  const unrelated = "codex:unrelated";
  const path = `/api/sessions/${encodeURIComponent(sessionId)}`;
  const auth = signInFixture((request, response) => {
    const url = new URL(request.url ?? "/", "https://localhost");
    if (url.pathname === `${path}/messages`) json(response, 404, { error: "missing" });
    else if (url.pathname === path) json(response, 200, { id: sessionId, startedAt: "2026-12-08T10:00:00Z" });
    else if (url.pathname === "/api/memory/browse") {
      expect(url.searchParams.get("since")).toBe("2026-12-07T10:00:00.000Z");
      json(response, 200, {
        messages: [
          { sessionId, id: "second", content: "Second", role: "assistant", createdAt: "2026-12-08T10:01:00Z" },
          { sessionId: unrelated, id: "unrelated", content: "Unrelated", role: "user", createdAt: "2026-12-08T10:00:30Z" },
          { sessionId, id: "first", content: "First", role: "user", createdAt: "2026-12-08T10:00:00Z" },
        ],
      });
    } else json(response, 500, {});
  });
  const { bridge, origin } = await fixture(auth.serve);
  auth.expectHost(new URL(origin).host);
  await expect(new RhClient(bridge).sessionTranscript({ sessionId, limit: 1, offset: 1 })).resolves.toMatchObject({
    sessionId, messages: [{ id: "second", text: "Second" }], total: 2, hasMore: false,
  });
});
