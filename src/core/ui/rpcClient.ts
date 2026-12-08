import {
  createElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import type {
  ConfirmActionInput,
  ConfirmActionResult,
  EntityDetailResponse,
  EntityRef,
  HarnessInfo,
  HarnessPreviewResponse,
  NodeActionResult,
  NodeStatus,
  PrepareActionInput,
  PrepareActionResult,
  ResolveSessionInput,
  ResolveSessionResult,
  ReviewQueueResponse,
  ReviewResolveInput,
  RH_RPC_METHODS,
  SearchInput,
  SearchResponse,
  SessionDetailResponse,
  SessionExportResponse,
  SessionSummary,
  SessionsListInput,
  SessionsListResponse,
  SessionTranscriptInput,
  SessionTranscriptResponse,
  ShareKeyInfo,
  ShareReceiveImportInput,
  ShareReceiveImportResponse,
  ShareReceiveInspectInput,
  ShareReceiveInspectResponse,
  ShareSendConfirmInput,
  ShareSendConfirmResponse,
  ShareSendPlanInput,
  ShareSendPlanResponse,
  ShareSendScanInput,
  ShareSendScanResponse,
  ShareServerAddInput,
  ShareServerEntry,
  ShareSpaceDetailResponse,
  ShareSpaceSummary,
  ShareStatusResponse,
  TagsMutateInput,
  TodayResponse,
  ToolOutputInput,
  ToolOutputResponse,
  TopicDetailResponse,
  TopicRef,
  UpkeepStatusResponse,
} from "../rpc/contract.ts";
import { parseRhRpcError, RhRpcError, type RhRpcErrorPayload } from "../rpc/errors.ts";
import type { ShareRpcBridge } from "./share/types.ts";

type Empty = Record<string, never>;

/** Input and output of every server command, keyed by its wire name. */
interface RpcMethodTypes {
  "node.status": [Empty, NodeStatus];
  "node.start": [Empty, NodeActionResult];
  "node.install": [{ confirmToken: string }, NodeActionResult];
  "node.recheck": [Empty, NodeStatus | NodeActionResult];
  "memory.today": [Empty, TodayResponse];
  "memory.review": [Empty, ReviewQueueResponse];
  "memory.reviewResolve": [ReviewResolveInput, unknown];
  "memory.search": [SearchInput, SearchResponse];
  "memory.sessions": [SessionsListInput, SessionsListResponse];
  "memory.sessionDetail": [{ sessionId: string }, SessionDetailResponse];
  "memory.sessionTranscript": [SessionTranscriptInput, SessionTranscriptResponse];
  "memory.toolOutput": [ToolOutputInput, ToolOutputResponse];
  "memory.topics": [{ query?: string; limit?: number }, { topics: readonly TopicRef[] }];
  "memory.topicDetail": [{ topicId: string }, TopicDetailResponse];
  "memory.entities": [
    { query?: string; type?: string; limit?: number },
    { entities: readonly EntityRef[] },
  ];
  "memory.entityDetail": [{ entityId: string }, EntityDetailResponse];
  "memory.tags": [
    { targetType?: string; targetId?: string },
    { tags: readonly { name: string; count?: number }[] },
  ];
  "memory.tagsMutate": [TagsMutateInput, { ok: boolean; tags: readonly string[] }];
  "memory.sessionExport": [
    { sessionId: string; format?: "markdown" | "json" },
    SessionExportResponse,
  ];
  "harnesses.list": [Empty, { harnesses: readonly HarnessInfo[] }];
  "harnesses.preview": [{ harnessId: string }, HarnessPreviewResponse];
  "harnesses.apply": [
    { harnessId: string; confirmToken: string },
    { harnessId: string; applied: boolean; message: string },
  ];
  "upkeep.status": [Empty, UpkeepStatusResponse];
  "upkeep.run": [{ scope?: string }, { started: boolean; jobId: string | null; message: string }];
  "share.status": [Empty, ShareStatusResponse];
  "share.spaces": [{ serverId?: string }, { spaces: readonly ShareSpaceSummary[] }];
  "share.spaceDetail": [{ spaceId: string; serverId?: string }, ShareSpaceDetailResponse];
  "share.keys": [Empty, { keys: readonly ShareKeyInfo[] }];
  "share.servers": [Empty, { servers: readonly ShareServerEntry[] }];
  "share.serverAdd": [ShareServerAddInput, { server: ShareServerEntry }];
  "share.serverRemove": [{ serverId: string; confirmToken: string }, unknown];
  "share.sendPlan": [ShareSendPlanInput, ShareSendPlanResponse];
  "share.sendScan": [ShareSendScanInput, ShareSendScanResponse];
  "share.sendConfirm": [ShareSendConfirmInput, ShareSendConfirmResponse];
  "share.receiveInspect": [ShareReceiveInspectInput, ShareReceiveInspectResponse];
  "share.receiveImport": [ShareReceiveImportInput, ShareReceiveImportResponse];
  "t3.prepareAction": [PrepareActionInput, PrepareActionResult];
  "t3.confirmAction": [ConfirmActionInput, ConfirmActionResult];
  "t3.resolveSession": [ResolveSessionInput, ResolveSessionResult];
}

/** Type-only import: a value import would bundle every Effect schema into the web entry. */
export type RpcMethod = (typeof RH_RPC_METHODS)[keyof typeof RH_RPC_METHODS];
export type RpcInput<M extends RpcMethod> = RpcMethodTypes[M][0];
export type RpcOutput<M extends RpcMethod> = RpcMethodTypes[M][1];

/** Read views that may be cached. Share data never is. */
export type CachedRpcMethod =
  | "node.status"
  | "memory.today"
  | "memory.review"
  | "memory.search"
  | "memory.sessions"
  | "memory.sessionDetail"
  | "memory.sessionTranscript"
  | "memory.toolOutput"
  | "memory.topics"
  | "memory.topicDetail"
  | "memory.entities"
  | "memory.entityDetail"
  | "memory.tags"
  | "harnesses.list"
  | "upkeep.status";

export interface QuerySnapshot<T> {
  readonly data: T | undefined;
  readonly error: RhRpcErrorPayload | null;
  readonly loading: boolean;
}

interface CacheEntry {
  readonly method: CachedRpcMethod;
  readonly input: unknown;
  readonly listeners: Set<() => void>;
  snapshot: QuerySnapshot<unknown>;
  settledAt: number;
  inFlight: Promise<void> | null;
}

export interface RhRpcClient {
  /** Uncached call. Rejects with `RhRpcError`. */
  readonly call: <M extends RpcMethod>(method: M, input: RpcInput<M>) => Promise<RpcOutput<M>>;
  readonly query: {
    readonly read: <M extends CachedRpcMethod>(
      method: M,
      input: RpcInput<M>,
    ) => QuerySnapshot<RpcOutput<M>>;
    readonly subscribe: <M extends CachedRpcMethod>(
      method: M,
      input: RpcInput<M>,
      listener: () => void,
    ) => () => void;
    /** Joins a request already in flight. Skips the request while the entry is fresh, unless forced. */
    readonly load: <M extends CachedRpcMethod>(
      method: M,
      input: RpcInput<M>,
      force?: boolean,
    ) => Promise<void>;
  };
  /** Expires entries whose method starts with a prefix and reloads the ones on screen. */
  readonly invalidate: (...methodPrefixes: readonly string[]) => void;
}

const FRESH_MS = 15_000;
const MAX_IDLE_ENTRIES = 80;
const IDLE: QuerySnapshot<never> = { data: undefined, error: null, loading: false };
const PENDING: QuerySnapshot<never> = { data: undefined, error: null, loading: true };

export function createRhRpcClient(
  invoke: (method: string, input?: unknown) => Promise<unknown>,
): RhRpcClient {
  const entries = new Map<string, CacheEntry>();

  const call: RhRpcClient["call"] = async (method, input) => {
    try {
      // The server command encodes its declared output schema, so the shape is trusted here.
      return (await invoke(method, input)) as RpcOutput<typeof method>;
    } catch (error) {
      throw error instanceof RhRpcError ? error : new RhRpcError(parseRhRpcError(error));
    }
  };

  const keyOf = (method: string, input: unknown) => `${method}:${JSON.stringify(input)}`;

  const entryFor = (method: CachedRpcMethod, input: unknown): CacheEntry => {
    const key = keyOf(method, input);
    const found = entries.get(key);
    if (found) {
      entries.delete(key);
      entries.set(key, found);
      return found;
    }
    const created: CacheEntry = {
      method,
      input,
      listeners: new Set(),
      snapshot: PENDING,
      settledAt: 0,
      inFlight: null,
    };
    entries.set(key, created);
    let excess = entries.size - MAX_IDLE_ENTRIES;
    for (const [oldKey, entry] of entries) {
      if (excess <= 0) break;
      if (entry === created || entry.listeners.size > 0 || entry.inFlight) continue;
      entries.delete(oldKey);
      excess -= 1;
    }
    return created;
  };

  const publish = (entry: CacheEntry, snapshot: QuerySnapshot<unknown>) => {
    entry.snapshot = snapshot;
    for (const listener of [...entry.listeners]) listener();
  };

  const loadEntry = (entry: CacheEntry, force = false): Promise<void> => {
    if (entry.inFlight) return entry.inFlight;
    if (!force && Date.now() - entry.settledAt < FRESH_MS) return Promise.resolve();
    const settle = (result: Pick<QuerySnapshot<unknown>, "data" | "error">) => {
      // An invalidation replaced this request, so its answer may predate the change.
      if (entry.inFlight !== request) return;
      entry.inFlight = null;
      entry.settledAt = Date.now();
      publish(entry, { ...result, loading: false });
    };
    const request: Promise<void> = call(entry.method, entry.input as never).then(
      (data) => settle({ data, error: null }),
      (error) => settle({ data: entry.snapshot.data, error: parseRhRpcError(error) }),
    );
    entry.inFlight = request;
    if (!entry.snapshot.loading) publish(entry, { ...entry.snapshot, loading: true });
    return request;
  };

  return {
    call,
    query: {
      read: (method, input) =>
        (entries.get(keyOf(method, input))?.snapshot ?? PENDING) as QuerySnapshot<
          RpcOutput<typeof method>
        >,
      subscribe: (method, input, listener) => {
        const entry = entryFor(method, input);
        entry.listeners.add(listener);
        return () => {
          entry.listeners.delete(listener);
        };
      },
      load: (method, input, force) => loadEntry(entryFor(method, input), force),
    },
    invalidate: (...prefixes) => {
      for (const entry of [...entries.values()]) {
        if (!prefixes.some((prefix) => entry.method.startsWith(prefix))) continue;
        entry.settledAt = 0;
        entry.inFlight = null;
        if (entry.listeners.size > 0) void loadEntry(entry, true);
      }
    },
  };
}

export interface RpcQuery<T> extends QuerySnapshot<T> {
  readonly refetch: () => void;
}

/** Pass `null` as input to keep the query idle. */
export function useRpcQuery<M extends CachedRpcMethod>(
  rpc: RhRpcClient,
  method: M,
  input: RpcInput<M> | null,
  options: { readonly pollMs?: number } = {},
): RpcQuery<RpcOutput<M>> {
  const key = input === null ? null : JSON.stringify(input);
  // Callers pass a new literal each render, so the serialized key decides when the input changed.
  const stable = useMemo(
    () => (key === null ? null : (JSON.parse(key) as RpcInput<M>)),
    [key],
  );
  const subscribe = useCallback(
    (listener: () => void) =>
      stable === null ? () => {} : rpc.query.subscribe(method, stable, listener),
    [rpc, method, stable],
  );
  const read = () =>
    stable === null ? (IDLE as QuerySnapshot<RpcOutput<M>>) : rpc.query.read(method, stable);
  const snapshot = useSyncExternalStore(subscribe, read, read);

  const { pollMs } = options;
  useEffect(() => {
    if (stable === null) return;
    void rpc.query.load(method, stable);
    if (!pollMs) return;
    const timer = setInterval(() => {
      if (!document.hidden) void rpc.query.load(method, stable, true);
    }, pollMs);
    return () => clearInterval(timer);
  }, [rpc, method, stable, pollMs]);

  const refetch = useCallback(() => {
    if (stable !== null) void rpc.query.load(method, stable, true);
  }, [rpc, method, stable]);
  return { ...snapshot, refetch };
}

/** Component-local read for share data, which must not enter the cache. */
export function useUncachedRpc<M extends "share.servers" | "share.keys">(
  rpc: RhRpcClient,
  method: M,
): RpcQuery<RpcOutput<M>> {
  const [snapshot, setSnapshot] = useState<QuerySnapshot<RpcOutput<M>>>(PENDING);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let current = true;
    setSnapshot((previous) => ({ ...previous, loading: true }));
    rpc.call(method, {} as RpcInput<M>).then(
      (data) => current && setSnapshot({ data, error: null, loading: false }),
      (error) =>
        current &&
        setSnapshot((previous) => ({
          data: previous.data,
          error: parseRhRpcError(error),
          loading: false,
        })),
    );
    return () => {
      current = false;
    };
  }, [rpc, method, revision]);
  const refetch = useCallback(() => setRevision((value) => value + 1), []);
  return { ...snapshot, refetch };
}

