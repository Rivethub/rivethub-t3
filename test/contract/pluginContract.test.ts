import { randomBytes } from "node:crypto";
import { lstat, mkdir, readFile, readdir, rm } from "node:fs/promises";
import * as path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

import * as Esbuild from "esbuild";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as Scope from "effect/Scope";
import * as Stream from "effect/Stream";
import * as React from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// @ts-expect-error The build scripts are untyped JavaScript.
import { rivethubWebOptions } from "../../scripts/rivethub-web.mjs";
import { RH_RPC_METHODS } from "../../src/core/rpc/contract.ts";
import { parseRhRpcError } from "../../src/core/rpc/errors.ts";
import type { PluginCommandAccess, PluginInvocationContext } from "@t3tools/plugin-sdk/server";
import type { PluginLinkInterceptContext, PluginLinkInterceptor } from "@t3tools/plugin-sdk/web";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BUNDLE_DIR = path.join(REPO_ROOT, "node_modules/.cache/rh-contract-bundles");
const SERVER_ENTRY = "src/adapters/t3/server.ts";
const WEB_ENTRY = "src/adapters/t3/web.tsx";

const PROJECTION_KEY = "t3/orchestration-v2/ProjectionStore/ProjectionStoreV2";
const IMPORTER_KEY = "t3/project/AgentSessionImporter";

const OWNER_UI_MESSAGE = "Plugin command requires owner UI access.";
const AUTHENTICATED_MESSAGE = "Plugin command requires an authenticated caller.";

type Caller = PluginInvocationContext;

interface RegisteredCommand {
  access?: PluginCommandAccess;
  input?: unknown;
  output?: unknown;
  run: (input: unknown, context: Caller) => unknown;
}

interface ProjectionHit {
  readonly mode: "hit" | "empty" | "absent";
  readonly threadIds?: readonly string[];
}

interface ImporterHit {
  readonly mode: "threads" | "empty" | "absent" | "fail";
  readonly threadIds?: readonly string[];
}

const ownerCaller: Caller = {
  source: "ws-client",
  role: "owner",
  principalId: "principal-owner",
  connectionId: "connection-1",
};
const guestCaller: Caller = { source: "ws-client", role: "guest" };
const agentCaller: Caller = { source: "mcp", role: "agent" };
const unknownCaller: Caller = { source: "ws-client", role: "unknown" };

const resolveInput = {
  rhSessionId: "rh-session-1",
  harness: "codex",
  nativeSessionId: "native-session-1",
  cwd: "/home/phil/work/rivethub-t3",
  title: "Memory resume",
  projectId: "project-1",
};

function expectedAccess(method: string): PluginCommandAccess {
  if (
    method.startsWith("node.") ||
    method.startsWith("harnesses.") ||
    method.startsWith("upkeep.") ||
    method.startsWith("share.") ||
    method.startsWith("t3.") ||
    method.startsWith("rh.") ||
    method === "memory.reviewResolve" ||
    method === "memory.tagsMutate"
  ) {
    return "owner-ui";
  }
  return "authenticated";
}

function denialFor(access: PluginCommandAccess, caller: Caller): string | null {
  if (access === "owner-ui") {
    if (caller.source !== "ws-client" || caller.role !== "owner") return OWNER_UI_MESSAGE;
    return null;
  }
  if (access === "authenticated") {
    if (caller.source !== "internal" && caller.role === "unknown") return AUTHENTICATED_MESSAGE;
    return null;
  }
  return null;
}

async function settle(value: unknown): Promise<unknown> {
  if (Effect.isEffect(value)) return Effect.runPromise(value as Effect.Effect<unknown, unknown>);
  if (
    value !== null &&
    typeof value === "object" &&
    "then" in value &&
    typeof (value as { then?: unknown }).then === "function"
  ) {
    return value;
  }
  return value;
}

function assertRecord(value: unknown, label: string): Record<string, unknown> {
  expect(value, label).toEqual(expect.any(Object));
  return value as Record<string, unknown>;
}

interface ServerHarness {
  readonly commands: Map<string, RegisteredCommand>;
  readonly disposers: Array<() => unknown>;
  readonly projectionCalls: unknown[][];
  readonly importerCalls: unknown[][];
  readonly host: Record<string, unknown>;
  invoke(method: string, input: unknown, caller: Caller): Promise<unknown>;
  dispose(): Promise<void>;
  closeRegistration(): void;
}

