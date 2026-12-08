import { useState, type FormEvent, type ReactNode } from "react";

import type {
  EntityRef,
  SessionSummary,
  SummaryNode,
  TopicRef,
  TranscriptMessage,
  TranscriptToolCallRef,
} from "../rpc/contract.ts";
import type { RhRpcErrorPayload } from "../rpc/errors.ts";
import {
  formatMemoryExcerpt,
  formatWhen,
  sessionTitle,
  useActionRunner,
  useRpcQuery,
  type MemoryTarget,
  type ResumableSession,
  type RhRpcClient,
} from "./rpcClient.ts";

/** Actions the workspace gives its tabs. Each reports its own result in the notice area. */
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

/** Mount with `key={sessionId}` so page position and drafts reset between sessions. */
export function SessionDetailPane({
  rpc,
  sessionId,
  actions,
}: {
  readonly rpc: RhRpcClient;
  readonly sessionId: string;
  readonly actions: MemoryActions;
}) {
  const detail = useRpcQuery(rpc, "memory.sessionDetail", { sessionId });
  if (!detail.data) {
    return <QueryState error={detail.error} loading={detail.loading} onRetry={detail.refetch} />;
  }
  const { session, summaryTree, tags, linkedTopics, linkedEntities } = detail.data;
  const title = sessionTitle(session);
  const summary = session.summary ?? summaryTree[0]?.summary;
  return (
    <article className="rh-stack">
      <header className="rh-stack-sm">
        <h2>{title}</h2>
        <SessionMeta session={session} />
        {session.cwd ? <p className="rh-mono rh-muted">{session.cwd}</p> : null}
      </header>
      <div className="rh-toolbar">
        <button
          type="button"
          className="rh-btn rh-btn-primary"
          disabled={actions.busy}
          onClick={() => actions.resume(session)}
        >
          Resume in T3
        </button>
        <button
          type="button"
          className="rh-btn"
          disabled={actions.busy}
          onClick={() =>
            actions.insert(
              formatMemoryExcerpt({ title, text: summary, reference: `session ${session.id}` }),
            )
          }
        >
          Insert into composer
        </button>
        <button type="button" className="rh-btn" onClick={() => actions.share(session.id)}>
          Share
        </button>
      </div>
      <SessionExport rpc={rpc} sessionId={sessionId} />
      <SessionTags rpc={rpc} sessionId={sessionId} tags={tags} />
      {linkedTopics.length + linkedEntities.length > 0 ? (
        <Section title="Topics and entities">
          <TopicEntityLinks
            topics={linkedTopics}
            entities={linkedEntities}
            onOpen={actions.open}
          />
        </Section>
      ) : null}
      <Section title="Summary">
        {summaryTree.length > 0 ? (
          <SummaryTree nodes={nestSummaryNodes(summaryTree)} open />
        ) : (
          <p className="rh-prose rh-muted">{summary ?? "This session has no summary yet."}</p>
        )}
      </Section>
      <Section title="Transcript">
        <TranscriptPage rpc={rpc} sessionId={sessionId} offset={0} />
      </Section>
    </article>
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

function SessionTags({
  rpc,
  sessionId,
  tags,
}: {
  readonly rpc: RhRpcClient;
  readonly sessionId: string;
  readonly tags: readonly string[];
}) {
  const [draft, setDraft] = useState("");
  const { busy, error, run } = useActionRunner();
  const mutate = (op: "add" | "remove", tag: string) =>
    run(op, async () => {
      await rpc.call("memory.tagsMutate", {
        op,
        targetType: "session",
        targetId: sessionId,
        tag,
      });
      if (op === "add") setDraft("");
      rpc.invalidate("memory.sessionDetail", "memory.sessions", "memory.tags");
    });
  const add = (event: FormEvent) => {
    event.preventDefault();
    const tag = draft.trim();
    if (tag) void mutate("add", tag);
  };
  return (
    <Section title="Tags">
      <form className="rh-toolbar" onSubmit={add}>
        {tags.map((tag) => (
          <span key={tag} className="rh-badge">
            {tag}
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              disabled={busy !== null}
              onClick={() => void mutate("remove", tag)}
            >
              ×
            </button>
          </span>
        ))}
        <input
          className="rh-input"
          style={{ width: "9rem" }}
          aria-label="New tag"
          placeholder="Add a tag"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" className="rh-btn" disabled={busy !== null || !draft.trim()}>
          Add
        </button>
      </form>
      {error ? (
        <p className="rh-error-banner" role="alert">
          {error}
        </p>
      ) : null}
    </Section>
  );
}

function SessionExport({
  rpc,
  sessionId,
}: {
  readonly rpc: RhRpcClient;
  readonly sessionId: string;
}) {
  const [format, setFormat] = useState<"markdown" | "json">("markdown");
  const [done, setDone] = useState<string | null>(null);
  const { busy, error, run } = useActionRunner();
  const exportTo = (destination: "download" | "copy") => {
    setDone(null);
    void run(destination, async () => {
      const file = await rpc.call("memory.sessionExport", { sessionId, format });
      if (destination === "copy") {
        await navigator.clipboard.writeText(file.content);
        setDone("Copied.");
        return;
      }
      const type = file.format === "json" ? "application/json" : "text/markdown";
      const url = URL.createObjectURL(new Blob([file.content], { type }));
      const link = document.createElement("a");
      link.href = url;
      link.download = file.filename;
      link.click();
      // Revoking in the same task can cancel the download in some browsers.
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setDone(`Downloaded ${file.filename}.`);
    });
  };
  return (
    <div className="rh-toolbar">
      <select
        className="rh-select"
        aria-label="Export format"
        value={format}
        onChange={(event) => setFormat(event.target.value === "json" ? "json" : "markdown")}
      >
        <option value="markdown">Markdown</option>
        <option value="json">JSON</option>
      </select>
      <button
        type="button"
        className="rh-btn"
        disabled={busy !== null}
        onClick={() => exportTo("download")}
      >
        Download
      </button>
      <button
        type="button"
        className="rh-btn"
        disabled={busy !== null}
        onClick={() => exportTo("copy")}
      >
        Copy
      </button>
      <span role="status" className="rh-muted">
        {error ?? done}
      </span>
    </div>
  );
}

export interface SummaryBranch {
  readonly node: SummaryNode;
  readonly children: readonly SummaryBranch[];
}

/** The server sends a depth-first list. A node belongs to the closest earlier node above its depth. */
export function nestSummaryNodes(nodes: readonly SummaryNode[]): readonly SummaryBranch[] {
  interface MutableBranch {
    readonly node: SummaryNode;
    readonly children: MutableBranch[];
  }
  const roots: MutableBranch[] = [];
  const path: MutableBranch[] = [];
  for (const node of nodes) {
    const branch: MutableBranch = { node, children: [] };
    while (path.length > 0 && path.at(-1)!.node.depth >= node.depth) path.pop();
    (path.at(-1)?.children ?? roots).push(branch);
    path.push(branch);
  }
  return roots;
}

function SummaryTree({
  nodes,
  open = false,
}: {
  readonly nodes: readonly SummaryBranch[];
  readonly open?: boolean;
}) {
  return (
    <div className="rh-tree">
      {nodes.map(({ node, children }) => (
        <details key={node.id} open={open}>
          <summary>{node.title}</summary>
          {node.summary ? <p className="rh-prose rh-muted">{node.summary}</p> : null}
          {children.length > 0 ? <SummaryTree nodes={children} /> : null}
        </details>
      ))}
    </div>
  );
}

const TRANSCRIPT_PAGE_SIZE = 50;

/** Each page renders the next one, so every page reads through the query cache on its own. */
function TranscriptPage({
  rpc,
  sessionId,
  offset,
}: {
  readonly rpc: RhRpcClient;
  readonly sessionId: string;
  readonly offset: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const page = useRpcQuery(rpc, "memory.sessionTranscript", {
    sessionId,
    limit: TRANSCRIPT_PAGE_SIZE,
    offset,
  });
  if (!page.data) {
    return <QueryState error={page.error} loading={page.loading} onRetry={page.refetch} />;
  }
  const { messages, total, hasMore } = page.data;
  const nextOffset = offset + messages.length;
  if (offset === 0 && messages.length === 0) {
    return <p className="rh-empty">This session has no messages.</p>;
  }
  return (
    <>
      {messages.map((message) => (
        <Message key={message.id} rpc={rpc} sessionId={sessionId} message={message} />
      ))}
      {!hasMore || messages.length === 0 ? null : expanded ? (
        <TranscriptPage rpc={rpc} sessionId={sessionId} offset={nextOffset} />
      ) : (
        <button type="button" className="rh-btn" onClick={() => setExpanded(true)}>
          Load more ({nextOffset} of {total})
        </button>
      )}
    </>
  );
}

function Message({
  rpc,
  sessionId,
  message,
}: {
  readonly rpc: RhRpcClient;
  readonly sessionId: string;
  readonly message: TranscriptMessage;
}) {
  const tone =
    message.role === "user"
      ? " rh-msg-user"
      : message.role === "assistant"
        ? " rh-msg-assistant"
        : "";
  return (
    <div className={`rh-msg${tone}`}>
      <p className="rh-muted rh-small">
        {message.role} {formatWhen(message.createdAt)}
      </p>
      {message.text ? <p className="rh-prose">{message.text}</p> : null}
      {message.toolCalls?.map((call) => (
        <ToolCall
          key={call.id}
          rpc={rpc}
          sessionId={sessionId}
          messageId={message.id}
          call={call}
        />
      ))}
    </div>
  );
}

function ToolCall({
  rpc,
  sessionId,
  messageId,
  call,
}: {
  readonly rpc: RhRpcClient;
  readonly sessionId: string;
  readonly messageId: string;
  readonly call: TranscriptToolCallRef;
}) {
  const [open, setOpen] = useState(false);
  const output = useRpcQuery(
    rpc,
    "memory.toolOutput",
    open ? { sessionId, toolCallId: call.id, messageId } : null,
  );
  return (
    <div className="rh-tool-box rh-stack-sm">
      <div className="rh-toolbar rh-spread">
        <span className="rh-mono">
          {call.name}
          {call.status ? <span className="rh-muted"> {call.status}</span> : null}
        </span>
        {call.hasOutput ? (
          <button
            type="button"
            className="rh-btn rh-btn-ghost"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Hide tool output" : "Show tool output"}
          </button>
        ) : null}
      </div>
      {call.preview ? <p className="rh-mono rh-muted rh-clamp">{call.preview}</p> : null}
      {!open ? null : output.data ? (
        <>
          <pre className="rh-code-box">{output.data.output}</pre>
          {output.data.truncated ? <p className="rh-muted">Output is truncated.</p> : null}
        </>
      ) : (
        <QueryState error={output.error} loading={output.loading} onRetry={output.refetch} />
      )}
    </div>
  );
}