export interface ActionRunner {
  /** Label of the running action, or null. */
  readonly busy: string | null;
  readonly error: string | null;
  readonly run: (label: string, action: () => Promise<void>) => Promise<void>;
}

/** Runs one button action at a time and keeps its failure message. */
export function useActionRunner(): ActionRunner {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);
  const run = useCallback(async (label: string, action: () => Promise<void>) => {
    if (running.current) return;
    running.current = true;
    setBusy(label);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(parseRhRpcError(cause).message);
    } finally {
      running.current = false;
      setBusy(null);
    }
  }, []);
  return { busy, error, run };
}

export interface StepUpRequest extends PrepareActionInput {
  readonly title: string;
  readonly details?: readonly string[];
  readonly confirmLabel?: string;
  readonly danger?: boolean;
}

/**
 * Resolves to a single-use token, or to null when the user declines. `params` must equal the
 * follow-up command's input without `confirmToken`, because the server binds the token to them.
 */
export type RequestStepUp = (request: StepUpRequest) => Promise<string | null>;

interface OpenChallenge {
  readonly request: StepUpRequest;
  readonly prepared: PrepareActionResult;
  readonly answer: (approved: boolean) => void;
}

/** Render `dialog` inside `.rh-root`, next to the content that calls `requestStepUp`. */
export function useStepUpConfirm(rpc: RhRpcClient): {
  readonly requestStepUp: RequestStepUp;
  readonly dialog: ReactNode;
} {
  const [challenge, setChallenge] = useState<OpenChallenge | null>(null);
  const pending = useRef<{ answer: ((approved: boolean) => void) | null } | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      pending.current?.answer?.(false);
    };
  }, []);

  const requestStepUp = useCallback<RequestStepUp>(
    async (request) => {
      if (pending.current) {
        throw new RhRpcError({
          code: "RH_BAD_REQUEST",
          message: "Answer the open confirmation first.",
        });
      }
      const turn: { answer: ((approved: boolean) => void) | null } = { answer: null };
      pending.current = turn;
      try {
        const { action, summary, params } = request;
        const prepared = await rpc.call("t3.prepareAction", { action, summary, params });
        const approved =
          mounted.current &&
          (await new Promise<boolean>((answer) => {
            turn.answer = answer;
            setChallenge({ request, prepared, answer });
          }));
        setChallenge(null);
        const { challengeId } = prepared;
        if (!approved) {
          // Discards the challenge early. It expires by itself if this fails.
          await rpc.call("t3.confirmAction", { challengeId, approved: false }).catch(() => {});
          return null;
        }
        return (await rpc.call("t3.confirmAction", { challengeId, approved: true })).confirmToken;
      } finally {
        pending.current = null;
      }
    },
    [rpc],
  );

  return {
    requestStepUp,
    dialog: challenge
      ? createElement(StepUpDialog, { key: challenge.prepared.challengeId, challenge })
      : null,
  };
}