function createServerHarness(options: {
  readonly projection: ProjectionHit;
  readonly importer: ImporterHit;
}): ServerHarness {
  const commands = new Map<string, RegisteredCommand>();
  const disposers: Array<() => unknown> = [];
  const projectionCalls: unknown[][] = [];
  const importerCalls: unknown[][] = [];
  let registering = true;

  const projection =
    options.projection.mode === "absent"
      ? undefined
      : {
          findThreadIdsByNativeSession: (...args: unknown[]) => {
            projectionCalls.push(args);
            const threadIds =
              options.projection.mode === "hit" ? (options.projection.threadIds ?? ["thread-1"]) : [];
            return Promise.resolve(threadIds);
          },
        };

  const importer =
    options.importer.mode === "absent"
      ? undefined
      : {
          importRecentAgentThreads: (...args: unknown[]) => {
            importerCalls.push(args);
            if (options.importer.mode === "fail") {
              return Promise.reject(new Error("native session was not imported"));
            }
            const threadIds =
              options.importer.mode === "threads"
                ? (options.importer.threadIds ?? ["thread-imported"])
                : [];
            return Promise.resolve({
              importedCount: threadIds.length,
              skippedCount: 0,
              importedThreadIds: threadIds,
            });
          },
        };

  const projectRows = [{ id: "project-1", workspaceRoot: "/home/phil/work/rivethub-t3", title: "rivethub-t3" }];
  const projects = {
    snapshot: () => Promise.resolve(projectRows),
    listPage: ({ cursor }: { cursor?: number }) =>
      Promise.resolve({ projects: cursor ? [] : projectRows, nextCursor: null }),
    getById: (id: string) => Promise.resolve(projectRows.find((project) => project.id === id) ?? null),
    list: () => Promise.resolve(projectRows),
  };

  const installed = new Map<string, unknown>();
  if (projection) installed.set(PROJECTION_KEY, projection);
  if (importer) installed.set(IMPORTER_KEY, importer);
  installed.set("t3/project/ProjectService", projects);

  const resolveService = (key: unknown): unknown => {
    const name =
      typeof key === "string"
        ? key
        : key && typeof key === "object" && "key" in key && typeof (key as { key: unknown }).key === "string"
          ? (key as { key: string }).key
          : String(key);
    if (installed.has(name)) return installed.get(name);
    if (name.includes("ProjectionStore")) return projection;
    if (name.includes("AgentSessionImporter")) return importer;
    if (name.includes("ProjectService")) return projects;
    return undefined;
  };

  const services = {
    list: () =>
      [...installed.keys()].map((key) => ({
        key,
        pluginId: key.startsWith("t3/") ? "builtin" : "rivethub.t3",
        members: [],
        bindings: 1,
        enabled: true,
        lifecycle: false,
        scopes: ["host"],
      })),
    get: (key: unknown) => resolveService(key),
    getBuiltin: (key: unknown) => resolveService(key),
    register: (key: string, factory: (context: unknown) => unknown) => {
      if (!registering) throw new Error("Plugin services must register during activation.");
      installed.set(
        key,
        factory({ services, Effect, Schema, Stream, Scope, original: undefined, scope: "host" }),
      );
    },
    replace: (key: string, factory: (context: unknown) => unknown) => {
      if (!registering) throw new Error("Plugin services must register during activation.");
      installed.set(
        key,
        factory({
          services,
          Effect,
          Schema,
          Stream,
          Scope,
          original: installed.get(key),
          scope: "host",
        }),
      );
    },
    wrap: () => {
      if (!registering) throw new Error("Plugin services must register during activation.");
    },
  };

  const host = {
    id: "rivethub.t3",
    Effect,
    Schema,
    Stream,
    Scope,
    events: { on: () => undefined },
    http: { Response: {}, register: () => undefined },
    services,
    commands: {
      register: (name: string, command: RegisteredCommand) => {
        if (!registering) throw new Error("Plugin commands must register during activation.");
        if (!/^[a-zA-Z][a-zA-Z0-9_.-]*$/.test(name) || commands.has(name) || typeof command.run !== "function") {
          throw new Error(`Invalid or duplicate plugin command '${name}'.`);
        }
        if (
          command.access !== undefined &&
          command.access !== "owner-ui" &&
          command.access !== "authenticated" &&
          command.access !== "any"
        ) {
          throw new Error("Plugin command access must be 'owner-ui', 'authenticated', or 'any'.");
        }
        commands.set(name, command);
      },
      wrap: () => {
        if (!registering) throw new Error("Plugin wrappers must register during activation.");
      },
    },
    providers: { register: () => undefined, getBuiltin: () => undefined },
    onDispose: (dispose: () => unknown) => {
      if (typeof dispose !== "function") throw new Error("A plugin disposer must be a function.");
      disposers.push(dispose);
    },
  };

  return {
    commands,
    disposers,
    projectionCalls,
    importerCalls,
    host,
    async invoke(method, input, caller) {
      const command = commands.get(method);
      if (!command) throw new Error(`Plugin command '${method}' was not found.`);
      const access = command.access ?? "authenticated";
      const denial = denialFor(access, caller);
      if (denial) throw new Error(denial);
      return settle(await command.run(input, caller));
    },
    async dispose() {
      registering = false;
      for (const dispose of disposers) await dispose();
    },
    closeRegistration() {
      registering = false;
    },
  };
}

