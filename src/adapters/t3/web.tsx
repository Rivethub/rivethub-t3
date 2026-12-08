import { definePlugin } from "@t3tools/plugin-sdk";
import type {
  PluginActionContext,
  PluginPanelProps,
  PluginRouteProps,
  WebPluginHost,
} from "@t3tools/plugin-sdk/web";
import { useCallback, useEffect, useMemo } from "react";

import { MemoryWorkspace } from "../../core/ui/MemoryWorkspace.tsx";
import {
  createRhRpcClient,
  type LibrarySection,
  type MemoryTab,
  type MemoryTarget,
  type MemoryUiHost,
} from "../../core/ui/rpcClient.ts";
import { RIVETHUB_STYLES } from "../../core/ui/styles.ts";
import { ThreadMemoryPanel } from "../../core/ui/ThreadMemoryPanel.tsx";

type ThreadRef = PluginPanelProps["threadRef"];
type OpenDraftOptions = NonNullable<Parameters<WebPluginHost["threads"]["openDraft"]>[0]>;

const TABS: readonly MemoryTab[] = ["today", "search", "library", "shared", "settings"];
const SECTIONS: readonly LibrarySection[] = ["sessions", "topics", "entities"];

function MemoryIcon({ className }: { readonly className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </svg>
  );
}

/** T3 parses each search value as JSON, so text such as `123` or `true` needs quotes to stay text. */
function searchValue(value: string): string {
  try {
    JSON.parse(value);
    return JSON.stringify(value);
  } catch {
    return value;
  }
}