function StepUpDialog({ challenge }: { readonly challenge: OpenChallenge }) {
  const { request, prepared, answer } = challenge;
  const titleId = useId();
  const summaryId = useId();
  const dialog = useRef<HTMLDivElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement;
    cancel.current?.focus();
    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      answer(false);
    } else if (event.key === "Tab") {
      const buttons = [...(dialog.current?.querySelectorAll("button") ?? [])];
      const edge = event.shiftKey ? buttons[0] : buttons.at(-1);
      if (document.activeElement !== edge) return;
      event.preventDefault();
      (event.shiftKey ? buttons.at(-1) : buttons[0])?.focus();
    }
  };

  return createElement(
    "div",
    { className: "rh-modal-backdrop", onKeyDown },
    createElement(
      "div",
      {
        ref: dialog,
        className: "rh-modal-dialog rh-modal-narrow",
        role: "alertdialog",
        "aria-modal": true,
        "aria-labelledby": titleId,
        "aria-describedby": summaryId,
      },
      createElement("h2", { id: titleId }, request.title),
      createElement("p", { id: summaryId }, prepared.summary),
      request.details?.length
        ? createElement(
            "ul",
            { className: "rh-stack-sm rh-muted" },
            request.details.map((detail) => createElement("li", { key: detail }, detail)),
          )
        : null,
      createElement(
        "div",
        { className: "rh-modal-actions" },
        createElement(
          "button",
          { ref: cancel, type: "button", className: "rh-btn", onClick: () => answer(false) },
          "Cancel",
        ),
        createElement(
          "button",
          {
            type: "button",
            className: request.danger ? "rh-btn rh-btn-danger" : "rh-btn rh-btn-primary",
            onClick: () => answer(true),
          },
          request.confirmLabel ?? "Confirm",
        ),
      ),
    ),
  );
}

