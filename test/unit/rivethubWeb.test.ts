import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { createClient, ReauthRequiredError } from "@rivethub/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readAppearance } from "../../src/adapters/rivethub-web/appearance";
import { onPendingReceiveCode, setPendingReceiveCode } from "../../src/adapters/rivethub-web/pendingReceive";
import { withFreshLogin } from "../../src/adapters/rivethub-web/replacements/client/auth";
import { setDesktopBridge } from "../../src/adapters/rivethub-web/replacements/lib/desktop";
import { resolveTheme } from "../../src/adapters/rivethub-web/replacements/theme";
import { appRouteFor, appRoutePath, safeAppRoute } from "../../src/adapters/rivethub-web/routes";
import { createRpcFetch } from "../../src/adapters/rivethub-web/rpcFetch";
import { RhTimeoutError } from "../../src/core/rh/bridge";
import { checkProxyPath } from "../../src/core/rh/proxyPolicy";
import { createTodayProxy } from "../../src/core/rh/todayProxy";
import type { RhRequestInput, RhRequestResponse } from "../../src/core/rpc/contract";
import { RhRpcError } from "../../src/core/rpc/errors";

const reply = (status: number, value: unknown): RhRequestResponse => ({
  status, headers: { "content-type": "application/json" }, body: typeof value === "string" ? value : JSON.stringify(value),
});

describe("proxy path policy", () => {
  it.each([
    "/api/auth/session", "/api/auth/login-codes", "/api/auth", "/api/AUTH/session", "/api/%61uth/session",
    "/api//auth/session", "/api/./auth/session", "/api/memory/../auth/session", "/api/memory/%2e%2e/auth/session",
    "/api/memory/%252e%252e/auth/session", "/api/memory%2f..%2fauth/session", "/api/topics/x%5c..%5cauth",
    "/api/terminal/list", "/api/plugins/files/enable", "/api/devices", "/api/", "/api", "/", "/healthz", "/sessions",
    "https://example.com/api/me", "//example.com/api/me", "/api/me#x", "/api/me\r\nx: y", "/api/me HTTP/1.1", "",
  ])("refuses %j", (path) => {
    expect(() => checkProxyPath(path)).toThrow("[RH_BAD_REQUEST]");
  });

  it("keeps encoded ids and queries exactly as sent", () => {
    for (const path of ["/api/sessions?view=all&limit=50", "/api/sessions/import%3Aabc/messages", "/api/topics/a%2Fb/page", "/api/memory/search?q=50%25%20off%20%2F%20..", "/api/topics/50%25"]) {
      expect(checkProxyPath(path).target).toBe(path);
    }
    expect(checkProxyPath("/api/share/receive").timeoutMs).toBeGreaterThan(checkProxyPath("/api/me").timeoutMs);
  });

  it("admits every route in the vendored client", async () => {
    const root = join(import.meta.dirname, "../../vendor/rivethub-app/packages/client/src");
    const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith(".ts") && !file.startsWith("sample"));
    const source = (await Promise.all(files.map((file) => readFile(join(root, file), "utf8")))).join("\n");
    const paths = [...source.matchAll(/["`](\/api\/[^"`]*)["`]/g)].map((match) => match[1]!.replace(/\$\{[^}]*\}/g, "id"));
    expect(paths.length).toBeGreaterThan(40);
    for (const path of paths) expect(() => checkProxyPath(path), path).not.toThrow();
  });
});