interface WebHarness {
  readonly styles: string[];
  readonly routes: Array<Record<string, unknown>>;
  readonly navigationItems: Array<Record<string, unknown>>;
  readonly panels: Array<Record<string, unknown>>;
  readonly actions: Array<Record<string, unknown>>;
  readonly interceptors: PluginLinkInterceptor[];
  readonly opened: string[];
  readonly disposers: Array<() => unknown>;
  readonly host: Record<string, unknown>;
  dispose(): Promise<void>;
}

function componentProxy(): unknown {
  const render = () => null;
  return new Proxy(render, {
    get: (_target, property) => (property === "$$typeof" ? undefined : componentProxy()),
    apply: () => null,
  });
}

function createWebHarness(): WebHarness {
  const styles: string[] = [];
  const routes: Array<Record<string, unknown>> = [];
  const navigationItems: Array<Record<string, unknown>> = [];
  const panels: Array<Record<string, unknown>> = [];
  const actions: Array<Record<string, unknown>> = [];
  const interceptors: PluginLinkInterceptor[] = [];
  const opened: string[] = [];
  const disposers: Array<() => unknown> = [];

  const host = {
    React,
    Effect,
    environmentId: "env_test",
    manifest: {
      id: "rivethub.t3",
      apiVersion: 1,
      name: "RivetHub Memory",
      version: "0.1.0",
      entries: { web: "web.js", server: "server.js" },
    },
    builtin: () => componentProxy(),
    ui: componentProxy(),
    features: () => [],
    register: () => undefined,
    style: (css: string) => {
      styles.push(css);
    },
    onDispose: (dispose: () => unknown) => {
      disposers.push(dispose);
    },
    panels: {
      register: (items: readonly Record<string, unknown>[]) => {
        panels.push(...items);
      },
      open: () => undefined,
    },
    routes: {
      register: (items: readonly Record<string, unknown>[]) => {
        routes.push(...items);
      },
      path: (routeId: string) => `/plugin/rivethub.t3/${routeId}`,
    },
    navigation: {
      register: (items: readonly Record<string, unknown>[]) => {
        navigationItems.push(...items);
      },
      open: (target: string) => {
        opened.push(target);
      },
    },
    actions: {
      register: (items: readonly Record<string, unknown>[]) => {
        actions.push(...items);
      },
    },
    composer: { insertText: () => undefined },
    threads: {
      openDraft: async () => ({
        threadRef: { environmentId: "env_test", threadId: "draft-thread" },
        draftId: "draft-1",
      }),
    },
    links: {
      registerInterceptor: (interceptor: PluginLinkInterceptor) => {
        interceptors.push(interceptor);
        let removed = false;
        const dispose = () => {
          if (removed) return;
          removed = true;
          const index = interceptors.indexOf(interceptor);
          if (index >= 0) interceptors.splice(index, 1);
        };
        return dispose;
      },
    },
    services: {
      list: async () => [],
      get: async () => undefined,
      getBuiltin: async () => undefined,
      register: () => undefined,
      replace: () => undefined,
      wrap: () => undefined,
      host: {
        list: async () => [],
        get: async () => undefined,
        getBuiltin: async () => undefined,
        register: () => undefined,
        replace: () => undefined,
        wrap: () => undefined,
      },
    },
    invoke: async () => undefined,
    desktop: null,
  };

  return {
    styles,
    routes,
    navigationItems,
    panels,
    actions,
    interceptors,
    opened,
    disposers,
    host,
    async dispose() {
      for (const dispose of [...disposers]) await dispose();
    },
  };
}