/**
 * The share overlays show the challenge in their own confirm step, so `prepareAction` and
 * `confirmAction` pass straight through. A second dialog here would ask the user twice.
 */
export function createShareRpcBridge(
  rpc: RhRpcClient,
  options: { readonly openSession?: (sessionId: string) => void } = {},
): ShareRpcBridge {
  return {
    shareStatus: () => rpc.call("share.status", {}),
    shareSpaces: (input) => rpc.call("share.spaces", input ?? {}),
    shareSpaceDetail: (input) => rpc.call("share.spaceDetail", input),
    shareServers: () => rpc.call("share.servers", {}),
    shareServerAdd: (input) => rpc.call("share.serverAdd", input),
    shareSendPlan: (input) => rpc.call("share.sendPlan", input),
    shareSendScan: (input) => rpc.call("share.sendScan", input),
    shareSendConfirm: (input) => rpc.call("share.sendConfirm", input),
    shareReceiveInspect: (input) => rpc.call("share.receiveInspect", input),
    shareReceiveImport: async (input) => {
      const result = await rpc.call("share.receiveImport", input);
      rpc.invalidate("memory.");
      return result;
    },
    prepareAction: (input) => rpc.call("t3.prepareAction", input),
    confirmAction: (input) => rpc.call("t3.confirmAction", input),
    listSelectableSessions: async (query) => {
      const text = query?.trim();
      const page = await rpc.call("memory.sessions", {
        ...(text ? { query: text } : {}),
        limit: 50,
      });
      return page.sessions;
    },
    ...(options.openSession ? { openSession: options.openSession } : {}),
  };
}

