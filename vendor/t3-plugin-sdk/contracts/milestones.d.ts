import * as Schema from "effect/Schema";
/**
 * Milestones are the coarse state changes worth telling someone about: a turn ended, an agent
 * waits on a person, a guest asked something, a watched pull request woke its thread.
 * They are derived from the authoritative stores and kept only in memory, so a consumer that
 * needs the full state reads it from those stores.
 */
export declare const MilestoneId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
export type MilestoneId = typeof MilestoneId.Type;
/** Who caused a milestone, as far as the server knows. */
export declare const MilestoneActor: Schema.Struct<{
    readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
    readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type MilestoneActor = typeof MilestoneActor.Type;
/** `approval` covers command, file and permission prompts; `user_input` covers questions. */
export declare const MilestoneInputKind: Schema.Literals<readonly ["user_input", "approval"]>;
export type MilestoneInputKind = typeof MilestoneInputKind.Type;
export declare const MilestoneEvent: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"thread.run_settled">;
    readonly runId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">;
    readonly outcome: Schema.Literals<readonly ["completed", "failed", "interrupted", "cancelled"]>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
    /** The workflow run a workflow milestone is about, or whose agent step the thread is. */
    readonly workflowRunId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"thread.needs_input">;
    readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">;
    readonly kind: Schema.Literals<readonly ["user_input", "approval"]>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
    /** The workflow run a workflow milestone is about, or whose agent step the thread is. */
    readonly workflowRunId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"thread.input_resolved">;
    readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">;
    readonly kind: Schema.Literals<readonly ["user_input", "approval"]>;
    readonly resolution: Schema.Literals<readonly ["resolved", "expired", "cancelled"]>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
    /** The workflow run a workflow milestone is about, or whose agent step the thread is. */
    readonly workflowRunId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"thread.guest_request">;
    readonly shareId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestShareId">;
    readonly guestMessageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestMessageId">;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
    /** The workflow run a workflow milestone is about, or whose agent step the thread is. */
    readonly workflowRunId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"thread.guest_request_resolved">;
    readonly shareId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestShareId">;
    readonly guestMessageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestMessageId">;
    /** `closed` when the link was closed or replaced with the request still waiting. */
    readonly resolution: Schema.Literals<readonly ["sent", "dismissed", "closed"]>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
    /** The workflow run a workflow milestone is about, or whose agent step the thread is. */
    readonly workflowRunId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"pr.watch_wake">;
    readonly pullRequests: Schema.$Array<Schema.Struct<{
        readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly number: Schema.Int;
    }>>;
    readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
    readonly summary: Schema.String;
    /** The watch ended with this wake, as a merge, a close or a read failure ends it. */
    readonly watchEnded: Schema.Boolean;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
    /** The workflow run a workflow milestone is about, or whose agent step the thread is. */
    readonly workflowRunId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"workflow.run_started">;
    readonly workflowRunId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly workflow: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly runTitle: Schema.String;
    readonly parentWorkflowRunId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"workflow.needs_input">;
    /** The step that asks, which answering names. */
    readonly step: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly question: Schema.String;
    readonly workflowRunId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly workflow: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly runTitle: Schema.String;
    readonly parentWorkflowRunId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"workflow.input_resolved">;
    readonly step: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /**
     * `cancelled` when the run ended with the question still open; `withdrawn` when it was ended
     * unanswered from outside while the run went on.
     */
    readonly resolution: Schema.Literals<readonly ["answered", "expired", "withdrawn", "cancelled"]>;
    readonly workflowRunId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly workflow: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly runTitle: Schema.String;
    readonly parentWorkflowRunId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"workflow.run_paused">;
    readonly reason: Schema.String;
    readonly workflowRunId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly workflow: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly runTitle: Schema.String;
    readonly parentWorkflowRunId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"workflow.run_resumed">;
    readonly workflowRunId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly workflow: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly runTitle: Schema.String;
    readonly parentWorkflowRunId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"workflow.run_ended">;
    readonly outcome: Schema.Literals<readonly ["completed", "stopped", "skipped", "cancelled"]>;
    readonly detail: Schema.NullOr<Schema.String>;
    readonly workflowRunId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly workflow: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly runTitle: Schema.String;
    readonly parentWorkflowRunId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Stable for one transition, so publishing it twice is one milestone. */
    readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MilestoneId">;
    readonly occurredAt: Schema.String;
    readonly projectId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly actor: Schema.Struct<{
        readonly type: Schema.Literals<readonly ["user", "agent", "system", "guest"]>;
        readonly id: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly label: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    /** A subagent's thread, or a run another run invoked. Muted unless asked for. */
    readonly isSubagentChild: Schema.Boolean;
}>]>;
export type MilestoneEvent = typeof MilestoneEvent.Type;
export declare const MilestoneEventType: Schema.Literals<readonly ["thread.run_settled", "thread.needs_input", "thread.input_resolved", "thread.guest_request", "thread.guest_request_resolved", "pr.watch_wake", "workflow.run_started", "workflow.needs_input", "workflow.input_resolved", "workflow.run_paused", "workflow.run_resumed", "workflow.run_ended"]>;
export type MilestoneEventType = typeof MilestoneEventType.Type;
export declare const MilestoneFilter: Schema.Struct<{
    readonly types: Schema.optional<Schema.$Array<Schema.Literals<readonly ["thread.run_settled", "thread.needs_input", "thread.input_resolved", "thread.guest_request", "thread.guest_request_resolved", "pr.watch_wake", "workflow.run_started", "workflow.needs_input", "workflow.input_resolved", "workflow.run_paused", "workflow.run_resumed", "workflow.run_ended"]>>>;
    readonly projectIds: Schema.optional<Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>>;
    readonly threadIds: Schema.optional<Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>>;
    /** Workflow names. Given, it matches only workflow milestones. */
    readonly workflows: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** Workflow runs, with the threads that are their agent steps. */
    readonly workflowRunIds: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** Absent reads as false: subagent threads and invoked runs churn and are rarely news. */
    readonly includeSubagentChildren: Schema.optional<Schema.Boolean>;
}>;
export type MilestoneFilter = typeof MilestoneFilter.Type;
/** Whether `event` is one `filter` asks for. Each given list must contain the event's value. */
export declare const milestoneMatches: (event: MilestoneEvent, filter?: MilestoneFilter) => boolean;
