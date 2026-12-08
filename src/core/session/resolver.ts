import * as Effect from "effect/Effect";
import type { ResolveSessionInput, ResolveSessionResult, SessionDetailResponse, SessionTranscriptResponse } from "../rpc/contract";
import {
  buildHandoffPrompt,
  mapHarnessToT3,
  matchProjectByWorkspaceCwd,
  type ProjectCandidate,
  type T3DriverKind,
  type T3ImportSourceKind,
} from "./harnessMap";

export interface SessionResolverPort {
  readonly findLiveThread: (target: { driver: T3DriverKind; nativeSessionId: string }) => Effect.Effect<string | undefined, unknown>;
  readonly projects: () => Effect.Effect<readonly ProjectCandidate[], unknown>;
  readonly importThread: (target: { project: ProjectCandidate; source: T3ImportSourceKind; nativeSessionId: string }) => Effect.Effect<string | undefined, unknown>;
  readonly detail: (id: string) => Promise<SessionDetailResponse>;
  readonly transcript: (input: { sessionId: string; limit: number; offset?: number }) => Promise<SessionTranscriptResponse>;
}

function bestEffort<A>(effect: Effect.Effect<A, unknown>): Effect.Effect<A | undefined> {
  return effect.pipe(Effect.catch(() => Effect.succeed(undefined)));
}

function tryRead<A>(read: () => Promise<A>): Effect.Effect<A | undefined> {
  return bestEffort(Effect.tryPromise(read));
}

export function resolveSession(input: ResolveSessionInput, port: SessionResolverPort): Effect.Effect<ResolveSessionResult> {
  return Effect.gen(function* () {
    const { rhSessionId, harness } = input;
    const mapping = mapHarnessToT3(harness);
    const nativeSessionId = input.nativeSessionId?.trim() || undefined;
    const cwd = input.cwd ?? null;
    const [existing, projects] = yield* Effect.all([
      nativeSessionId && mapping.t3Driver
        ? bestEffort(port.findLiveThread({ driver: mapping.t3Driver, nativeSessionId }))
        : Effect.succeed(undefined),
      bestEffort(port.projects()),
    ], { concurrency: 2 });

    let project = matchProjectByWorkspaceCwd(cwd, projects ?? []);
    if (existing) return {
      mode: "open-thread", threadId: existing, projectId: project?.id ?? input.projectId ?? null,
      cwd, handoffPrompt: null, reason: "Matched existing T3 thread.",
    };

    let detail: SessionDetailResponse | undefined;
    let readDetail = false;
    if (!cwd || !nativeSessionId) {
      detail = yield* tryRead(() => port.detail(rhSessionId));
      readDetail = true;
      project ??= matchProjectByWorkspaceCwd(detail?.session.cwd, projects ?? []);
    }
    const resumableId = nativeSessionId ?? detail?.session.nativeSessionId;
    if (!nativeSessionId && resumableId && mapping.t3Driver && !detail?.session.importKey) {
      const found = yield* bestEffort(port.findLiveThread({ driver: mapping.t3Driver, nativeSessionId: resumableId }));
      if (found) return {
        mode: "open-thread", threadId: found, projectId: project?.id ?? input.projectId ?? null,
        cwd: cwd ?? detail?.session.cwd ?? null, handoffPrompt: null, reason: "Matched existing T3 thread.",
      };
    }
    if (project && resumableId && mapping.importSource && !detail?.session.importKey) {
      const threadId = yield* bestEffort(port.importThread({ project, source: mapping.importSource, nativeSessionId: resumableId }));
      if (threadId) return {
        mode: "imported-thread", threadId, projectId: project.id, cwd: cwd ?? detail?.session.cwd ?? null,
        handoffPrompt: null, reason: "Imported native session into T3.",
      };
    }

    const [fullDetail, firstPage] = yield* Effect.all([
      readDetail ? Effect.succeed(detail) : tryRead(() => port.detail(rhSessionId)),
      tryRead(() => port.transcript({ sessionId: rhSessionId, limit: 6 })),
    ], { concurrency: 2 });
    const tail = firstPage && firstPage.total > 6
      ? yield* tryRead(() => port.transcript({ sessionId: rhSessionId, limit: 6, offset: firstPage.total - 6 }))
      : firstPage;
    const resolvedCwd = cwd ?? fullDetail?.session.cwd ?? null;
    project ??= matchProjectByWorkspaceCwd(fullDetail?.session.cwd, projects ?? []);
    const fallbackProjectId = resolvedCwd ? null : (input.projectId ?? null);
    return {
      mode: "open-draft", threadId: null, projectId: project?.id ?? fallbackProjectId, cwd: resolvedCwd,
      handoffPrompt: buildHandoffPrompt({
        title: input.title ?? fullDetail?.session.title,
        harness: mapping.canonicalHarness, sessionId: rhSessionId,
        summary: fullDetail?.session.summary ?? fullDetail?.summaryTree.find((node) => node.kind === "root")?.summary,
        recentMessages: tail?.messages ?? firstPage?.messages,
      }),
      reason: !mapping.supportsNativeResume ? "Native transcript import is unavailable for this harness."
        : project ? "No resumable local transcript was found."
        : "No T3 project matched this session’s workspace.",
    };
  });
}
