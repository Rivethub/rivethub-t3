import * as Schema from "effect/Schema";
export declare const AgentFeedbackKind: Schema.Literals<readonly ["bug", "confusing", "missing_capability", "wrong_docs", "other"]>;
/** Built by the server from the thread's stored items; the agent never writes it. */
export declare const AgentFeedbackTrace: Schema.Struct<{
    readonly turns: Schema.Int;
    readonly textTurns: Schema.Int;
    /** A cap dropped an entry or cut or dropped a message text. */
    readonly truncated: Schema.Boolean;
    readonly entries: Schema.$Array<Schema.Struct<{
        readonly turn: Schema.Int;
        readonly type: Schema.Literals<readonly ["user", "assistant", "tool"]>;
        readonly tool: Schema.optionalKey<Schema.String>;
        readonly outcome: Schema.optionalKey<Schema.Literals<readonly ["ok", "error", "unfinished"]>>;
        readonly durationMs: Schema.optionalKey<Schema.Int>;
        /** A message's length in characters. */
        readonly length: Schema.optionalKey<Schema.Int>;
        readonly text: Schema.optionalKey<Schema.String>;
    }>>;
}>;
export type AgentFeedbackTrace = typeof AgentFeedbackTrace.Type;
/** Exactly what a requested report sends once the user approves it, already scrubbed. */
export declare const AgentFeedbackPreview: Schema.Struct<{
    readonly kind: Schema.Literals<readonly ["bug", "confusing", "missing_capability", "wrong_docs", "other"]>;
    readonly subject: Schema.String;
    readonly expected: Schema.String;
    readonly actual: Schema.String;
    readonly workaround: Schema.String;
    readonly trace: Schema.NullOr<Schema.Struct<{
        readonly turns: Schema.Int;
        readonly textTurns: Schema.Int;
        /** A cap dropped an entry or cut or dropped a message text. */
        readonly truncated: Schema.Boolean;
        readonly entries: Schema.$Array<Schema.Struct<{
            readonly turn: Schema.Int;
            readonly type: Schema.Literals<readonly ["user", "assistant", "tool"]>;
            readonly tool: Schema.optionalKey<Schema.String>;
            readonly outcome: Schema.optionalKey<Schema.Literals<readonly ["ok", "error", "unfinished"]>>;
            readonly durationMs: Schema.optionalKey<Schema.Int>;
            /** A message's length in characters. */
            readonly length: Schema.optionalKey<Schema.Int>;
            readonly text: Schema.optionalKey<Schema.String>;
        }>>;
    }>>;
}>;
export type AgentFeedbackPreview = typeof AgentFeedbackPreview.Type;
export declare const AgentFeedbackRequestStatus: Schema.Literals<readonly ["pending", "sent", "declined", "cancelled"]>;
export type AgentFeedbackRequestStatus = typeof AgentFeedbackRequestStatus.Type;
export declare const AgentFeedbackAnswerInput: Schema.Struct<{
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly turnItemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
    readonly answer: Schema.Literals<readonly ["send", "decline"]>;
    /** Send the card's conversation trace instead of its outline. */
    readonly includeConversation: Schema.optionalKey<Schema.Boolean>;
}>;
export type AgentFeedbackAnswerInput = typeof AgentFeedbackAnswerInput.Type;
declare const AgentFeedbackRequestError_base: Schema.Class<AgentFeedbackRequestError, Schema.TaggedStruct<"AgentFeedbackRequestError", {
    readonly reason: Schema.Literals<("load_failed" | "not_found" | "already_answered" | "record_failed" | "feedback_off")[]>;
    readonly cause: Schema.optionalKey<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class AgentFeedbackRequestError extends AgentFeedbackRequestError_base {
    get message(): string;
}
export {};
