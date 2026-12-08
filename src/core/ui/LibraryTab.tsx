import { useState, type ReactNode } from "react";

import type { SessionSummary } from "../rpc/contract.ts";
import {
  useRpcQuery,
  type LibrarySection,
  type MemoryTarget,
  type RhRpcClient,
} from "./rpcClient.ts";
import { useDebounced } from "./SearchTab.tsx";
import {
  QueryState,
  Section,
  SessionDetailPane,
  SessionRow,
  TopicEntityLinks,
  type MemoryActions,
} from "./SessionDetailPane.tsx";

const SECTIONS: readonly (readonly [LibrarySection, string])[] = [
  ["sessions", "Sessions"],
  ["topics", "Topics"],
  ["entities", "Entities"],
];

function sectionOf(target: MemoryTarget): LibrarySection {
  if (target.section) return target.section;
  if (target.topicId) return "topics";
  return target.entityId ? "entities" : "sessions";
}

interface ListProps {
  readonly rpc: RhRpcClient;
  readonly query: string;
  readonly target: MemoryTarget;
  readonly actions: MemoryActions;
}

export function LibraryTab({
  rpc,
  target,
  actions,
}: {
  readonly rpc: RhRpcClient;
  readonly target: MemoryTarget;
  readonly actions: MemoryActions;
}) {
  const section = sectionOf(target);
  const [filter, setFilter] = useState("");
  const query = useDebounced(filter.trim());
  const { sessionId, topicId, entityId } = target;

  let list: ReactNode;
  let detail: ReactNode = null;
  if (section === "sessions") {
    list = (
      <SessionsPage
        key={query}
        rpc={rpc}
        query={query}
        target={target}
        actions={actions}
        offset={0}
      />
    );
    if (sessionId) {
      detail = (
        <SessionDetailPane key={sessionId} rpc={rpc} sessionId={sessionId} actions={actions} />
      );
    }
  } else if (section === "topics") {
    list = <TopicsList rpc={rpc} query={query} target={target} actions={actions} />;
    if (topicId) detail = <TopicDetail rpc={rpc} topicId={topicId} actions={actions} />;
  } else {
    list = <EntitiesList rpc={rpc} query={query} target={target} actions={actions} />;
    if (entityId) detail = <EntityDetail rpc={rpc} entityId={entityId} actions={actions} />;
  }

  return (
    <div className="rh-split" data-detail={detail !== null}>
      <div className="rh-split-list rh-stack">
        <div className="rh-tabs" role="group" aria-label="Library section">
          {SECTIONS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`rh-tab${section === id ? " rh-tab-active" : ""}`}
              aria-pressed={section === id}
              onClick={() => actions.open({ tab: "library", section: id })}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="rh-input"
          aria-label={`Filter ${section}`}
          placeholder={`Filter ${section}`}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        <div className="rh-list">{list}</div>
      </div>
      <div className="rh-split-detail rh-stack">
        <div className="rh-back">
          <button
            type="button"
            className="rh-btn"
            onClick={() => actions.open({ tab: "library", section })}
          >
            Back to {section}
          </button>
        </div>
        {detail ?? <p className="rh-empty">Select an item to see its details.</p>}
      </div>
    </div>
  );
}

/** Each page renders the next one, so every page reads through the query cache on its own. */
function SessionsPage({ offset, ...props }: ListProps & { readonly offset: number }) {
  const { rpc, query, target, actions } = props;
  const [expanded, setExpanded] = useState(false);
  const page = useRpcQuery(rpc, "memory.sessions", {
    ...(query ? { query } : {}),
    limit: 40,
    offset,
  });
  if (!page.data) {
    return <QueryState error={page.error} loading={page.loading} onRetry={page.refetch} />;
  }
  const { sessions, hasMore } = page.data;
  if (offset === 0 && sessions.length === 0) return <p className="rh-empty">No sessions found.</p>;
  return (
    <>
      {sessions.map((session) => (
        <SessionRow
          key={session.id}
          session={session}
          selected={session.id === target.sessionId}
          onOpen={() =>
            actions.open({ tab: "library", section: "sessions", sessionId: session.id })
          }
        />
      ))}
      {!hasMore || sessions.length === 0 ? null : expanded ? (
        <SessionsPage {...props} offset={offset + sessions.length} />
      ) : (
        <button type="button" className="rh-btn" onClick={() => setExpanded(true)}>
          Load more
        </button>
      )}
    </>
  );
}

