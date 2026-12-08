import { useState } from "react";

import type { ReviewItem, ReviewResolveInput } from "../rpc/contract.ts";
import { useActionRunner, useRpcQuery, formatWhen, sessionTitle, type RhRpcClient } from "./rpcClient.ts";
import {
  QueryState,
  Section,
  SessionMeta,
  TopicEntityLinks,
  type MemoryActions,
} from "./SessionDetailPane.tsx";

interface TabProps {
  readonly rpc: RhRpcClient;
  readonly actions: MemoryActions;
}

export function TodayReviewTab({ rpc, actions }: TabProps) {
  return (
    <div className="rh-main">
      <div className="rh-page rh-columns">
        <TodayDigest rpc={rpc} actions={actions} />
        <ReviewQueue rpc={rpc} actions={actions} />
      </div>
    </div>
  );
}

function TodayDigest({ rpc, actions }: TabProps) {
  const today = useRpcQuery(rpc, "memory.today", {});
  if (!today.data) {
    return <QueryState error={today.error} loading={today.loading} onRetry={today.refetch} />;
  }
  const { summary, stats, pendingReviewCount, recentSessions, activeTopics, keyEntities } =
    today.data;
  const counts = [
    ["sessions", stats?.totalSessions],
    ["topics", stats?.totalTopics],
    ["entities", stats?.totalEntities],
    ["to review", pendingReviewCount],
  ] as const;
  return (
    <div className="rh-stack">
      <div className="rh-stats">
        {counts.map(([label, value]) =>
          value === undefined ? null : (
            <span key={label} className="rh-stat">
              <strong>{value.toLocaleString()}</strong> {label}
            </span>
          ),
        )}
      </div>
      {summary ? <p className="rh-prose">{summary}</p> : null}
      <Section title="Recent sessions">
        {recentSessions.length === 0 ? (
          <p className="rh-empty">No sessions yet today.</p>
        ) : (
          <ul className="rh-stack-sm">
            {recentSessions.map((session) => (
              <li key={session.id} className="rh-card rh-stack-sm">
                <span className="rh-row-title">{sessionTitle(session)}</span>
                <SessionMeta session={session} />
                {session.summary ? <p className="rh-muted rh-clamp">{session.summary}</p> : null}
                <div className="rh-toolbar">
                  <button
                    type="button"
                    className="rh-btn"
                    disabled={actions.busy}
                    onClick={() => actions.resume(session)}
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    className="rh-btn rh-btn-ghost"
                    onClick={() =>
                      actions.open({ tab: "library", section: "sessions", sessionId: session.id })
                    }
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    className="rh-btn rh-btn-ghost"
                    onClick={() => actions.share(session.id)}
                  >
                    Share
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
      {activeTopics.length > 0 ? (
        <Section title="Active topics">
          <TopicEntityLinks topics={activeTopics} onOpen={actions.open} />
        </Section>
      ) : null}
      {keyEntities.length > 0 ? (
        <Section title="Key entities">
          <TopicEntityLinks entities={keyEntities} onOpen={actions.open} />
        </Section>
      ) : null}
    </div>
  );
}

function ReviewQueue({ rpc, actions }: TabProps) {
  const review = useRpcQuery(rpc, "memory.review", {});
  return (
    <Section title={review.data ? `Review queue (${review.data.pendingCount})` : "Review queue"}>
      {!review.data ? (
        <QueryState error={review.error} loading={review.loading} onRetry={review.refetch} />
      ) : review.data.items.length === 0 ? (
        <p className="rh-empty">Nothing to review.</p>
      ) : (
        <ul className="rh-stack-sm">
          {review.data.items.map((item) => (
            <ReviewCard key={item.id} rpc={rpc} actions={actions} item={item} />
          ))}
        </ul>
      )}
    </Section>
  );
}

function ReviewCard({ rpc, actions, item }: TabProps & { readonly item: ReviewItem }) {
  /** Null while the summary is not being edited. */
  const [draft, setDraft] = useState<string | null>(null);
  const { busy, error, run } = useActionRunner();
  const resolve = (decision: Omit<ReviewResolveInput, "id">) =>
    void run(decision.resolution, async () => {
      await rpc.call("memory.reviewResolve", { id: item.id, ...decision });
      setDraft(null);
      rpc.invalidate("memory.");
    });
  const { sessionId } = item;
  return (
    <li className="rh-card rh-stack-sm">
      <span className="rh-row-title">{item.title}</span>
      <span className="rh-toolbar rh-muted rh-small">
        <span className="rh-badge">{item.kind}</span>
        {typeof item.confidence === "number" ? (
          <span>{Math.round(item.confidence * 100)}% confidence</span>
        ) : null}
        <span>{formatWhen(item.createdAt)}</span>
      </span>
      {draft !== null ? (
        <textarea
          className="rh-textarea"
          aria-label={`Summary for ${item.title}`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      ) : item.summary ? (
        <p className="rh-prose">{item.summary}</p>
      ) : null}
      <div className="rh-toolbar">
        {draft !== null ? (
          <>
            <button
              type="button"
              className="rh-btn rh-btn-primary"
              disabled={busy !== null || !draft.trim()}
              onClick={() => resolve({ resolution: "edit", editedSummary: draft.trim() })}
            >
              Save
            </button>
            <button type="button" className="rh-btn rh-btn-ghost" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="rh-btn rh-btn-primary"
              disabled={busy !== null}
              onClick={() => resolve({ resolution: "approve" })}
            >
              Approve
            </button>
            <button
              type="button"
              className="rh-btn"
              disabled={busy !== null}
              onClick={() => setDraft(item.summary ?? "")}
            >
              Edit
            </button>
            <button
              type="button"
              className="rh-btn rh-btn-ghost"
              disabled={busy !== null}
              onClick={() => resolve({ resolution: "dismiss" })}
            >
              Dismiss
            </button>
            {sessionId ? (
              <button
                type="button"
                className="rh-btn rh-btn-ghost"
                onClick={() => actions.open({ tab: "library", section: "sessions", sessionId })}
              >
                Source
              </button>
            ) : null}
          </>
        )}
      </div>
      {error ? (
        <p className="rh-error-banner" role="alert">
          {error}
        </p>
      ) : null}
    </li>
  );
}