function resolveActivate(mod: Record<string, unknown>): (host: unknown) => unknown {
  const named = [mod.activate, mod.default, mod.plugin, mod.serverPlugin, mod.webPlugin];
  for (const candidate of named) {
    if (typeof candidate === "function") return candidate as (host: unknown) => unknown;
    if (
      candidate &&
      typeof candidate === "object" &&
      typeof (candidate as { activate?: unknown }).activate === "function"
    ) {
      const activate = (candidate as { activate: (host: unknown) => unknown }).activate;
      return (host) => activate.call(candidate, host);
    }
  }
  throw new Error(
    `Plugin entry has no activate export. Found keys: ${Object.keys(mod).join(", ") || "(none)"}`,
  );
}

async function bundleEntry(entryRelative: string): Promise<Record<string, unknown>> {
  const entryPath = path.join(REPO_ROOT, entryRelative);
  let info;
  try {
    info = await lstat(entryPath);
  } catch {
    throw new Error(
      `Tracks A/B still in flight: ${entryRelative} does not exist yet, so activation was not executed.`,
    );
  }
  if (!info.isFile()) {
    throw new Error(`Tracks A/B still in flight: ${entryRelative} is not a file.`);
  }

  await mkdir(BUNDLE_DIR, { recursive: true });
  const outfile = path.join(BUNDLE_DIR, `${path.basename(entryRelative, path.extname(entryRelative))}-${randomBytes(4).toString("hex")}.js`);
  const pending = new Map<string, { spec: string; importer: string }>();
  let stubSeq = 0;
  const web: { readonly plugins: Esbuild.Plugin[] } = entryRelative === WEB_ENTRY ? rivethubWebOptions : { plugins: [] };

  await Esbuild.build({
    absWorkingDir: REPO_ROOT,
    entryPoints: [entryPath],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    jsx: "automatic",
    legalComments: "none",
    logLevel: "silent",
    ...web,
    external: ["react", "react/jsx-runtime", "react/jsx-dev-runtime", "effect", "effect/*"],
    plugins: [
      ...web.plugins,
      {
        name: "stub-t3-sdk",
        setup(build) {
          build.onResolve({ filter: /^@t3tools\// }, (args) => {
            const id = `t3-stub-${stubSeq++}`;
            pending.set(id, { spec: args.path, importer: args.importer });
            return { path: id, namespace: "t3-stub" };
          });
          build.onLoad({ filter: /.*/, namespace: "t3-stub" }, async (args) => {
            const request = pending.get(args.path);
            const names = new Set<string>(["definePlugin"]);
            if (request?.importer) {
              const source = await readFile(request.importer, "utf8").catch(() => "");
              for (const name of valueImportNames(source, request.spec)) names.add(name);
            }
            const lines = [...names].map((name) =>
              name === "definePlugin"
                ? "export const definePlugin = (plugin) => plugin;"
                : `export const ${name} = undefined;`,
            );
            lines.push("export default { definePlugin };");
            return { contents: lines.join("\n"), loader: "js" };
          });
        },
      },
    ],
  });

  return (await import(pathToFileURL(outfile).href)) as Record<string, unknown>;
}

function valueImportNames(source: string, specifier: string): string[] {
  const escaped = specifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(String.raw`import\s+(type\s+)?([\s\S]*?)\s+from\s+["']${escaped}["']`, "g");
  const names: string[] = [];
  for (const match of source.matchAll(pattern)) {
    if (match[1]) continue;
    const clause = match[2] ?? "";
    const braceStart = clause.indexOf("{");
    if (braceStart === -1) continue;
    const inner = clause.slice(braceStart + 1, clause.indexOf("}", braceStart));
    for (const part of inner.split(",")) {
      const trimmed = part.trim();
      if (!trimmed || trimmed.startsWith("type ")) continue;
      const name = trimmed.split(/\s+as\s+/).pop()?.trim();
      if (name) names.push(name);
    }
  }
  return names;
}