describe("today through the proxy", () => {
  afterEach(() => void vi.useRealTimers());
  const now = new Date().toISOString();
  const sessions = { items: [{ id: "codex:1", startedAt: now }, { id: "codex:2", startedAt: "2020-01-01T00:00:00Z" }, { id: "codex:3", startedAt: now, trashed: true }] };

  it("passes the node's digest through", async () => {
    const digest = reply(200, { date: "2026-12-08", entries: [] });
    await expect(createTodayProxy({ rawRequest: async () => digest })({ method: "GET", path: "/api/today" })).resolves.toBe(digest);
  });

  it("lists today's sessions when the digest fails, and rests the failing route", async () => {
    const rawRequest = vi.fn(async ({ path }: RhRequestInput) => (path === "/api/today" ? reply(503, { error: "change feed is unavailable" }) : reply(200, sessions)));
    const proxy = createTodayProxy({ rawRequest });
    for (let round = 0; round < 2; round += 1) {
      const response = await proxy({ method: "GET", path: "/api/today" });
      expect(response.status).toBe(200);
      expect(JSON.parse(response.body)).toMatchObject({ entries: [{ session: { id: "codex:1" }, changes: [] }], summary: expect.stringContaining("could not build") });
    }
    expect(rawRequest.mock.calls.filter(([input]) => input.path === "/api/today")).toHaveLength(1);
  });

  it("stops waiting for a hung digest after 2.5 seconds and uses it if it arrives later", async () => {
    vi.useFakeTimers();
    const late = reply(200, { date: "late", entries: [] });
    let finish = (_: RhRequestResponse) => {};
    const proxy = createTodayProxy({
      rawRequest: ({ path }) => (path === "/api/today" ? new Promise((resolve) => { finish = resolve; }) : Promise.resolve(reply(200, sessions))),
    });
    const first = proxy({ method: "GET", path: "/api/today" });
    await vi.advanceTimersByTimeAsync(2_500);
    expect(JSON.parse((await first).body)).toMatchObject({ headline: "Today's sessions" });
    finish(late);
    await vi.advanceTimersByTimeAsync(0);
    await expect(proxy({ method: "GET", path: "/api/today" })).resolves.toBe(late);
  });

  it("keeps an error status when sessions fail too, and reports an offline node as offline", async () => {
    await expect(createTodayProxy({ rawRequest: async () => reply(503, { error: "down" }) })({ method: "GET", path: "/api/today" })).resolves.toMatchObject({ status: 503 });
    const offline = new RhRpcError({ code: "RH_OFFLINE", message: "offline" });
    await expect(createTodayProxy({ rawRequest: () => Promise.reject(offline) })({ method: "GET", path: "/api/today" })).rejects.toBe(offline);
  });

  it("turns a timeout on any other route into HTTP 504", async () => {
    const proxy = createTodayProxy({ rawRequest: () => Promise.reject(new RhTimeoutError()) });
    await expect(proxy({ method: "GET", path: "/api/topics" })).resolves.toMatchObject({ status: 504 });
    await expect(proxy({ method: "GET", path: "/api/today?date=2020-01-01" })).resolves.toMatchObject({ status: 504 });
  });
});

describe("createRpcFetch with @rivethub/client", () => {
  it("rebuilds responses, including empty ones", async () => {
    const request = vi.fn(async () => reply(404, "not found"));
    const response = await createRpcFetch(request)("/api/me", { method: "POST", body: '{"a":1}' });
    expect(request).toHaveBeenCalledWith({ method: "POST", path: "/api/me", body: '{"a":1}' });
    expect([response.status, response.ok, await response.text()]).toEqual([404, false, "not found"]);
    expect((await createRpcFetch(async () => reply(204, ""))("/api/me")).status).toBe(204);
  });

  it("maps reauth_required to the client's own error", async () => {
    const client = createClient({ baseUrl: "", fetch: createRpcFetch(async () => reply(401, { error: "reauth_required" })) });
    await expect(client.me()).rejects.toBeInstanceOf(ReauthRequiredError);
  });

  it("shows an error instead of sample data when the node or T3 is unreachable", async () => {
    const unreachable = vi.fn();
    const client = createClient({
      baseUrl: "",
      fetch: createRpcFetch(() => Promise.reject(new Error("[RH_OFFLINE] The RivetHub local node is offline.")), unreachable),
    });
    await expect(client.today()).rejects.toThrow("The RivetHub local node is offline.");
    await expect(client.topicTree()).rejects.toThrow("503");
    expect(unreachable).toHaveBeenCalled();
  });

  it("rejects with the signal's reason", async () => {
    const fetch = createRpcFetch(() => new Promise(() => {}));
    await expect(fetch("/api/me", { signal: AbortSignal.timeout(5) })).rejects.toMatchObject({ name: "TimeoutError" });
  });
});