export type MemoryTab = "today" | "search" | "library" | "shared" | "settings";
export type LibrarySection = "sessions" | "topics" | "entities";

/** Where the workspace is. The adapter keeps it in the route, so Back and Forward work. */
export interface MemoryTarget {
  readonly tab?: MemoryTab;
  readonly section?: LibrarySection;
  readonly query?: string;
  /** Selected session, or the session to preselect when `overlay` is "send". */
  readonly sessionId?: string;
  readonly topicId?: string;
  readonly entityId?: string;
  readonly overlay?: "send" | "receive";
  /** Holds a decryption key, so the adapter passes it in memory and never writes it to a URL. */
  readonly shareCodeOrUrl?: string;
}

export interface ComposerInsertResult {
  readonly message: string;
  /** Set when the text went to a thread that is not on screen. */
  readonly threadId?: string;
}

/** What the host application provides to the memory UI. */
export interface MemoryUiHost {
  readonly rpc: RhRpcClient;
  readonly openMemory: (target: MemoryTarget) => void;
  readonly openThread: (threadId: string) => void;
  /** Resolves to false when the host could not open a draft. */
  readonly openDraft: (draft: {
    readonly projectId?: string;
    readonly cwd?: string;
    readonly prompt: string;
  }) => Promise<boolean>;
  readonly insertText: (text: string) => Promise<ComposerInsertResult>;
}

export interface ResumableSession {
  readonly id: string;
  readonly harness: string;
  readonly nativeSessionId?: string | null;
  readonly cwd?: string | null;
  readonly title?: string | null;
}

/** Opens the session's T3 thread, or a draft with its context. Rejects when neither opens. */
export async function resumeSession(
  host: MemoryUiHost,
  session: ResumableSession,
  projectId?: string | null,
): Promise<void> {
  const resolved = await host.rpc.call("t3.resolveSession", {
    rhSessionId: session.id,
    harness: session.harness,
    nativeSessionId: session.nativeSessionId ?? null,
    cwd: session.cwd ?? null,
    title: session.title ?? null,
    projectId: projectId ?? null,
  });
  if (resolved.mode !== "open-draft") {
    if (!resolved.threadId) throw new Error("RivetHub found a thread but returned no thread id.");
    host.openThread(resolved.threadId);
    return;
  }
  const cwd = resolved.cwd ?? session.cwd;
  const opened = await host.openDraft({
    ...(resolved.projectId ? { projectId: resolved.projectId } : {}),
    ...(cwd ? { cwd } : {}),
    prompt: resolved.handoffPrompt ?? `Continue "${session.title ?? session.id}".`,
  });
  if (!opened) {
    throw new Error("T3 could not open a draft. Check that this environment is connected.");
  }
}

export function sessionTitle(session: Pick<SessionSummary, "id" | "title">): string {
  return session.title?.trim() || `Session ${session.id.slice(0, 8)}`;
}

/** Composer text that names its source, so the agent can look up the rest. */
export function formatMemoryExcerpt(source: {
  readonly title: string;
  readonly text?: string | null;
  readonly reference: string;
}): string {
  const quoted = source.text?.trim().replace(/^/gm, "> ");
  const heading = `From RivetHub memory: "${source.title}" (${source.reference})`;
  return quoted ? `${heading}\n${quoted}` : heading;
}

export function formatWhen(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