async function activateModule(entryRelative: string, host: unknown): Promise<unknown> {
  const mod = await bundleEntry(entryRelative);
  const activate = resolveActivate(mod);
  return activate(host);
}

async function sourceTreeContains(dir: string, pattern: RegExp): Promise<string | null> {
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return null;
  }
  for (const name of names) {
    const full = path.join(dir, name);
    const info = await lstat(full);
    if (info.isDirectory()) {
      const nested = await sourceTreeContains(full, pattern);
      if (nested) return nested;
      continue;
    }
    if (!info.isFile() || !/\.(ts|tsx|css)$/.test(name)) continue;
    const text = await readFile(full, "utf8");
    if (pattern.test(text)) return path.relative(REPO_ROOT, full);
  }
  return null;
}

describe("server plugin contract", () => {
  let harness!: ServerHarness;

  beforeAll(async () => {
    harness = createServerHarness({
      projection: { mode: "empty" },
      importer: { mode: "empty" },
    });
    await activateModule(SERVER_ENTRY, harness.host);
    harness.closeRegistration();
  }, 60_000);

  afterAll(async () => {
    await rm(BUNDLE_DIR, { recursive: true, force: true });
  });

  it("registers every RivetHub RPC method with the locked access policy", () => {
    const methods = Object.values(RH_RPC_METHODS);
    expect(methods.length).toBeGreaterThan(0);
    for (const method of methods) {
      const command = harness.commands.get(method);
      expect(command, method).toBeTruthy();
      expect(command?.access, method).toBe(expectedAccess(method));
    }
  });

  it("rejects mcp/agent and guest callers for owner-ui commands before run", async () => {
    const sensitive = Object.values(RH_RPC_METHODS).filter((method) => expectedAccess(method) === "owner-ui");
    expect(sensitive).toEqual(
      expect.arrayContaining([
        "node.status",
        "memory.reviewResolve",
        "memory.tagsMutate",
        "harnesses.list",
        "upkeep.status",
        "share.status",
        "t3.prepareAction",
        "t3.confirmAction",
        "t3.resolveSession",
      ]),
    );

    for (const method of sensitive) {
      const command = harness.commands.get(method);
      expect(command?.access).toBe("owner-ui");
      let ran = false;
      harness.commands.set(method, {
        ...command!,
        run: () => {
          ran = true;
          return { ok: true };
        },
      });
      for (const caller of [agentCaller, guestCaller]) {
        ran = false;
        await expect(harness.invoke(method, {}, caller)).rejects.toThrow(OWNER_UI_MESSAGE);
        expect(ran, method).toBe(false);
      }
      harness.commands.set(method, command!);
    }
  });

  it("admits authenticated callers to read-only recall commands and rejects unknown callers", async () => {
    const reads = Object.values(RH_RPC_METHODS).filter((method) => expectedAccess(method) === "authenticated");
    expect(reads).toEqual(
      expect.arrayContaining([
        "memory.today",
        "memory.search",
        "memory.sessions",
        "memory.sessionDetail",
        "memory.topics",
        "memory.entities",
      ]),
    );

    for (const method of reads) {
      const command = harness.commands.get(method);
      expect(command?.access, method).toBe("authenticated");
      let ran = false;
      harness.commands.set(method, {
        ...command!,
        run: () => {
          ran = true;
          return { ok: true };
        },
      });
      ran = false;
      await expect(harness.invoke(method, {}, unknownCaller)).rejects.toThrow(AUTHENTICATED_MESSAGE);
      expect(ran, method).toBe(false);
      for (const caller of [ownerCaller, guestCaller, agentCaller]) {
        ran = false;
        await expect(harness.invoke(method, {}, caller)).resolves.toEqual({ ok: true });
        expect(ran, `${method} ${caller.role}`).toBe(true);
      }
      harness.commands.set(method, command!);
    }
  });

  it("preserves typed RhRpcError codes when commands reject", async () => {
    let caught: unknown;
    try {
      await harness.invoke(
        RH_RPC_METHODS.confirmAction,
        { challengeId: "missing-challenge", approved: true },
        ownerCaller,
      );
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeDefined();
    expect(parseRhRpcError(caught).code).toBe("RH_STEP_UP_REQUIRED");
  });

  it("disposes server resources without throwing", async () => {
    await expect(harness.dispose()).resolves.toBeUndefined();
  });
});

describe("t3.resolveSession", () => {
  afterAll(async () => {
    await rm(BUNDLE_DIR, { recursive: true, force: true });
  });

  async function resolveWith(options: {
    readonly projection: ProjectionHit;
    readonly importer: ImporterHit;
  }): Promise<{ harness: ServerHarness; result: Record<string, unknown> }> {
    const harness = createServerHarness(options);
    await activateModule(SERVER_ENTRY, harness.host);
    const result = assertRecord(
      await harness.invoke(RH_RPC_METHODS.resolveSession, resolveInput, ownerCaller),
      "resolveSession result",
    );
    return { harness, result };
  }

  it("opens an existing thread when ProjectionStoreV2 finds the native session", async () => {
    const { harness, result } = await resolveWith({
      projection: { mode: "hit", threadIds: ["thread-existing"] },
      importer: { mode: "threads", threadIds: ["thread-should-not-import"] },
    });
    expect(harness.projectionCalls.length).toBeGreaterThan(0);
    expect(harness.projectionCalls[0]?.[0]).toEqual(
      expect.objectContaining({ nativeSessionId: resolveInput.nativeSessionId }),
    );
    expect(harness.importerCalls).toHaveLength(0);
    expect(result.mode).toBe("open-thread");
    expect(result.threadId).toBe("thread-existing");
  }, 60_000);

  it("falls back to AgentSessionImporter.importRecentAgentThreads with a target", async () => {
    const { harness, result } = await resolveWith({
      projection: { mode: "empty" },
      importer: { mode: "threads", threadIds: ["thread-imported"] },
    });
    expect(harness.projectionCalls.length).toBeGreaterThan(0);
    expect(harness.importerCalls.length).toBeGreaterThan(0);
    expect(harness.importerCalls[0]?.[0]).toEqual(
      expect.objectContaining({
        target: expect.objectContaining({
          providerSessionId: resolveInput.nativeSessionId,
        }),
      }),
    );
    expect(result.mode).toBe("imported-thread");
    expect(result.threadId).toBe("thread-imported");
  }, 60_000);

  it("falls back to an open-draft handoff prompt when neither lookup yields a thread", async () => {
    const { harness, result } = await resolveWith({
      projection: { mode: "empty" },
      importer: { mode: "empty" },
    });
    expect(harness.importerCalls.length).toBeGreaterThan(0);
    expect(result.mode).toBe("open-draft");
    expect(result.threadId ?? null).toBeNull();
    expect(result.handoffPrompt).toEqual(expect.any(String));
    expect(String(result.handoffPrompt).length).toBeGreaterThan(0);
    expect(String(result.handoffPrompt)).toContain(resolveInput.rhSessionId);
  }, 60_000);

  it("still opens a draft when the projection and importer services are absent", async () => {
    const { result } = await resolveWith({
      projection: { mode: "absent" },
      importer: { mode: "absent" },
    });
    expect(result.mode).toBe("open-draft");
    expect(String(result.handoffPrompt ?? "")).toContain(resolveInput.title);
  }, 60_000);
});

describe("web plugin contract", () => {
  let harness!: WebHarness;
  let activateResult: unknown;

  beforeAll(async () => {
    harness = createWebHarness();
    activateResult = await activateModule(WEB_ENTRY, harness.host);
  }, 60_000);

  afterAll(async () => {
    await rm(BUNDLE_DIR, { recursive: true, force: true });
  });

  it("registers accent styles without forbidden colors or portals", async () => {
    const css = harness.styles.join("\n");
    expect(css).toMatch(/--rh-accent\s*:\s*#6cdbac/i);
    const hexes = css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    expect(hexes.length).toBeGreaterThan(0);
    for (const hex of hexes) expect(hex.toLowerCase()).toBe("#6cdbac");
    expect(css).not.toMatch(/createPortal|react-dom/);

    const portal = /\bcreatePortal\b|from\s+["']react-dom(?:\/[^"']*)?["']|ReactDOM\b/;
    for (const dir of ["src", "vendor/rivethub-app"]) {
      expect(await sourceTreeContains(path.join(REPO_ROOT, dir), portal), dir).toBeNull();
    }
  });

  it("registers routes, navigation, the thread-memory panel, shortcuts, and slash commands", () => {
    expect(harness.routes.length).toBeGreaterThan(0);
    for (const route of harness.routes) {
      expect(route.id).toEqual(expect.any(String));
      expect(route.title).toEqual(expect.any(String));
      expect(typeof route.component).toBe("function");
    }
    expect(harness.navigationItems.length).toBeGreaterThan(0);
    for (const item of harness.navigationItems) {
      expect(item.id).toEqual(expect.any(String));
      expect(item.title).toEqual(expect.any(String));
      expect(item.path).toEqual(expect.any(String));
    }
    expect(harness.panels.map((panel) => panel.id)).toContain("thread-memory");
    for (const panel of harness.panels) expect(typeof panel.component).toBe("function");

    const shortcuts = [...harness.actions, ...harness.panels]
      .map((item) => item.shortcut)
      .filter((shortcut): shortcut is string => typeof shortcut === "string");
    expect(shortcuts).toEqual(expect.arrayContaining(["mod+alt+m", "mod+alt+r", "mod+alt+y"]));
    expect(shortcuts).not.toContain("mod+shift+m");

    const slashCommands = harness.actions
      .map((action) => action.slashCommand)
      .filter((command): command is string => typeof command === "string")
      .map((command) => command.replace(/^\//, ""));
    expect(slashCommands).toEqual(expect.arrayContaining(["memory", "recall", "share", "receive"]));
  });

  it("intercepts RivetHub links and leaves unrelated URLs alone", () => {
    expect(harness.interceptors.length).toBeGreaterThan(0);
    const context = (href: string): PluginLinkInterceptContext => ({
      href,
      source: "chat-markdown",
      environmentId: "env_test" as PluginLinkInterceptContext["environmentId"],
      threadRef: null,
    });

    const run = (href: string): boolean | void => {
      let handled: boolean | void = undefined;
      for (const interceptor of harness.interceptors) {
        const value = interceptor(context(href));
        if (value === true) handled = true;
      }
      return handled;
    };

    harness.opened.length = 0;
    expect(run("https://localhost:5174/session/native-session-1")).toBe(true);
    expect(harness.opened.length).toBeGreaterThan(0);

    harness.opened.length = 0;
    expect(run("rivethub://session/native-session-1")).toBe(true);
    expect(harness.opened.length).toBeGreaterThan(0);

    const before = harness.opened.length;
    const external = run("https://github.com/Rivethub/rivethub-t3");
    expect(external === undefined || external === false).toBe(true);
    expect(harness.opened.length).toBe(before);

    for (const shareUrl of [
      "https://rivethub.cloud/s/abc#key123",
      "https://rivethub.cloud/share/abc#key123",
    ]) {
      harness.opened.length = 0;
      expect(run(shareUrl)).toBe(true);
      expect(harness.opened.length).toBeGreaterThan(0);
      for (const openedUrl of harness.opened) {
        expect(openedUrl).not.toContain("key123");
        expect(openedUrl).not.toContain("shareCodeOrUrl");
      }
    }

    for (const ignoredUrl of [
      "http://rivethub.cloud/s/abc#key123",
      "https://rivethub.cloud/docs/intro",
    ]) {
      const countBefore = harness.opened.length;
      const result = run(ignoredUrl);
      expect(result === undefined || result === false).toBe(true);
      expect(harness.opened.length).toBe(countBefore);
    }
  });

  it("removes link listeners when disposers run", async () => {
    expect(harness.interceptors.length).toBeGreaterThan(0);
    if (typeof activateResult === "function") {
      harness.disposers.push(activateResult as () => unknown);
    }
    await expect(harness.dispose()).resolves.toBeUndefined();
    expect(harness.interceptors).toHaveLength(0);
  });
});
