import * as Schema from "effect/Schema";
/** The http(s) page a secret card may open, or null for anything else. */
export declare function secretRequestPageUrl(value: string): URL | null;
/** Server stores the value under a one-use SecretRef; the thread learns only status. */
export declare const SecretRequestAnswerInput: Schema.Struct<{
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly turnItemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
    readonly answer: Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"save">;
        readonly secret: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"save">;
        readonly values: Schema.$Record<Schema.String, Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"decline">;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"reference">;
        readonly reference: Schema.Struct<{
            readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
            readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>;
    }>]>;
}>;
export type SecretRequestAnswerInput = typeof SecretRequestAnswerInput.Type;
/** What the agent reads when its card ends without a secret. */
export declare const SECRET_REQUEST_UNSAVED_NOTE: {
    readonly declined: "The user declined. Don't ask for it in chat or another way; say what's blocked and go on without it.";
    readonly cancelled: "The card closed with the run. Ask again with a new clientRequestId only if the secret is still needed.";
    readonly timed_out: "No answer in time. Don't ask in chat; ask again with a new clientRequestId only if it is still needed.";
};
export declare const SecretRequestFailureReason: Schema.Literals<("read_failed" | "load_failed" | "not_found" | "already_answered" | "record_failed" | "fields_mismatch" | "agent_stopped" | "store_failed" | "reference_unreadable" | "invalid_ref" | "ref_unavailable" | "ref_expired" | "consume_failed" | "not_a_file_request")[]>;
export type SecretRequestFailureReason = typeof SecretRequestFailureReason.Type;
declare const SecretRequestError_base: Schema.Class<SecretRequestError, Schema.TaggedStruct<"SecretRequestError", {
    readonly reason: Schema.Literals<("read_failed" | "load_failed" | "not_found" | "already_answered" | "record_failed" | "fields_mismatch" | "agent_stopped" | "store_failed" | "reference_unreadable" | "invalid_ref" | "ref_unavailable" | "ref_expired" | "consume_failed" | "not_a_file_request")[]>;
    /** The secret provider a `reference_unreadable` answer named. */
    readonly provider: Schema.optionalKey<Schema.String>;
    readonly cause: Schema.optionalKey<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class SecretRequestError extends SecretRequestError_base {
    get message(): string;
}
export {};
