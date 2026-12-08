import type { ReactNode } from "react";

import type {
  EntityRef,
  SessionSummary,
  TopicRef,
} from "../rpc/contract.ts";
import type { RhRpcErrorPayload } from "../rpc/errors.ts";
import {
  formatWhen,
  sessionTitle,
  type MemoryTarget,
  type ResumableSession,
} from "./rpcClient.ts";

/** Actions the thread panel gives its lists. Each reports its own result in the notice area. */
export interface MemoryActions {
  readonly open: (target: MemoryTarget) => void;
  readonly resume: (session: ResumableSession) => void;
  readonly insert: (text: string) => void;
  readonly share: (sessionId: string) => void;
  /** True while a resume or insert runs. */
  readonly busy: boolean;
}

export function QueryState({
  error,
  loading,
  onRetry,
}: {
  readonly error: RhRpcErrorPayload | null;
  readonly loading: boolean;
  readonly onRetry: () => void;
}) {
  if (error) {
    return (
      <div className="rh-error-banner" role="alert">
        <span className="rh-grow">{error.message}</span>
        <button type="button" className="rh-btn" disabled={loading} onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }
  return loading ? (
    <p className="rh-empty" role="status">
      Loading...
    </p>
  ) : null;
}

export function SessionMeta({ session }: { readonly session: SessionSummary }) {
  return (
    <span className="rh-toolbar rh-muted rh-small">
      <span className="rh-badge">{session.harness}</span>
      {session.project ? <span>{session.project}</span> : null}
      <span>{formatWhen(session.updatedAt ?? session.startedAt)}</span>
      {session.messageCount === undefined ? null : <span>{session.messageCount} messages</span>}
      {session.sourceLabel ? <span className="rh-badge-accent">{session.sourceLabel}</span> : null}
    </span>
  );
}

export function SessionRow({
  session,
  selected = false,
  onOpen,
}: {
  readonly session: SessionSummary;
  readonly selected?: boolean;
  readonly onOpen: () => void;
}) {
  return (
    <button
      type="button"
      className={`rh-row rh-row-block${selected ? " rh-row-selected" : ""}`}
      aria-current={selected || undefined}
      onClick={onOpen}
    >
      <span className="rh-row-title">{sessionTitle(session)}</span>
      <SessionMeta session={session} />
    </button>
  );
}

export function TopicEntityLinks({
  topics = [],
  entities = [],
  onOpen,
}: {
  readonly topics?: readonly TopicRef[];
  readonly entities?: readonly EntityRef[];
  readonly onOpen: (target: MemoryTarget) => void;
}) {
  return (
    <div className="rh-toolbar">
      {topics.map((topic) => (
        <button
          key={`topic:${topic.id}`}
          type="button"
          className="rh-btn"
          onClick={() => onOpen({ tab: "library", section: "topics", topicId: topic.id })}
        >
          {topic.name}
        </button>
      ))}
      {entities.map((entity) => (
        <button
          key={`entity:${entity.id}`}
          type="button"
          className="rh-btn"
          title={entity.type}
          onClick={() => onOpen({ tab: "library", section: "entities", entityId: entity.id })}
        >
          {entity.name} <span className="rh-muted">{entity.type}</span>
        </button>
      ))}
    </div>
  );
}

export function Section({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <section className="rh-stack-sm">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