const SAFE_ROUTE_ID = /^[A-Za-z0-9._:/-]{1,256}$/;
const SHARE_CODE = /^(?:rhb1|rivethub):(?!\/\/)[^\s#]+#\S+$/i;
const SHARE_CREDENTIAL_PATTERN = /(?:rhb1:|rh_share_|rh_key_|rhtok_|#[^\s]+)/i;
const LOCAL_GATEWAYS = new Set(["localhost:5174", "127.0.0.1:5174", "[::1]:5174"]);

function safeRouteId(value: string | undefined): string | undefined {
  if (!value || !SAFE_ROUTE_ID.test(value) || SHARE_CREDENTIAL_PATTERN.test(value)) return undefined;
  return value;
}

function safeSearchQuery(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed || SHARE_CODE.test(trimmed) || SHARE_CREDENTIAL_PATTERN.test(trimmed)) return undefined;
  return trimmed;
}

/** Leaves share codes and credentials out of URLs on purpose so nothing reaches browser history. */
export function memoryPath(basePath: string, target: MemoryTarget, intent?: string): string {
  const [pathname = "", search] = basePath.split("?");
  const params = new URLSearchParams(search);
  const values = {
    tab: target.tab,
    section: target.section,
    q: safeSearchQuery(target.query),
    sessionId: safeRouteId(target.sessionId),
    topicId: safeRouteId(target.topicId),
    entityId: safeRouteId(target.entityId),
    overlay: target.overlay,
    intent: safeRouteId(intent),
  };
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined) params.set(key, searchValue(value));
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function parseMemorySearch(search: Readonly<Record<string, unknown>>): MemoryTarget {
  const text = (key: string) => {
    const value = search[key];
    return typeof value === "string" || typeof value === "number" ? String(value) : undefined;
  };
  const overlay = text("overlay");
  return {
    tab: TABS.find((tab) => tab === text("tab")),
    section: SECTIONS.find((section) => section === text("section")),
    query: safeSearchQuery(text("q")),
    sessionId: safeRouteId(text("sessionId")),
    topicId: safeRouteId(text("topicId")),
    entityId: safeRouteId(text("entityId")),
    overlay: overlay === "send" || overlay === "receive" ? overlay : undefined,
  };
}

function receive(shareCodeOrUrl: string): MemoryTarget {
  return { tab: "shared", overlay: "receive", shareCodeOrUrl };
}

/**
 * Maps a RivetHub link to a workspace target, or null for any other link. Share links count only
 * on HTTPS RivetHub hosts and the user's configured HTTPS share servers.
 */
export function resolveMemoryLink(
  href: string,
  shareHosts: ReadonlySet<string> = new Set(),
): MemoryTarget | null {
  const link = href.trim();
  if (SHARE_CODE.test(link)) return receive(link);
  let url: URL;
  let segments: string[];
  try {
    url = new URL(link);
    const path = url.protocol === "rivethub:" ? `${url.host}${url.pathname}` : url.pathname;
    segments = path.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return null;
  }
  const local =
    url.protocol === "rivethub:" ||
    (url.protocol === "https:" && LOCAL_GATEWAYS.has(url.host));
  const remote =
    !local &&
    url.protocol === "https:" &&
    (/^(?:[a-z0-9-]+\.)*rivethub\.cloud$/.test(url.host) || shareHosts.has(url.host));
  if (!local && !remote) return null;

  const [kind, id] = segments;
  if ((kind === "s" || kind === "share") && id && url.hash) {
    return remote ? receive(link) : receive(`${id}${url.hash}`);
  }
  if (remote) return null;

  const safeId = safeRouteId(id);
  switch (kind) {
    case "session":
    case "sessions":
      return safeId ? { tab: "library", section: "sessions", sessionId: safeId } : null;
    case "topic":
    case "topics":
      return safeId ? { tab: "library", section: "topics", topicId: safeId } : null;
    case "entity":
    case "entities":
      return safeId ? { tab: "library", section: "entities", entityId: safeId } : null;
    case "search":
      return { tab: "search", query: safeSearchQuery(url.searchParams.get("q") ?? undefined) };
    case "share":
      return {
        tab: "shared",
        overlay: "send",
        sessionId: safeRouteId(url.searchParams.get("session") ?? undefined),
      };
    case "receive":
      return { tab: "shared", overlay: "receive" };
    default:
      return null;
  }
}

export function activateRivetHubWeb(host: WebPluginHost): void {
  const shareHosts = new Set<string>();
  const rememberShareHosts = (output: unknown) => {
    const servers = (output as { servers?: unknown } | null | undefined)?.servers;
    if (!Array.isArray(servers)) return;
    shareHosts.clear();
    for (const server of servers) {
      const url = typeof server?.url === "string" ? server.url : "";
      if (URL.canParse(url)) shareHosts.add(new URL(url).host);
    }
  };
  const rpc = createRhRpcClient(async (method, input) => {
    const output = await host.invoke(method, input);
    if (method === "share.servers") rememberShareHosts(output);
    return output;
  });

  // The route carries an intent id. Its share code stays here, and a reload forgets both.
  const intents = new Map<string, MemoryTarget>();
  let intentCount = 0;
  let lastThread: ThreadRef | null = null;

  const pathTo = (target: MemoryTarget) => {
    const basePath = host.routes.path("memory");
    if (!target.overlay) return memoryPath(basePath, target);
    const intent = `i${++intentCount}`;
    // Only the newest intent can be on screen.
    intents.clear();
    intents.set(intent, target);
    return memoryPath(basePath, target, intent);
  };
  const openMemory = (target: MemoryTarget) => host.navigation.open(pathTo(target));

  const openDraft: MemoryUiHost["openDraft"] = async ({ projectId, cwd, prompt }) => {
    const draft = await host.threads.openDraft({
      ...(projectId ? { projectId: projectId as OpenDraftOptions["projectId"] } : {}),
      ...(cwd ? { cwd } : {}),
      prompt,
    });
    return draft !== null;
  };

  const base = {
    rpc,
    openMemory,
    openDraft,
    openThread: (threadId: string) =>
      host.navigation.open(
        `/${encodeURIComponent(host.environmentId)}/${encodeURIComponent(threadId)}`,
      ),
  };

  const workspaceHost: MemoryUiHost = {
    ...base,
    insertText: async (text) => {
      if (lastThread) {
        host.composer.insertText(lastThread, text);
        return {
          message: "Added to the composer of your last thread.",
          threadId: lastThread.threadId,
        };
      }
      if (!(await openDraft({ prompt: text }))) {
        throw new Error("T3 could not open a draft. Check that this environment is connected.");
      }
      return { message: "Opened a new draft with this text." };
    },
  };

  function MemoryRoute({ search }: PluginRouteProps) {
    const key = JSON.stringify(search);
    const intent = search.intent === undefined ? null : String(search.intent);
    const target = useMemo<MemoryTarget>(() => {
      const parsed = parseMemorySearch(JSON.parse(key) as Record<string, unknown>);
      if (intent === null) return parsed;
      // Consume one-shot overlay/secret intents so Back and reloads cannot replay share codes.
      const captured = intents.get(intent);
      if (captured) {
        intents.delete(intent);
        return captured;
      }
      return { ...parsed, overlay: undefined };
    }, [key, intent]);
    const forgetIntent = useCallback(() => {
      if (intent !== null) intents.delete(intent);
      intents.clear();
    }, [intent]);
    useEffect(() => () => forgetIntent(), [forgetIntent]);
    return (
      <MemoryWorkspace host={workspaceHost} target={target} onOverlayClosed={forgetIntent} />
    );
  }

  function MemoryPanel({ threadRef, projectId }: PluginPanelProps) {
    useEffect(() => {
      lastThread = threadRef;
    }, [threadRef]);
    const panelHost = useMemo<MemoryUiHost>(
      () => ({
        ...base,
        insertText: async (text) => {
          host.composer.insertText(threadRef, text);
          return { message: "Added to the composer." };
        },
      }),
      [threadRef],
    );
    return (
      <ThreadMemoryPanel
        key={threadRef.threadId}
        host={panelHost}
        threadId={threadRef.threadId}
        projectId={projectId}
      />
    );
  }

  const openFromAction = (context: PluginActionContext, target: MemoryTarget) => {
    if (context.threadRef) lastThread = context.threadRef;
    return context.navigate(pathTo(target));
  };
  const openPanel = (threadRef: ThreadRef) => {
    lastThread = threadRef;
    host.panels.open(threadRef, "thread-memory");
  };

  host.style(RIVETHUB_STYLES);
  host.routes.register([{ id: "memory", title: "Memory", component: MemoryRoute }]);
  host.navigation.register([
    {
      id: "memory",
      title: "Memory",
      path: host.routes.path("memory"),
      location: "sidebar",
      icon: MemoryIcon,
    },
    {
      id: "memory-settings",
      title: "Memory",
      path: memoryPath(host.routes.path("memory"), { tab: "settings" }),
      location: "settings",
      icon: MemoryIcon,
    },
  ]);
  host.panels.register([
    {
      id: "thread-memory",
      title: "Memory",
      description: "Related sessions, topics and entities for this thread",
      icon: MemoryIcon,
      component: MemoryPanel,
    },
  ]);
  host.actions.register([
    {
      id: "open-memory",
      title: "Open Memory",
      description: "Open the RivetHub memory workspace",
      slashCommand: "memory",
      shortcut: "mod+alt+m",
      run: (context) => openFromAction(context, {}),
    },
    {
      id: "recall-memory",
      title: "Recall from Memory",
      description: "Search past sessions, topics and entities",
      slashCommand: "recall",
      shortcut: "mod+alt+r",
      requiresThread: false,
      run: (context) =>
        context.threadRef
          ? openPanel(context.threadRef)
          : openFromAction(context, { tab: "search" }),
    },
    {
      id: "share-memory",
      title: "Share Memory",
      description: "Send encrypted sessions to a person or Hub space",
      slashCommand: "share",
      run: (context) => openFromAction(context, { tab: "shared", overlay: "send" }),
    },
    {
      id: "receive-memory",
      title: "Receive Shared Memory",
      description: "Import sessions from a share code",
      slashCommand: "receive",
      run: (context) => openFromAction(context, { tab: "shared", overlay: "receive" }),
    },
    {
      id: "toggle-thread-memory",
      title: "Open Thread Memory",
      description: "Open the memory panel beside this thread",
      shortcut: "mod+alt+y",
      requiresThread: true,
      run: ({ threadRef }) => {
        if (threadRef) openPanel(threadRef);
      },
    },
  ]);

  host.onDispose(
    host.links.registerInterceptor(({ href, threadRef }) => {
      const target = resolveMemoryLink(href, shareHosts);
      if (!target) return false;
      if (threadRef) lastThread = threadRef;
      openMemory(target);
      return true;
    }),
  );
  host.onDispose(() => intents.clear());

  // Interceptors answer synchronously, so the user's own share servers must be known beforehand.
  void rpc.call("share.servers", {}).catch(() => {});
}

/** T3's web loader calls an `activate` export or a default function, not `default.activate`. */
export const activate = activateRivetHubWeb;

export default definePlugin({ activate: activateRivetHubWeb });
