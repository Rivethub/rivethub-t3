import { useEffect, useState } from "react";

import type { SearchHit, SearchInput } from "../rpc/contract.ts";
import {
  formatMemoryExcerpt,
  formatWhen,
  useRpcQuery,
  type MemoryTarget,
  type ResumableSession,
  type RhRpcClient,
} from "./rpcClient.ts";
import { QueryState, type MemoryActions } from "./SessionDetailPane.tsx";

export type SearchKind = NonNullable<SearchInput["kind"]>;

export interface SearchFilters {
  readonly query: string;
  readonly kind: SearchKind;
  readonly harness: string;
  readonly project: string;
}

export const EMPTY_SEARCH: SearchFilters = { query: "", kind: "all", harness: "", project: "" };

const KINDS: readonly (readonly [SearchKind, string])[] = [
  ["all", "All"],
  ["sessions", "Sessions"],
  ["topics", "Topics"],
  ["entities", "Entities"],
  ["messages", "Messages"],
];

export function useDebounced<T>(value: T, delayMs = 250): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}

/** Hit kinds arrive singular or plural. Null means the hit has nothing to open. */
export function hitTarget(hit: SearchHit): MemoryTarget | null {
  if (/^topic/i.test(hit.kind)) return { tab: "library", section: "topics", topicId: hit.id };
  if (/^entit/i.test(hit.kind)) return { tab: "library", section: "entities", entityId: hit.id };
  const sessionId = hit.sessionId ?? (/^session/i.test(hit.kind) ? hit.id : null);
  return sessionId ? { tab: "library", section: "sessions", sessionId } : null;
}

function resumableHit(hit: SearchHit): ResumableSession | null {
  const id = hitTarget(hit)?.sessionId;
  if (!id || !hit.harness) return null;
  return {
    id,
    harness: hit.harness,
    nativeSessionId: hit.nativeSessionId,
    cwd: hit.cwd,
    title: hit.title,
  };
}

