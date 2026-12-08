import { definePlugin } from "@t3tools/plugin-sdk";
import type { PluginCommandAccess, PluginInvocationContext, ServerPluginDefinition, ServerPluginHost } from "@t3tools/plugin-sdk/server";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import { RhBridge } from "../../core/rh/bridge";
import { RhClient } from "../../core/rh/client";
import { NodeLifecycle, record, string } from "../../core/rh/nodeLifecycle";
import { ShareClient } from "../../core/rh/shareClient";
import { createTodayProxy } from "../../core/rh/todayProxy";
import { UpkeepClient } from "../../core/rh/upkeepClient";
import * as Rpc from "../../core/rpc/contract";
import { redactSensitiveText, RhRpcError } from "../../core/rpc/errors";
import type { ProjectCandidate } from "../../core/session/harnessMap";
import { resolveSession, type SessionResolverPort } from "../../core/session/resolver";

const PROJECTIONS = "t3/orchestration-v2/ProjectionStore/ProjectionStoreV2";
const PROJECTS = "t3/project/ProjectService";
const IMPORTER = "t3/project/AgentSessionImporter";

type Method = (typeof Rpc.RH_RPC_METHODS)[keyof typeof Rpc.RH_RPC_METHODS];
type Register = (name: Method) => void;

function member(service: unknown, name: string): unknown {
  return service !== null && (typeof service === "object" || typeof service === "function")
    ? Reflect.get(service, name)
    : undefined;
}

function call(service: unknown, name: string, ...args: unknown[]): unknown {
  const method = member(service, name);
  return typeof method === "function" ? Reflect.apply(method, service, args) : undefined;
}

function asEffect(run: () => unknown): Effect.Effect<unknown, unknown> {
  return Effect.try({
    try: run,
    catch: rpcError,
  }).pipe(Effect.flatMap((value) => {
    // The T3 host exposes already-provided services through opaque builtin discovery.
    if (Effect.isEffect(value)) return (value as Effect.Effect<unknown, unknown>).pipe(Effect.mapError(rpcError));
    return Effect.tryPromise({
      try: () => Promise.resolve(value),
      catch: rpcError,
    });
  }));
}

function threadId(value: unknown): string | undefined {
  if (Array.isArray(value)) return string(value[0], record(value[0]).threadId) ?? undefined;
  const row = record(value);
  return string(row.threadId, Array.isArray(row.importedThreadIds) ? row.importedThreadIds[0] : undefined) ?? undefined;
}

function decodeProjects(value: unknown): ProjectCandidate[] {
  const rows = Array.isArray(value) ? value : record(value).projects;
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((item) => {
    const row = record(item);
    const id = string(row.id, row.projectId);
    const workspaceRoot = string(row.workspaceRoot, row.cwd);
    return id && workspaceRoot && row.deletedAt == null ? [{ id, workspaceRoot }] : [];
  });
}

function sessionPort(host: Pick<ServerPluginHost, "services">, client: RhClient): SessionResolverPort {
  const builtin = (key: string) => host.services.getBuiltin(key);
  const hasProjectionLookup = () => typeof member(builtin(PROJECTIONS), "findThreadIdsByNativeSession") === "function";
  return {
    findLiveThread: (target) => hasProjectionLookup()
      ? asEffect(() => call(builtin(PROJECTIONS), "findThreadIdsByNativeSession", target)).pipe(Effect.map(threadId))
      : Effect.succeed(undefined),
    projects: () => Effect.gen(function* () {
      const service = builtin(PROJECTS);
      const snapshot = member(service, "snapshot");
      if (snapshot !== undefined) {
        const result = yield* asEffect(() => typeof snapshot === "function" ? call(service, "snapshot") : snapshot)
          .pipe(Effect.catch(() => Effect.succeed(undefined)));
        if (result !== undefined) return decodeProjects(result);
      }
      const projects: ProjectCandidate[] = [];
      let cursor = 0;
      for (;;) {
        const page = yield* asEffect(() => call(service, "listPage", { cursor, limit: 200 }));
        projects.push(...decodeProjects(page));
        const next = record(page).nextCursor;
        if (typeof next !== "number" || next <= cursor) return projects;
        cursor = next;
      }
    }),
    importThread: ({ project, source, nativeSessionId }) => !hasProjectionLookup()
      ? Effect.succeed(undefined)
      : asEffect(() => call(builtin(IMPORTER), "importRecentAgentThreads", {
          projectId: project.id,
          expectedWorkspaceRoot: project.workspaceRoot,
          target: { source, providerSessionId: nativeSessionId },
        })).pipe(Effect.map(threadId)),
    detail: (id) => client.sessionDetail(id),
    transcript: (input) => client.sessionTranscript(input),
  };
}