describe("fresh sign-in", () => {
  afterEach(() => setDesktopBridge(null));
  const stale = new ReauthRequiredError("/api/account");

  it("signs in again once and retries", async () => {
    const relogin = vi.fn(async () => "");
    setDesktopBridge({ relogin });
    const run = vi.fn().mockRejectedValueOnce(stale).mockResolvedValue("done");
    await expect(withFreshLogin(run)).resolves.toBe("done");
    expect(relogin).toHaveBeenCalledTimes(1);
  });

  it("explains a failed sign-in and leaves other errors alone", async () => {
    setDesktopBridge({ relogin: async () => null });
    await expect(withFreshLogin(() => Promise.reject(stale))).rejects.toThrow("Couldn't refresh the sign-in");
    const other = new Error("other");
    await expect(withFreshLogin(() => Promise.reject(other))).rejects.toBe(other);
  });
});

describe("routes and appearance", () => {
  it("maps plugin targets to RivetHub pages", () => {
    expect(appRouteFor({})).toBe("/");
    expect(appRouteFor({ tab: "library", section: "sessions", sessionId: "codex:a/b" })).toBe("/sessions/codex%3Aa%2Fb");
    expect(appRouteFor({ tab: "search", query: "123" })).toBe("/search?q=%22123%22");
    expect(appRouteFor({ tab: "shared", overlay: "send", sessionId: "codex:1" })).toBe("/share?session=codex%3A1");
    expect(appRouteFor({ tab: "shared", overlay: "receive", shareCodeOrUrl: "rhb1:a#secret" })).toBe("/receive");
    expect(appRouteFor({ tab: "settings" })).toBe("/settings/connections");
  });

  it("keeps share codes, hashes and foreign URLs out of T3's address", () => {
    expect(safeAppRoute("/topics/a?tab=history#part")).toBe("/topics/a?tab=history");
    expect(safeAppRoute("/search?q=rhb1%3Aabc%23secret")).toBe("/search");
    expect(safeAppRoute("/sessions/rhb1%3Aabc")).toBeNull();
    for (const value of ["//example.com", "/\\example.com", "https://example.com", "", 3, undefined]) expect(safeAppRoute(value)).toBeNull();
  });

  it("preserves host query params such as ?machine= when encoding in-app routes", () => {
    expect(appRoutePath("/extensions/rivethub.t3/memory?machine=env-1", "/")).toBe(
      "/extensions/rivethub.t3/memory?machine=env-1&at=%2F",
    );
    expect(appRoutePath("/extensions/rivethub.t3/memory?machine=env-1", "/search?q=test")).toBe(
      "/extensions/rivethub.t3/memory?machine=env-1&at=%2Fsearch%3Fq%3Dtest",
    );
    expect(appRoutePath("/extensions/rivethub.t3/memory", "/topics")).toBe(
      "/extensions/rivethub.t3/memory?at=%2Ftopics",
    );
  });

  it("delivers a share code once", () => {
    const receive = vi.fn();
    setPendingReceiveCode("rhb1:a#b");
    onPendingReceiveCode(receive)();
    onPendingReceiveCode(receive)();
    expect(receive.mock.calls).toEqual([["rhb1:a#b"]]);
  });

  it("follows T3 until the user picks a theme", () => {
    expect([resolveTheme(null, "light"), resolveTheme(null, "dark"), resolveTheme("everforest", "light"), resolveTheme("bogus", "light")])
      .toEqual(["t3-light", "t3-dark", "everforest", "t3-light"]);
    expect([readAppearance("dark"), readAppearance({ resolved: "light" }), readAppearance({ mode: "system" }), readAppearance(undefined)])
      .toEqual(["dark", "light", null, null]);
  });
});