function ReferenceRow({
  name,
  detail,
  selected,
  onOpen,
}: {
  readonly name: string;
  readonly detail: string;
  readonly selected: boolean;
  readonly onOpen: () => void;
}) {
  return (
    <button
      type="button"
      className={`rh-row rh-row-block${selected ? " rh-row-selected" : ""}`}
      aria-current={selected || undefined}
      onClick={onOpen}
    >
      <span className="rh-row-title">{name}</span>
      {detail ? <span className="rh-muted rh-small rh-clamp">{detail}</span> : null}
    </button>
  );
}

function TopicsList({ rpc, query, target, actions }: ListProps) {
  const list = useRpcQuery(rpc, "memory.topics", { ...(query ? { query } : {}), limit: 200 });
  if (!list.data) {
    return <QueryState error={list.error} loading={list.loading} onRetry={list.refetch} />;
  }
  if (list.data.topics.length === 0) return <p className="rh-empty">No topics found.</p>;
  return list.data.topics.map((topic) => (
    <ReferenceRow
      key={topic.id}
      name={topic.name}
      detail={
        topic.summary ??
        (topic.sessionCount === undefined ? "" : `${topic.sessionCount} sessions`)
      }
      selected={topic.id === target.topicId}
      onOpen={() => actions.open({ tab: "library", section: "topics", topicId: topic.id })}
    />
  ));
}

function EntitiesList({ rpc, query, target, actions }: ListProps) {
  const list = useRpcQuery(rpc, "memory.entities", { ...(query ? { query } : {}), limit: 200 });
  if (!list.data) {
    return <QueryState error={list.error} loading={list.loading} onRetry={list.refetch} />;
  }
  if (list.data.entities.length === 0) return <p className="rh-empty">No entities found.</p>;
  return list.data.entities.map((entity) => (
    <ReferenceRow
      key={entity.id}
      name={entity.name}
      detail={entity.summary ? `${entity.type}: ${entity.summary}` : entity.type}
      selected={entity.id === target.entityId}
      onOpen={() => actions.open({ tab: "library", section: "entities", entityId: entity.id })}
    />
  ));
}

function LinkedSessions({
  sessions,
  actions,
}: {
  readonly sessions: readonly SessionSummary[];
  readonly actions: MemoryActions;
}) {
  return (
    <Section title="Linked sessions">
      {sessions.length === 0 ? <p className="rh-muted">No linked sessions.</p> : null}
      <div className="rh-list">
        {sessions.map((session) => (
          <SessionRow
            key={session.id}
            session={session}
            onOpen={() =>
              actions.open({ tab: "library", section: "sessions", sessionId: session.id })
            }
          />
        ))}
      </div>
    </Section>
  );
}

function TopicDetail({
  rpc,
  topicId,
  actions,
}: {
  readonly rpc: RhRpcClient;
  readonly topicId: string;
  readonly actions: MemoryActions;
}) {
  const detail = useRpcQuery(rpc, "memory.topicDetail", { topicId });
  if (!detail.data) {
    return <QueryState error={detail.error} loading={detail.loading} onRetry={detail.refetch} />;
  }
  const { topic, description, relatedEntities, relatedSessions } = detail.data;
  return (
    <article className="rh-stack">
      <h2>{topic.name}</h2>
      <p className="rh-prose">{description ?? topic.summary ?? "No description yet."}</p>
      {relatedEntities.length > 0 ? (
        <Section title="Related entities">
          <TopicEntityLinks entities={relatedEntities} onOpen={actions.open} />
        </Section>
      ) : null}
      <LinkedSessions sessions={relatedSessions} actions={actions} />
    </article>
  );
}

function EntityDetail({
  rpc,
  entityId,
  actions,
}: {
  readonly rpc: RhRpcClient;
  readonly entityId: string;
  readonly actions: MemoryActions;
}) {
  const detail = useRpcQuery(rpc, "memory.entityDetail", { entityId });
  if (!detail.data) {
    return <QueryState error={detail.error} loading={detail.loading} onRetry={detail.refetch} />;
  }
  const { entity, description, relatedTopics, relatedSessions } = detail.data;
  return (
    <article className="rh-stack">
      <header className="rh-toolbar">
        <h2>{entity.name}</h2>
        <span className="rh-badge">{entity.type}</span>
      </header>
      <p className="rh-prose">{description ?? entity.summary ?? "No description yet."}</p>
      {relatedTopics.length > 0 ? (
        <Section title="Related topics">
          <TopicEntityLinks topics={relatedTopics} onOpen={actions.open} />
        </Section>
      ) : null}
      <LinkedSessions sessions={relatedSessions} actions={actions} />
    </article>
  );
}
