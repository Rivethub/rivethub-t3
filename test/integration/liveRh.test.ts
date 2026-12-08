import { createClient } from "@rivethub/client";
import * as Schema from "effect/Schema";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createRpcFetch } from "../../src/adapters/rivethub-web/rpcFetch";
import { RhBridge } from "../../src/core/rh/bridge";
import { RhClient } from "../../src/core/rh/client";
import { NodeLifecycle } from "../../src/core/rh/nodeLifecycle";
import { ShareClient } from "../../src/core/rh/shareClient";
import { createTodayProxy } from "../../src/core/rh/todayProxy";
import { UpkeepClient } from "../../src/core/rh/upkeepClient";
import * as Rpc from "../../src/core/rpc/contract";

const lifecycle = new NodeLifecycle();
let status: Rpc.NodeStatus;
const bridge = new RhBridge({ lifecycle });
const client = new RhClient(bridge);
const share = new ShareClient(bridge, (id) => client.shareConversationId(id), () => lifecycle.hasSigningKey());

describe("the local RivetHub node", () => {
  beforeAll(async () => { status = await lifecycle.getNodeStatus(); });
  afterAll(() => {
    share.dispose();
    bridge.dispose();
  });

  it("reads status, Today, sessions, and share status through verified loopback HTTPS", async ({ skip }) => {
    if (!status.running) skip("Local rh is not running.");
    expect(status.origin).toBe("https://localhost:5174");
    expect(status.installed).toBe(true);
    expect(status.tls?.cert).toBeTruthy();
    expect(Schema.is(Rpc.NodeStatusSchema)(status)).toBe(true);
    const [today, sessions, shareStatus] = await Promise.all([client.today({ readOnly: true }), client.sessions({ limit: 2 }), share.status()]);
    expect(Schema.is(Rpc.TodayResponseSchema)(today)).toBe(true);
    expect(Schema.is(Rpc.SessionsListResponseSchema)(sessions)).toBe(true);
    expect(Schema.is(Rpc.ShareStatusResponseSchema)(shareStatus)).toBe(true);
    const first = sessions.sessions[0];
    if (first) {
      const [detail, transcript] = await Promise.all([
        client.sessionDetail(first.id),
        client.sessionTranscript({ sessionId: first.id, limit: 1 }),
      ]);
      expect(Schema.is(Rpc.SessionDetailResponseSchema)(detail)).toBe(true);
      expect(Schema.is(Rpc.SessionTranscriptResponseSchema)(transcript)).toBe(true);
    }
  }, 60_000);

  it("decodes read-only review, topic, entity, tag, and upkeep data", async ({ skip }) => {
    if (!status.running) skip("Local rh is not running.");
    const upkeep = new UpkeepClient(bridge);
    const [review, topics, entities, tags, upkeepStatus] = await Promise.all([
      client.review(), client.topics({ limit: 2 }), client.entities({ limit: 2 }), client.tags(), upkeep.status(),
    ]);
    expect(Schema.is(Rpc.ReviewQueueResponseSchema)(review)).toBe(true);
    expect(Schema.is(Rpc.TopicsListResponseSchema)(topics)).toBe(true);
    expect(Schema.is(Rpc.EntitiesListResponseSchema)(entities)).toBe(true);
    expect(Schema.is(Rpc.TagsListResponseSchema)(tags)).toBe(true);
    expect(Schema.is(Rpc.UpkeepStatusResponseSchema)(upkeepStatus)).toBe(true);
  }, 60_000);

  it("serves the RivetHub web client through the proxy", async ({ skip }) => {
    if (!status.running) skip("Local rh is not running.");
    const web = createClient({ baseUrl: "", fetch: createRpcFetch(createTodayProxy(bridge)), timeoutMs: 45_000 });
    const [me, topics, sessions, hubs] = await Promise.all([web.me(), web.topicTree(), web.sessions({ view: "all" }), web.hubs()]);
    expect(me).toBeTruthy();
    expect(Array.isArray(topics)).toBe(true);
    expect(Array.isArray(sessions.items)).toBe(true);
    expect(hubs.length).toBeGreaterThan(0);
    await expect(bridge.rawRequest({ method: "POST", path: "/api/auth/login-codes" })).rejects.toMatchObject({ code: "RH_BAD_REQUEST" });
    await bridge.forceRelogin();
    await expect(bridge.rawRequest({ method: "GET", path: "/api/me" })).resolves.toMatchObject({ status: 200 });
  }, 60_000);

  it("answers Today within seconds even when the node cannot build the digest", async ({ skip }) => {
    if (!status.running) skip("Local rh is not running.");
    const started = Date.now();
    const response = await createTodayProxy(bridge)({ method: "GET", path: "/api/today" });
    expect(response.status).toBe(200);
    expect(Array.isArray(JSON.parse(response.body).entries)).toBe(true);
    expect(Date.now() - started).toBeLessThan(8_000);
  }, 60_000);

  it("rejects a tampered leaf fingerprint before authenticating", async ({ skip }) => {
    if (!status.running) skip("Local rh is not running.");
    expect(status.tls).not.toBeNull();
    if (!status.tls) throw new Error("Running rh did not report its TLS certificate.");
    const tls = { ...status.tls, sha256: "0".repeat(64) };
    const tampered = new RhBridge({
      lifecycle: { nodeDir: lifecycle.nodeDir, tokenPath: lifecycle.tokenPath, getNodeStatus: async () => ({ ...status, tls }) },
    });
    try {
      await expect(tampered.request("/api/today")).rejects.toMatchObject({ code: "RH_TLS_PIN_MISMATCH" });
    } finally {
      tampered.dispose();
    }
  });
});