const SHARE_CREDENTIAL_PATTERN = /^(?:rhb1:|rivethub:(?!\/\/)|https:\/\/[^\s#]+\/(?:s|share)\/\S+#\S+)/i;

export function SearchResults({
  rpc,
  filters,
  limit,
  actions,
  onClearQuery,
}: {
  readonly rpc: RhRpcClient;
  readonly filters: SearchFilters;
  readonly limit: number;
  readonly actions: MemoryActions;
  readonly onClearQuery?: () => void;
}) {
  const query = filters.query.trim();
  const isShareCredential = SHARE_CREDENTIAL_PATTERN.test(query);
  const harness = filters.harness.trim();
  const project = filters.project.trim();
  const results = useRpcQuery(
    rpc,
    "memory.search",
    query && !isShareCredential
      ? {
          query,
          kind: filters.kind,
          limit,
          ...(harness ? { harness } : {}),
          ...(project ? { project } : {}),
        }
      : null,
  );
  if (!query) return <p className="rh-empty">Search sessions, topics, entities and messages.</p>;
  if (isShareCredential) {
    return (
      <div className="rh-card rh-stack-sm" role="alert">
        <strong>Share code detected</strong>
        <p className="rh-muted">
          Encrypted share codes contain decryption keys and are never stored in search history or query cache.
        </p>
        <div className="rh-toolbar">
          <button
            type="button"
            className="rh-btn rh-btn-primary"
            onClick={() => {
              const code = query;
              onClearQuery?.();
              actions.open({ tab: "shared", overlay: "receive", shareCodeOrUrl: code });
            }}
          >
            Open in Receive Share
          </button>
          {onClearQuery ? (
            <button type="button" className="rh-btn rh-btn-ghost" onClick={onClearQuery}>
              Clear
            </button>
          ) : null}
        </div>
      </div>
    );
  }
  if (!results.data) {
    return <QueryState error={results.error} loading={results.loading} onRetry={results.refetch} />;
  }
  const { hits, total } = results.data;
  if (hits.length === 0) return <p className="rh-empty">No results for "{query}".</p>;
  return (
    <div className="rh-stack-sm">
      <p className="rh-muted rh-small" role="status">
        {total > hits.length ? `Top ${hits.length} of ${total} results` : `${total} results`}
      </p>
      <ol className="rh-stack-sm">
        {hits.map((hit) => (
          <Hit key={`${hit.kind}:${hit.id}`} hit={hit} actions={actions} />
        ))}
      </ol>
    </div>
  );
}

function Hit({ hit, actions }: { readonly hit: SearchHit; readonly actions: MemoryActions }) {
  const target = hitTarget(hit);
  const session = resumableHit(hit);
  const reference = target?.sessionId ? `session ${target.sessionId}` : `${hit.kind} ${hit.id}`;
  return (
    <li className="rh-card rh-stack-sm">
      {target ? (
        <button
          type="button"
          className="rh-link rh-row-title"
          onClick={() => actions.open(target)}
        >
          {hit.title}
        </button>
      ) : (
        <span className="rh-row-title">{hit.title}</span>
      )}
      <span className="rh-toolbar rh-muted rh-small">
        <span className="rh-badge">{hit.kind}</span>
        {hit.harness ? <span>{hit.harness}</span> : null}
        {hit.project ? <span>{hit.project}</span> : null}
        <span>{formatWhen(hit.updatedAt)}</span>
      </span>
      {hit.snippet ? <p className="rh-prose rh-muted">{hit.snippet}</p> : null}
      <div className="rh-toolbar">
        <button
          type="button"
          className="rh-btn"
          disabled={actions.busy}
          onClick={() =>
            actions.insert(formatMemoryExcerpt({ title: hit.title, text: hit.snippet, reference }))
          }
        >
          Insert snippet
        </button>
        {session ? (
          <button
            type="button"
            className="rh-btn rh-btn-ghost"
            disabled={actions.busy}
            onClick={() => actions.resume(session)}
          >
            Resume in T3
          </button>
        ) : null}
      </div>
    </li>
  );
}

/** The workspace owns the filters, so they survive a visit to another tab. */
export function SearchTab({
  rpc,
  filters,
  onFiltersChange,
  actions,
}: {
  readonly rpc: RhRpcClient;
  readonly filters: SearchFilters;
  readonly onFiltersChange: (filters: SearchFilters) => void;
  readonly actions: MemoryActions;
}) {
  const harnesses = useRpcQuery(rpc, "harnesses.list", {});
  const settled = useDebounced(filters);
  const update = (change: Partial<SearchFilters>) => onFiltersChange({ ...filters, ...change });
  return (
    <div className="rh-main">
      <div className="rh-page rh-stack">
        <input
          type="search"
          className="rh-input"
          aria-label="Search memory"
          placeholder="Search memory"
          autoFocus
          value={filters.query}
          onChange={(event) => update({ query: event.target.value })}
        />
        <div className="rh-toolbar">
          <div className="rh-tabs" role="group" aria-label="Result kind">
            {KINDS.map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                className={`rh-tab${filters.kind === kind ? " rh-tab-active" : ""}`}
                aria-pressed={filters.kind === kind}
                onClick={() => update({ kind })}
              >
                {label}
              </button>
            ))}
          </div>
          <select
            className="rh-select"
            aria-label="Harness"
            value={filters.harness}
            onChange={(event) => update({ harness: event.target.value })}
          >
            <option value="">Any harness</option>
            {harnesses.data?.harnesses.map((harness) => (
              <option key={harness.id} value={harness.id}>
                {harness.name}
              </option>
            ))}
          </select>
          <input
            className="rh-input"
            style={{ width: "11rem" }}
            aria-label="Project"
            placeholder="Any project"
            value={filters.project}
            onChange={(event) => update({ project: event.target.value })}
          />
        </div>
        <SearchResults
          rpc={rpc}
          filters={settled}
          limit={30}
          actions={actions}
          onClearQuery={() => update({ query: "" })}
        />
      </div>
    </div>
  );
}
