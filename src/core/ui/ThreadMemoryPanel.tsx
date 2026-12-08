import { useState } from "react";

import type { EntityRef, SessionSummary, TopicRef } from "../rpc/contract.ts";
import { nodeHealth } from "./MemorySettingsSection.tsx";
import { useMemoryActions } from "./MemoryWorkspace.tsx";
import {
  formatMemoryExcerpt,
  sessionTitle,
  useRpcQuery,
  type MemoryUiHost,
  type RhRpcClient,
} from "./rpcClient.ts";
import { EMPTY_SEARCH, SearchResults, useDebounced } from "./SearchTab.tsx";
import {
  QueryState,
  Section,
  SessionMeta,
  TopicEntityLinks,
  type MemoryActions,
} from "./SessionDetailPane.tsx";

export interface ThreadMemoryPanelProps {
  readonly host: MemoryUiHost;
  readonly threadId: string;
  readonly projectId?: string | null;
  /** The thread's workspace directory, when the host knows it. */
  readonly cwd?: string | null;
}

export function ThreadMemoryPanel({ host, threadId, projectId, cwd }: ThreadMemoryPanelProps) {
  const { rpc, openMemory } = host;
  const [query, setQuery] = useState("");
  const settledQuery = useDebounced(query.trim());
  const share = (sessionId: string) => openMemory({ tab: "shared", overlay: "send", sessionId });
  const { actions, notice } = useMemoryActions(host, share, projectId);
  const status = useRpcQuery(rpc, "node.status", {}, { pollMs: 60_000 });
  const health = nodeHealth(status.data, status.error);

  return (
    <div className="rh-root">
      <div className="rh-main rh-stack">
        <div className="rh-toolbar rh-spread">
          <button type="button" className="rh-btn" onClick={() => openMemory({ tab: "today" })}>
            Open full memory
          </button>
        </div>
        {"message" in health ? (
          <div className="rh-banner rh-banner-warn" role="status">
            <span className="rh-grow">{health.message}</span>
            <button
              type="button"
              className="rh-btn"
              onClick={() => openMemory({ tab: "settings" })}
            >
              Fix
            </button>
          </div>
        ) : null}
        {notice}
        {health.kind === "ready" || health.kind === "error" ? (
          <>
            <input
              type="search"
              className="rh-input"
              aria-label="Search memory"
              placeholder="Search memory"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {settledQuery ? (
              <SearchResults
                rpc={rpc}
                filters={{ ...EMPTY_SEARCH, query: settledQuery }}
                limit={10}
                actions={actions}
              />
            ) : (
              <RelatedMemory
                rpc={rpc}
                actions={actions}
                threadId={threadId}
                project={cwd ?? projectId ?? null}
                onShareAny={() => openMemory({ tab: "shared", overlay: "send" })}
              />
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

/** Only an exact id match counts. A guess could preselect someone else's session for sharing. */
export function findThreadSession(
  sessions: readonly SessionSummary[],
  threadId: string,
): SessionSummary | undefined {
  return sessions.find(
    (session) =>
      session.nativeSessionId === threadId ||
      session.importKey === threadId ||
      session.importKey?.endsWith(`:${threadId}`),
  );
}

function RelatedMemory({
  rpc,
  actions,
  threadId,
  project,
  onShareAny,
}: {
  readonly rpc: RhRpcClient;
  readonly actions: MemoryActions;
  readonly threadId: string;
  readonly project: string | null;
  readonly onShareAny: () => void;
}) {
  const related = useRpcQuery(rpc, "memory.sessions", project ? { project, limit: 8 } : null);
  const matched = (related.data?.sessions.length ?? 0) > 0;
  const needsRecent = !project || (related.data !== undefined && !matched);
  const recent = useRpcQuery(rpc, "memory.sessions", needsRecent ? { limit: 8 } : null);
  const shown = needsRecent ? recent : related;
  if (!shown.data) {
    return <QueryState error={shown.error} loading={shown.loading} onRetry={shown.refetch} />;
  }
  const { sessions } = shown.data;
  const current = findThreadSession(sessions, threadId);
  return (
    <>
      <div className="rh-toolbar">
        <button
          type="button"
          className="rh-btn"
          onClick={current ? () => actions.share(current.id) : onShareAny}
        >
          {current ? "Share current session" : "Share a session"}
        </button>
      </div>
      {matched ? <RelatedReferences rpc={rpc} sessions={sessions} actions={actions} /> : null}
      <Section title={matched ? "Sessions in this project" : "Recent sessions, all projects"}>
        {sessions.length === 0 ? <p className="rh-empty">No sessions captured yet.</p> : null}
        <ul className="rh-stack-sm">
          {sessions.map((session) => (
            <RelatedSession key={session.id} session={session} actions={actions} />
          ))}
        </ul>
      </Section>
    </>
  );
}

function RelatedSession({
  session,
  actions,
}: {
  readonly session: SessionSummary;
  readonly actions: MemoryActions;
}) {
  const title = sessionTitle(session);
  return (
    <li className="rh-card rh-stack-sm">
      <button
        type="button"
        className="rh-link rh-row-title"
        onClick={() =>
          actions.open({ tab: "library", section: "sessions", sessionId: session.id })
        }
      >
        {title}
      </button>
      <SessionMeta session={session} />
      {session.summary ? <p className="rh-muted rh-clamp">{session.summary}</p> : null}
      <div className="rh-toolbar">
        <button
          type="button"
          className="rh-btn"
          disabled={actions.busy}
          onClick={() =>
            actions.insert(
              formatMemoryExcerpt({
                title,
                text: session.summary,
                reference: `session ${session.id}`,
              }),
            )
          }
        >
          Insert
        </button>
        <button
          type="button"
          className="rh-btn rh-btn-ghost"
          disabled={actions.busy}
          onClick={() => actions.resume(session)}
        >
          Resume
        </button>
      </div>
    </li>
  );
}

/** Topics and entities have no project filter, so these come from the newest matching sessions. */
function RelatedReferences({
  rpc,
  sessions,
  actions,
}: {
  readonly rpc: RhRpcClient;
  readonly sessions: readonly SessionSummary[];
  readonly actions: MemoryActions;
}) {
  const detailInput = (index: number) => {
    const session = sessions[index];
    return session ? { sessionId: session.id } : null;
  };
  const details = [
    useRpcQuery(rpc, "memory.sessionDetail", detailInput(0)).data,
    useRpcQuery(rpc, "memory.sessionDetail", detailInput(1)).data,
    useRpcQuery(rpc, "memory.sessionDetail", detailInput(2)).data,
  ];
  const topics = new Map<string, TopicRef>();
  const entities = new Map<string, EntityRef>();
  for (const detail of details) {
    for (const topic of detail?.linkedTopics ?? []) topics.set(topic.id, topic);
    for (const entity of detail?.linkedEntities ?? []) entities.set(entity.id, entity);
  }
  if (topics.size + entities.size === 0) return null;
  return (
    <Section title="Related topics and entities">
      <TopicEntityLinks
        topics={[...topics.values()].slice(0, 6)}
        entities={[...entities.values()].slice(0, 6)}
        onOpen={actions.open}
      />
    </Section>
  );
}
