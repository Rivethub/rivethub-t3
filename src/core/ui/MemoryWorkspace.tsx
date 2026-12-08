import { useCallback, useMemo, useState, type ReactNode } from "react";

import { parseRhRpcError } from "../rpc/errors.ts";
import { LibraryTab } from "./LibraryTab.tsx";
import {
  MemorySettingsSection,
  NodeHealthActions,
  nodeHealth,
  useNodeControls,
} from "./MemorySettingsSection.tsx";
import {
  createShareRpcBridge,
  resumeSession,
  useRpcQuery,
  useStepUpConfirm,
  type MemoryTab,
  type MemoryTarget,
  type MemoryUiHost,
} from "./rpcClient.ts";
import { EMPTY_SEARCH, SearchTab, type SearchFilters } from "./SearchTab.tsx";
import type { MemoryActions } from "./SessionDetailPane.tsx";
import { ReceiveOverlay } from "./share/ReceiveOverlay.tsx";
import { SendOverlay } from "./share/SendOverlay.tsx";
import { SharedTab } from "./share/SharedTab.tsx";
import { TodayReviewTab } from "./TodayReviewTab.tsx";

const TABS: readonly (readonly [MemoryTab, string])[] = [
  ["today", "Today & Review"],
  ["search", "Search"],
  ["library", "Library"],
  ["shared", "Shared"],
  ["settings", "Settings"],
];

interface Notice {
  readonly tone: "info" | "error";
  readonly message: string;
  readonly threadId?: string;
}

/** Runs resume and insert, and renders their result. Shared by the workspace and the thread panel. */
export function useMemoryActions(
  host: MemoryUiHost,
  share: (sessionId: string) => void,
  projectId?: string | null,
): { readonly actions: MemoryActions; readonly notice: ReactNode } {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const run = async (action: () => Promise<Notice | null>) => {
    setBusy(true);
    setNotice(null);
    try {
      setNotice(await action());
    } catch (error) {
      setNotice({ tone: "error", message: parseRhRpcError(error).message });
    } finally {
      setBusy(false);
    }
  };

  const threadId = notice?.threadId;
  return {
    actions: {
      busy,
      share,
      open: (target) => {
        setNotice(null);
        host.openMemory(target);
      },
      resume: (session) =>
        void run(async () => {
          await resumeSession(host, session, projectId);
          return null;
        }),
      insert: (text) => void run(async () => ({ tone: "info", ...(await host.insertText(text)) })),
    },
    notice: notice ? (
      <div
        className={notice.tone === "error" ? "rh-error-banner" : "rh-banner"}
        role={notice.tone === "error" ? "alert" : "status"}
      >
        <span className="rh-grow">{notice.message}</span>
        {threadId ? (
          <button type="button" className="rh-btn" onClick={() => host.openThread(threadId)}>
            Open thread
          </button>
        ) : null}
        <button type="button" className="rh-btn rh-btn-ghost" onClick={() => setNotice(null)}>
          Dismiss
        </button>
      </div>
    ) : null,
  };
}

type Overlay =
  | { readonly kind: "send"; readonly sessionIds: readonly string[] }
  | { readonly kind: "receive"; readonly code: string | null };

function overlayOf(target: MemoryTarget): Overlay | null {
  if (target.overlay === "send") {
    return { kind: "send", sessionIds: target.sessionId ? [target.sessionId] : [] };
  }
  return target.overlay === "receive"
    ? { kind: "receive", code: target.shareCodeOrUrl ?? null }
    : null;
}

export interface MemoryWorkspaceProps {
  readonly host: MemoryUiHost;
  /** Keep the same object until the route changes. A new one reopens its overlay and query. */
  readonly target: MemoryTarget;
  readonly onOverlayClosed?: () => void;
}

export function MemoryWorkspace({ host, target, onOverlayClosed }: MemoryWorkspaceProps) {
  const { rpc, openMemory } = host;
  const tab = target.tab ?? "today";
  const [appliedTarget, setAppliedTarget] = useState(target);
  const [overlay, setOverlay] = useState(() => overlayOf(target));
  const [search, setSearch] = useState<SearchFilters>({
    ...EMPTY_SEARCH,
    query: target.query ?? "",
  });
  if (target !== appliedTarget) {
    setAppliedTarget(target);
    setOverlay(overlayOf(target));
    if (target.query !== undefined) setSearch({ ...EMPTY_SEARCH, query: target.query });
  }

  const share = useCallback(
    (sessionId: string) => setOverlay({ kind: "send", sessionIds: [sessionId] }),
    [],
  );
  const closeOverlay = useCallback(() => {
    setOverlay(null);
    onOverlayClosed?.();
  }, [onOverlayClosed]);
  // The overlays restart their flow when the bridge changes, so it lives as long as the client.
  const bridge = useMemo(
    () =>
      createShareRpcBridge(rpc, {
        openSession: (sessionId) => openMemory({ tab: "library", section: "sessions", sessionId }),
      }),
    [rpc, openMemory],
  );

  const { requestStepUp, dialog } = useStepUpConfirm(rpc);
  const { actions, notice } = useMemoryActions(host, share);
  const status = useRpcQuery(rpc, "node.status", {}, { pollMs: 30_000 });
  const health = nodeHealth(status.data, status.error);
  const controls = useNodeControls({ rpc, requestStepUp });
  const usable = health.kind === "ready" || health.kind === "error";

  let content: ReactNode;
  if (tab === "settings") {
    content = <MemorySettingsSection rpc={rpc} requestStepUp={requestStepUp} />;
  } else if (health.kind === "loading") {
    content = (
      <p className="rh-empty" role="status">
        Checking the RivetHub node...
      </p>
    );
  } else if (!usable) {
    content = <p className="rh-empty">Memory appears here when the node is ready.</p>;
  } else if (tab === "today") {
    content = <TodayReviewTab rpc={rpc} actions={actions} />;
  } else if (tab === "search") {
    content = (
      <SearchTab rpc={rpc} filters={search} onFiltersChange={setSearch} actions={actions} />
    );
  } else if (tab === "library") {
    content = <LibraryTab rpc={rpc} target={target} actions={actions} />;
  } else {
    content = (
      <div className="rh-main">
        <SharedTab rpc={bridge} />
      </div>
    );
  }

  return (
    <div className="rh-root">
      <div className="rh-shell">
        <header className="rh-topbar">
          <h1>Memory</h1>
          <nav className="rh-tabs" aria-label="Memory">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`rh-tab${tab === id ? " rh-tab-active" : ""}`}
                aria-current={tab === id ? "page" : undefined}
                onClick={() => actions.open({ tab: id })}
              >
                {label}
              </button>
            ))}
          </nav>
        </header>
        <div className="rh-notices">
          {"message" in health && tab !== "settings" ? (
            <div className="rh-banner rh-banner-warn" role="status">
              <span className="rh-grow">{health.message}</span>
              <NodeHealthActions health={health} controls={controls} />
            </div>
          ) : null}
          {controls.error ? (
            <p className="rh-error-banner" role="alert">
              {controls.error}
            </p>
          ) : null}
          {notice}
        </div>
        {content}
      </div>
      {usable && overlay?.kind === "send" ? (
        <SendOverlay
          open
          rpc={bridge}
          initialSessionIds={overlay.sessionIds}
          onClose={closeOverlay}
        />
      ) : null}
      {usable && overlay?.kind === "receive" ? (
        <ReceiveOverlay
          open
          rpc={bridge}
          initialCodeOrUrl={overlay.code}
          onClose={closeOverlay}
        />
      ) : null}
      {dialog}
    </div>
  );
}