function rpcError(error: unknown): RhRpcError {
  if (error instanceof RhRpcError) return error;
  return new RhRpcError({
    code: "RH_UPSTREAM_ERROR", message: "The RivetHub command failed.",
    detail: error instanceof Error ? redactSensitiveText(error.message) : undefined,
  });
}

interface HandlerOptions {
  readonly lifecycle?: NodeLifecycle;
  readonly bridge?: RhBridge;
}

export function createServerPluginHandlers(host: ServerPluginHost, options: HandlerOptions = {}): Record<Method, Register> {
  const lifecycle = options.lifecycle ?? new NodeLifecycle();
  const bridge = options.bridge ?? new RhBridge({ lifecycle });
  const client = new RhClient(bridge);
  const share = new ShareClient(bridge, (id) => client.shareConversationId(id), () => lifecycle.hasSigningKey());
  const upkeep = new UpkeepClient(bridge);
  const proxy = createTodayProxy(bridge);
  const resolver = sessionPort(host, client);
  host.onDispose(() => {
    share.dispose();
    bridge.dispose();
  });

  function command<I, O>(
    access: PluginCommandAccess,
    input: Schema.Codec<I, unknown>,
    run: (input: I, caller: PluginInvocationContext) => O | Promise<O> | Effect.Effect<O, unknown>,
  ): Register {
    return (name) => host.commands.register(name, {
      access,
      input,
      run: async (value, caller) => {
        if (access === "owner-ui" && (caller.source !== "ws-client" || caller.role !== "owner")) {
          throw new RhRpcError({ code: "RH_PERMISSION_DENIED", message: "Plugin command requires owner UI access." });
        }
        if (access === "authenticated" && caller.source !== "internal" && caller.role === "unknown") {
          throw new RhRpcError({ code: "RH_PERMISSION_DENIED", message: "Plugin command requires an authenticated caller." });
        }
        try {
          const outcome = run(value, caller);
          if (Effect.isEffect(outcome)) {
            const wrapped = (outcome as Effect.Effect<O, unknown>).pipe(
              Effect.map((ok) => ({ ok: true as const, value: ok })),
              Effect.catch((cause) => Effect.succeed({ ok: false as const, cause })),
            );
            const settled = await Effect.runPromise(wrapped);
            if (!settled.ok) throw rpcError(settled.cause);
            return settled.value;
          }
          return await outcome;
        } catch (error) {
          throw rpcError(error);
        }
      },
    });
  }

  const resolveProjectFilter = (project: string | undefined): Effect.Effect<string | undefined> =>
    !project
      ? Effect.succeed(undefined)
      : resolver.projects().pipe(
          Effect.map((projects) => projects.find((entry) => entry.id === project)?.workspaceRoot ?? project),
          Effect.catch(() => Effect.succeed(project)),
        );

  const empty = Schema.UndefinedOr(Schema.Struct({}));
  const id = Schema.Trimmed.check(Schema.isNonEmpty());
  const method = Rpc.RH_RPC_METHODS;
  const owner = "owner-ui";
  const authenticated = "authenticated";
  return {
    [method.nodeStatus]: command(owner, empty, () => lifecycle.getNodeStatus()),
    [method.nodeStart]: command(owner, empty, () => lifecycle.ensureNodeStarted()),
    [method.nodeInstall]: command(owner, Rpc.NodeInstallInputSchema, ({ confirmToken }, caller) =>
      lifecycle.installRhNode(() => bridge.consumeStepUp(confirmToken, "node.install", {}, caller))),
    [method.nodeRecheck]: command(owner, empty, () => lifecycle.getNodeStatus()),
    [method.memoryToday]: command(authenticated, empty, () => client.today()),
    [method.memoryReview]: command(authenticated, empty, () => client.review()),
    [method.memoryReviewResolve]: command(owner, Rpc.ReviewResolveInputSchema, (input) => client.reviewResolve(input)),
    [method.memorySearch]: command(authenticated, Rpc.SearchInputSchema, (input) =>
      resolveProjectFilter(input.project).pipe(
        Effect.flatMap((project) => Effect.tryPromise({
          try: () => client.search({ ...input, ...(project ? { project } : {}) }),
          catch: rpcError,
        })),
      )),
    [method.memorySessions]: command(authenticated, Rpc.SessionsListInputSchema, (input) =>
      resolveProjectFilter(input.project).pipe(
        Effect.flatMap((project) => Effect.tryPromise({
          try: () => client.sessions({ ...input, ...(project ? { project } : {}) }),
          catch: rpcError,
        })),
      )),
    [method.memorySessionDetail]: command(authenticated, Schema.Struct({ sessionId: id }), ({ sessionId }) => client.sessionDetail(sessionId)),
    [method.memorySessionTranscript]: command(authenticated, Rpc.SessionTranscriptInputSchema, (input) => client.sessionTranscript(input)),
    [method.memoryToolOutput]: command(authenticated, Rpc.ToolOutputInputSchema, (input) => client.toolOutput(input)),
    [method.memoryTopics]: command(authenticated, Rpc.TopicsListInputSchema, (input) => client.topics(input)),
    [method.memoryTopicDetail]: command(authenticated, Schema.Struct({ topicId: id }), ({ topicId }) => client.topicDetail(topicId)),
    [method.memoryEntities]: command(authenticated, Rpc.EntitiesListInputSchema, (input) => client.entities(input)),
    [method.memoryEntityDetail]: command(authenticated, Schema.Struct({ entityId: id }), ({ entityId }) => client.entityDetail(entityId)),
    [method.memoryTags]: command(authenticated, Rpc.TagsListInputSchema, (input) => client.tags(input)),
    [method.memoryTagsMutate]: command(owner, Rpc.TagsMutateInputSchema, (input) => client.tagsMutate(input)),
    [method.memorySessionExport]: command(authenticated, Rpc.SessionExportInputSchema, (input) => client.sessionExport(input)),
    [method.harnessesList]: command(owner, empty, async () => ({ harnesses: await client.harnesses() })),
    [method.harnessesPreview]: command(owner, Schema.Struct({ harnessId: id }), ({ harnessId }) => client.harnessPreview(harnessId)),
    [method.harnessesApply]: command(owner, Rpc.HarnessApplyInputSchema, ({ confirmToken, ...params }, caller) => {
      bridge.consumeStepUp(confirmToken, "harnesses.apply", params, caller);
      return client.harnessApply(params.harnessId);
    }),
    [method.upkeepStatus]: command(owner, empty, () => upkeep.status()),
    [method.upkeepRun]: command(owner, Rpc.UpkeepRunInputSchema, (input) => upkeep.run(input)),
    [method.shareStatus]: command(owner, empty, () => share.status()),
    [method.shareSpaces]: command(owner, Schema.Struct({ serverId: Schema.optional(id) }), ({ serverId }) => share.spaces(serverId)),
    [method.shareSpaceDetail]: command(owner, Schema.Struct({ spaceId: id, serverId: Schema.optional(id) }), ({ spaceId, serverId }) =>
      share.spaceDetail(spaceId, serverId)),
    [method.shareKeys]: command(owner, empty, () => share.keys()),
    [method.shareServers]: command(owner, empty, () => share.servers()),
    [method.shareServerAdd]: command(owner, Rpc.ShareServerAddInputSchema, (input) => share.serverAdd(input)),
    [method.shareServerRemove]: command(owner, Rpc.ShareServerRemoveInputSchema, ({ confirmToken, ...params }, caller) => {
      bridge.consumeStepUp(confirmToken, "share.serverRemove", params, caller);
      return share.serverRemove(params.serverId);
    }),
    [method.shareSendPlan]: command(owner, Rpc.ShareSendPlanInputSchema, (input, caller) => share.sendPlan(input, caller.principalId)),
    [method.shareSendScan]: command(owner, Rpc.ShareSendScanInputSchema, (input, caller) => share.sendScan(input, caller.principalId)),
    [method.shareSendConfirm]: command(owner, Rpc.ShareSendConfirmInputSchema, ({ confirmToken, ...params }, caller) => {
      bridge.consumeStepUp(confirmToken, "share.sendConfirm", params, caller);
      return share.sendConfirm(params, caller.principalId);
    }),
    [method.shareReceiveInspect]: command(owner, Rpc.ShareReceiveInspectInputSchema, (input, caller) => share.receiveInspect(input, caller.principalId)),
    [method.shareReceiveImport]: command(owner, Rpc.ShareReceiveImportInputSchema, ({ confirmToken, ...params }, caller) => {
      bridge.consumeStepUp(confirmToken, "share.receiveImport", params, caller);
      return share.receiveImport(params, caller.principalId);
    }),
    [method.prepareAction]: command(owner, Rpc.PrepareActionInputSchema, ({ action, summary, params }, caller) =>
      bridge.prepareAction(action, summary, params, caller)),
    [method.confirmAction]: command(owner, Rpc.ConfirmActionInputSchema, ({ challengeId, approved }, caller) =>
      bridge.confirmAction(challengeId, approved, caller)),
    [method.resolveSession]: command(owner, Rpc.ResolveSessionInputSchema, (input) => resolveSession(input, resolver)),
    [method.rhRequest]: command(owner, Rpc.RhRequestInputSchema, proxy),
    [method.rhRelogin]: command(owner, empty, () => bridge.forceRelogin().then(() => ({ ok: true as const }))),
  };
}

export function activate(host: ServerPluginHost): void {
  const handlers = createServerPluginHandlers(host);
  for (const method of Object.values(Rpc.RH_RPC_METHODS)) handlers[method](method);
}

export default definePlugin({
  activate,
} satisfies ServerPluginDefinition);
