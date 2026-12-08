import * as Schema from "effect/Schema";
/** Ends a checkpoint diff the server cut off at its output size limit. */
export declare const CHECKPOINT_DIFF_TRUNCATED_MARKER = "\n\n[truncated]";
export declare const TurnCountRange: Schema.Struct<{
    readonly fromTurnCount: Schema.Int;
    readonly toTurnCount: Schema.Int;
}>;
/** One tracked repository's patch in a thread that reaches several. */
export declare const ThreadTurnRepositoryDiff: Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** The project's tracked path; matches the checkpoint scope's `repositoryPath`. */
    readonly repositoryPath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** The repository folder from the thread's cwd, `/`-separated; may start with `../`. */
    readonly relativePath: Schema.String;
    /** Paths are relative to the repository, as Git prints them. */
    readonly diff: Schema.String;
}>;
export type ThreadTurnRepositoryDiff = typeof ThreadTurnRepositoryDiff.Type;
export declare const ThreadTurnDiff: Schema.Struct<{
    readonly fromTurnCount: Schema.Int;
    readonly toTurnCount: Schema.Int;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly diff: Schema.String;
    readonly repositories: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** The project's tracked path; matches the checkpoint scope's `repositoryPath`. */
        readonly repositoryPath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** The repository folder from the thread's cwd, `/`-separated; may start with `../`. */
        readonly relativePath: Schema.String;
        /** Paths are relative to the repository, as Git prints them. */
        readonly diff: Schema.String;
    }>>>;
}>;
export declare const OrchestrationGetTurnDiffInput: Schema.Struct<{
    readonly fromTurnCount: Schema.Int;
    readonly toTurnCount: Schema.Int;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly ignoreWhitespace: Schema.optionalKey<Schema.Boolean>;
}>;
export type OrchestrationGetTurnDiffInput = typeof OrchestrationGetTurnDiffInput.Type;
export declare const OrchestrationGetTurnDiffResult: Schema.Struct<{
    readonly fromTurnCount: Schema.Int;
    readonly toTurnCount: Schema.Int;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly diff: Schema.String;
    readonly repositories: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** The project's tracked path; matches the checkpoint scope's `repositoryPath`. */
        readonly repositoryPath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** The repository folder from the thread's cwd, `/`-separated; may start with `../`. */
        readonly relativePath: Schema.String;
        /** Paths are relative to the repository, as Git prints them. */
        readonly diff: Schema.String;
    }>>>;
}>;
export type OrchestrationGetTurnDiffResult = typeof OrchestrationGetTurnDiffResult.Type;
export declare const OrchestrationGetFullThreadDiffInput: Schema.Struct<{
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly toTurnCount: Schema.Int;
    readonly ignoreWhitespace: Schema.optionalKey<Schema.Boolean>;
}>;
export type OrchestrationGetFullThreadDiffInput = typeof OrchestrationGetFullThreadDiffInput.Type;
export declare const OrchestrationGetFullThreadDiffResult: Schema.Struct<{
    readonly fromTurnCount: Schema.Int;
    readonly toTurnCount: Schema.Int;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly diff: Schema.String;
    readonly repositories: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** The project's tracked path; matches the checkpoint scope's `repositoryPath`. */
        readonly repositoryPath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** The repository folder from the thread's cwd, `/`-separated; may start with `../`. */
        readonly relativePath: Schema.String;
        /** Paths are relative to the repository, as Git prints them. */
        readonly diff: Schema.String;
    }>>>;
}>;
export type OrchestrationGetFullThreadDiffResult = typeof OrchestrationGetFullThreadDiffResult.Type;
declare const OrchestrationGetTurnDiffError_base: Schema.Class<OrchestrationGetTurnDiffError, Schema.TaggedStruct<"OrchestrationGetTurnDiffError", {
    readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class OrchestrationGetTurnDiffError extends OrchestrationGetTurnDiffError_base {
}
declare const OrchestrationGetFullThreadDiffError_base: Schema.Class<OrchestrationGetFullThreadDiffError, Schema.TaggedStruct<"OrchestrationGetFullThreadDiffError", {
    readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class OrchestrationGetFullThreadDiffError extends OrchestrationGetFullThreadDiffError_base {
}
export {};
