import * as Schema from "effect/Schema";
export declare const ProviderSendTurnInput: Schema.Struct<{
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    /** Internal recovery: permits empty turns only for adapters supporting promptless continuation. */
    readonly continuation: Schema.optional<Schema.Boolean>;
    readonly input: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly attachments: Schema.optional<Schema.$Array<Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"image">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly sizeBytes: Schema.Int;
        readonly source: Schema.optional<Schema.Struct<{
            readonly kind: Schema.Literal<"snap-shot">;
            readonly capturedAt: Schema.String;
            readonly appName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly windowTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly accessibleText: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly accessibility: Schema.optional<Schema.Union<readonly [Schema.Struct<{
                readonly format: Schema.Literal<"flat-text">;
                readonly text: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly truncated: Schema.Boolean;
            }>, Schema.Struct<{
                readonly format: Schema.Literal<"element-tree">;
                readonly coordinateSpace: Schema.Literal<"captured-image">;
                readonly imageSize: Schema.Struct<{
                    readonly width: Schema.Int;
                    readonly height: Schema.Int;
                }>;
                readonly truncated: Schema.Boolean;
                readonly root: Schema.Codec<import("./chatAttachment.ts").SnapShotAccessibilityNode, import("./chatAttachment.ts").SnapShotAccessibilityNode, never, never>;
            }>]>>;
            readonly appIdentifier: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly appIconDataUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"file">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly sizeBytes: Schema.Int;
        readonly source: Schema.optional<Schema.TaggedStruct<"pasted-text", {}>>;
    }>, Schema.Struct<{
        readonly type: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly sizeBytes: Schema.Int;
    }>]>>>;
    readonly modelSelection: Schema.optional<Schema.decodeTo<Schema.Struct<{
        readonly instanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly options: Schema.optionalKey<Schema.Union<readonly [Schema.$Array<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
        }>>, Schema.decodeTo<Schema.$Array<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
        }>>, Schema.$Record<Schema.String, Schema.Unknown>, never, never>]>>;
    }>, Schema.Struct<{
        readonly provider: Schema.optional<Schema.Unknown>;
        readonly instanceId: Schema.optional<Schema.Unknown>;
        readonly model: Schema.Unknown;
        readonly options: Schema.optional<Schema.Unknown>;
    }>, never, never>>;
    readonly interactionMode: Schema.optional<Schema.Literals<readonly ["default", "plan"]>>;
}>;
export type ProviderSendTurnInput = typeof ProviderSendTurnInput.Type;
export declare const ProviderUploadFeedbackInput: Schema.Struct<{
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly reason: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type ProviderUploadFeedbackInput = typeof ProviderUploadFeedbackInput.Type;
export declare const ProviderUploadFeedbackResult: Schema.Struct<{
    readonly feedbackId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ProviderUploadFeedbackResult = typeof ProviderUploadFeedbackResult.Type;
/** One of an agent's MCP servers, in the thread whose session asked for a sign-in. */
export declare const ProviderMcpSignInStartInput: Schema.Struct<{
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ProviderMcpSignInStartInput = typeof ProviderMcpSignInStartInput.Type;
export declare const ProviderMcpSignInStartResult: Schema.Struct<{
    /** The page to approve the sign-in on; null when the server needs none any more. */
    readonly authorizationUrl: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** The environment's time when it found the server already signed in. */
    readonly signedInAt: Schema.NullOr<Schema.String>;
}>;
export type ProviderMcpSignInStartResult = typeof ProviderMcpSignInStartResult.Type;
export declare const ProviderMcpSignInCompleteInput: Schema.Struct<{
    /** The address the browser was sent to after approving, usually a localhost page. */
    readonly callbackUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ProviderMcpSignInCompleteInput = typeof ProviderMcpSignInCompleteInput.Type;
export declare const ProviderMcpSignInCompleteResult: Schema.Struct<{
    /** The environment's time, so a later notice that needs a sign-in again offers one. */
    readonly signedInAt: Schema.String;
}>;
export type ProviderMcpSignInCompleteResult = typeof ProviderMcpSignInCompleteResult.Type;
declare const ProviderMcpSignInError_base: Schema.Class<ProviderMcpSignInError, Schema.TaggedStruct<"ProviderMcpSignInError", {
    readonly server: Schema.String;
    readonly detail: Schema.String;
}>, import("effect/Cause").YieldableError>;
/** Safe to show: never carries the callback URL, codes or tokens. */
export declare class ProviderMcpSignInError extends ProviderMcpSignInError_base {
    get message(): string;
}
declare const ProviderUploadFeedbackError_base: Schema.Class<ProviderUploadFeedbackError, Schema.TaggedStruct<"ProviderUploadFeedbackError", {
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderUploadFeedbackError extends ProviderUploadFeedbackError_base {
    get message(): string;
}
export {};
