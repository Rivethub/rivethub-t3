import * as Schema from "effect/Schema";
export declare const DEFAULT_TERMINAL_ID = "term-1";
export declare const DEFAULT_MAX_TERMINAL_BUFFER_BYTES: number;
export declare const TERMINAL_SEQUENCE_GROUND = 0;
/** The parser state after `text.slice(start, end)`, for a terminal that entered it in `state`. */
export declare function terminalSequenceStateAfter(state: number, text: string, start?: number, end?: number): number;
/** Where in `text` a terminal that entered it in `state` is first back in ground state. */
export declare function terminalSequenceEnd(state: number, text: string): number;
/** Skip the continuation of an omitted snapshot prefix, retaining any new escape sequence. */
export declare function skipTerminalSnapshotContinuation(state: number, data: string): {
    state: number;
    data: string;
};
/**
 * The final `maxBytes` of UTF-8 a client retains, starting at a code point boundary and
 * outside any control sequence the cut went through.
 */
export declare function retainedTerminalHistory(history: string, maxBytes: number): string;
/** Keep a whole unfinished prefix when possible, or skip its continuation during replay. */
export declare function retainTerminalSnapshotHistory(history: string, maxBytes: number): {
    history: string;
    historySequenceState?: undefined;
} | {
    history: string;
    historySequenceState: number;
};
export declare const TerminalThreadInput: Schema.Struct<{
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalThreadInput = typeof TerminalThreadInput.Type;
declare const TerminalSessionInput: Schema.Struct<{
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalSessionInput = Schema.Codec.Encoded<typeof TerminalSessionInput>;
export declare const TerminalOpenInput: Schema.Struct<{
    readonly cwd: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly worktreePath: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    readonly cols: Schema.optional<Schema.Int>;
    readonly rows: Schema.optional<Schema.Int>;
    readonly env: Schema.optional<Schema.$Record<Schema.String, Schema.String>>;
    readonly providerInstanceId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
    readonly stopOnSettle: Schema.optional<Schema.Boolean>;
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalOpenInput = typeof TerminalOpenInput.Type;
export declare const TerminalObserveInput: Schema.Struct<{
    readonly supportsSnapshotSequenceState: Schema.optional<Schema.Boolean>;
    readonly maxHistoryBytes: Schema.optional<Schema.Int>;
    readonly afterSequence: Schema.optional<Schema.Int>;
    readonly sessionGeneration: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalObserveInput = Schema.Codec.Encoded<typeof TerminalObserveInput>;
export declare const TerminalAttachInput: Schema.Struct<{
    readonly cwd: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly worktreePath: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    readonly cols: Schema.optional<Schema.Int>;
    readonly rows: Schema.optional<Schema.Int>;
    readonly env: Schema.optional<Schema.$Record<Schema.String, Schema.String>>;
    readonly providerInstanceId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
    readonly stopOnSettle: Schema.optional<Schema.Boolean>;
    readonly restartIfNotRunning: Schema.optional<Schema.Boolean>;
    readonly resume: Schema.optional<Schema.Boolean>;
    readonly supportsSnapshotSequenceState: Schema.optional<Schema.Boolean>;
    readonly maxHistoryBytes: Schema.optional<Schema.Int>;
    readonly afterSequence: Schema.optional<Schema.Int>;
    readonly sessionGeneration: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalAttachInput = typeof TerminalAttachInput.Type;
/** Longest `data` one `terminal.write` carries, in UTF-16 code units. */
export declare const TERMINAL_WRITE_MAX_LENGTH = 65536;
export declare const TERMINAL_BRACKETED_PASTE_START = "\u001B[200~";
export declare const TERMINAL_BRACKETED_PASTE_END = "\u001B[201~";
export declare const TerminalWriteInput: Schema.Struct<{
    readonly data: Schema.String;
    readonly bracketedPaste: Schema.optionalKey<Schema.Literals<readonly ["start", "continue", "end", "abort"]>>;
    readonly plainWrite: Schema.optionalKey<Schema.Literals<readonly ["start", "continue", "end", "abort"]>>;
    readonly binary: Schema.optionalKey<Schema.Boolean>;
    readonly reply: Schema.optionalKey<Schema.Boolean>;
    readonly expectedPid: Schema.optionalKey<Schema.Int>;
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalWriteInput = Schema.Codec.Encoded<typeof TerminalWriteInput>;
/** Splits input into writes that fit `TerminalWriteInput`, never between a surrogate pair. */
export declare function chunkTerminalWrite(data: string): ReadonlyArray<string>;
export declare function terminalWritePhase(index: number, count: number): "start" | "end" | "continue" | undefined;
export declare const TerminalResizeInput: Schema.Struct<{
    readonly cols: Schema.Int;
    readonly rows: Schema.Int;
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalResizeInput = Schema.Codec.Encoded<typeof TerminalResizeInput>;
export declare const TerminalClearInput: Schema.Struct<{
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalClearInput = Schema.Codec.Encoded<typeof TerminalClearInput>;
export declare const TerminalCloseInput: Schema.Struct<{
    readonly terminalId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly deleteHistory: Schema.optional<Schema.Boolean>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TerminalCloseInput = typeof TerminalCloseInput.Type;
export declare const TerminalSessionStatus: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
export type TerminalSessionStatus = typeof TerminalSessionStatus.Type;
export declare const TerminalSessionSnapshot: Schema.Struct<{
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly cwd: Schema.String;
    readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly status: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
    readonly pid: Schema.NullOr<Schema.Int>;
    readonly supportsConditionalWrites: Schema.optional<Schema.Boolean>;
    readonly history: Schema.String;
    readonly historySequenceState: Schema.optional<Schema.Int>;
    readonly exitCode: Schema.NullOr<Schema.Int>;
    readonly exitSignal: Schema.NullOr<Schema.Int>;
    readonly label: Schema.String;
    readonly updatedAt: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
    readonly sessionGeneration: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly incremental: Schema.optional<Schema.Boolean>;
    readonly cols: Schema.optional<Schema.Int>;
    readonly rows: Schema.optional<Schema.Int>;
    readonly error: Schema.optional<Schema.String>;
}>;
export type TerminalSessionSnapshot = typeof TerminalSessionSnapshot.Type;
export declare const TerminalSummary: Schema.Struct<{
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly cwd: Schema.String;
    readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly status: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
    readonly pid: Schema.NullOr<Schema.Int>;
    readonly exitCode: Schema.NullOr<Schema.Int>;
    readonly exitSignal: Schema.NullOr<Schema.Int>;
    readonly hasRunningSubprocess: Schema.Boolean;
    readonly label: Schema.String;
    readonly updatedAt: Schema.String;
}>;
export type TerminalSummary = typeof TerminalSummary.Type;
export declare const TerminalMetadataStreamEvent: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"snapshot">;
    readonly terminals: Schema.$Array<Schema.Struct<{
        readonly threadId: Schema.String;
        readonly terminalId: Schema.String;
        readonly cwd: Schema.String;
        readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly status: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
        readonly pid: Schema.NullOr<Schema.Int>;
        readonly exitCode: Schema.NullOr<Schema.Int>;
        readonly exitSignal: Schema.NullOr<Schema.Int>;
        readonly hasRunningSubprocess: Schema.Boolean;
        readonly label: Schema.String;
        readonly updatedAt: Schema.String;
    }>>;
    readonly managerId: Schema.optional<Schema.String>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"upsert">;
    readonly terminal: Schema.Struct<{
        readonly threadId: Schema.String;
        readonly terminalId: Schema.String;
        readonly cwd: Schema.String;
        readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly status: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
        readonly pid: Schema.NullOr<Schema.Int>;
        readonly exitCode: Schema.NullOr<Schema.Int>;
        readonly exitSignal: Schema.NullOr<Schema.Int>;
        readonly hasRunningSubprocess: Schema.Boolean;
        readonly label: Schema.String;
        readonly updatedAt: Schema.String;
    }>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"remove">;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
}>]>;
export type TerminalMetadataStreamEvent = typeof TerminalMetadataStreamEvent.Type;
export declare const TerminalEvent: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"started">;
    readonly snapshot: Schema.Struct<{
        readonly threadId: Schema.String;
        readonly terminalId: Schema.String;
        readonly cwd: Schema.String;
        readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly status: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
        readonly pid: Schema.NullOr<Schema.Int>;
        readonly supportsConditionalWrites: Schema.optional<Schema.Boolean>;
        readonly history: Schema.String;
        readonly historySequenceState: Schema.optional<Schema.Int>;
        readonly exitCode: Schema.NullOr<Schema.Int>;
        readonly exitSignal: Schema.NullOr<Schema.Int>;
        readonly label: Schema.String;
        readonly updatedAt: Schema.String;
        readonly sequence: Schema.optional<Schema.Int>;
        readonly sessionGeneration: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly incremental: Schema.optional<Schema.Boolean>;
        readonly cols: Schema.optional<Schema.Int>;
        readonly rows: Schema.optional<Schema.Int>;
        readonly error: Schema.optional<Schema.String>;
    }>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"output">;
    readonly data: Schema.String;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"exited">;
    readonly exitCode: Schema.NullOr<Schema.Int>;
    readonly exitSignal: Schema.NullOr<Schema.Int>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"closed">;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"error">;
    readonly message: Schema.String;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"cleared">;
    readonly pendingControlSequence: Schema.optionalKey<Schema.String>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"restarted">;
    readonly snapshot: Schema.Struct<{
        readonly threadId: Schema.String;
        readonly terminalId: Schema.String;
        readonly cwd: Schema.String;
        readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly status: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
        readonly pid: Schema.NullOr<Schema.Int>;
        readonly supportsConditionalWrites: Schema.optional<Schema.Boolean>;
        readonly history: Schema.String;
        readonly historySequenceState: Schema.optional<Schema.Int>;
        readonly exitCode: Schema.NullOr<Schema.Int>;
        readonly exitSignal: Schema.NullOr<Schema.Int>;
        readonly label: Schema.String;
        readonly updatedAt: Schema.String;
        readonly sequence: Schema.optional<Schema.Int>;
        readonly sessionGeneration: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly incremental: Schema.optional<Schema.Boolean>;
        readonly cols: Schema.optional<Schema.Int>;
        readonly rows: Schema.optional<Schema.Int>;
        readonly error: Schema.optional<Schema.String>;
    }>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"activity">;
    readonly hasRunningSubprocess: Schema.Boolean;
    readonly label: Schema.String;
    readonly cols: Schema.optional<Schema.Int>;
    readonly rows: Schema.optional<Schema.Int>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>]>;
export type TerminalEvent = typeof TerminalEvent.Type;
export declare const TerminalAttachStreamEvent: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"snapshot">;
    readonly snapshot: Schema.Struct<{
        readonly threadId: Schema.String;
        readonly terminalId: Schema.String;
        readonly cwd: Schema.String;
        readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly status: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
        readonly pid: Schema.NullOr<Schema.Int>;
        readonly supportsConditionalWrites: Schema.optional<Schema.Boolean>;
        readonly history: Schema.String;
        readonly historySequenceState: Schema.optional<Schema.Int>;
        readonly exitCode: Schema.NullOr<Schema.Int>;
        readonly exitSignal: Schema.NullOr<Schema.Int>;
        readonly label: Schema.String;
        readonly updatedAt: Schema.String;
        readonly sequence: Schema.optional<Schema.Int>;
        readonly sessionGeneration: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly incremental: Schema.optional<Schema.Boolean>;
        readonly cols: Schema.optional<Schema.Int>;
        readonly rows: Schema.optional<Schema.Int>;
        readonly error: Schema.optional<Schema.String>;
    }>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"output">;
    readonly data: Schema.String;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"exited">;
    readonly exitCode: Schema.NullOr<Schema.Int>;
    readonly exitSignal: Schema.NullOr<Schema.Int>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"closed">;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"error">;
    readonly message: Schema.String;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"cleared">;
    readonly pendingControlSequence: Schema.optionalKey<Schema.String>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"restarted">;
    readonly snapshot: Schema.Struct<{
        readonly threadId: Schema.String;
        readonly terminalId: Schema.String;
        readonly cwd: Schema.String;
        readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly status: Schema.Literals<readonly ["starting", "running", "exited", "error"]>;
        readonly pid: Schema.NullOr<Schema.Int>;
        readonly supportsConditionalWrites: Schema.optional<Schema.Boolean>;
        readonly history: Schema.String;
        readonly historySequenceState: Schema.optional<Schema.Int>;
        readonly exitCode: Schema.NullOr<Schema.Int>;
        readonly exitSignal: Schema.NullOr<Schema.Int>;
        readonly label: Schema.String;
        readonly updatedAt: Schema.String;
        readonly sequence: Schema.optional<Schema.Int>;
        readonly sessionGeneration: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly incremental: Schema.optional<Schema.Boolean>;
        readonly cols: Schema.optional<Schema.Int>;
        readonly rows: Schema.optional<Schema.Int>;
        readonly error: Schema.optional<Schema.String>;
    }>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"activity">;
    readonly hasRunningSubprocess: Schema.Boolean;
    readonly label: Schema.String;
    readonly cols: Schema.optional<Schema.Int>;
    readonly rows: Schema.optional<Schema.Int>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly sequence: Schema.optional<Schema.Int>;
}>]>;
export type TerminalAttachStreamEvent = typeof TerminalAttachStreamEvent.Type;
declare const TerminalCwdNotFoundError_base: Schema.Class<TerminalCwdNotFoundError, Schema.TaggedStruct<"TerminalCwdNotFoundError", {
    readonly cwd: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalCwdNotFoundError extends TerminalCwdNotFoundError_base {
    get message(): string;
}
declare const TerminalCwdNotDirectoryError_base: Schema.Class<TerminalCwdNotDirectoryError, Schema.TaggedStruct<"TerminalCwdNotDirectoryError", {
    readonly cwd: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalCwdNotDirectoryError extends TerminalCwdNotDirectoryError_base {
    get message(): string;
}
declare const TerminalCwdStatError_base: Schema.Class<TerminalCwdStatError, Schema.TaggedStruct<"TerminalCwdStatError", {
    readonly cwd: Schema.String;
    readonly cause: Schema.Defect;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalCwdStatError extends TerminalCwdStatError_base {
    get message(): string;
}
export declare const TerminalCwdError: Schema.Union<readonly [typeof TerminalCwdNotFoundError, typeof TerminalCwdNotDirectoryError, typeof TerminalCwdStatError]>;
export type TerminalCwdError = typeof TerminalCwdError.Type;
declare const TerminalHistoryError_base: Schema.Class<TerminalHistoryError, Schema.TaggedStruct<"TerminalHistoryError", {
    readonly operation: Schema.Literals<readonly ["read", "truncate", "migrate"]>;
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalHistoryError extends TerminalHistoryError_base {
    get message(): string;
}
declare const TerminalSessionLookupError_base: Schema.Class<TerminalSessionLookupError, Schema.TaggedStruct<"TerminalSessionLookupError", {
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalSessionLookupError extends TerminalSessionLookupError_base {
    get message(): string;
}
declare const TerminalProviderInstanceNotFoundError_base: Schema.Class<TerminalProviderInstanceNotFoundError, Schema.TaggedStruct<"TerminalProviderInstanceNotFoundError", {
    readonly providerInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalProviderInstanceNotFoundError extends TerminalProviderInstanceNotFoundError_base {
    get message(): string;
}
declare const TerminalProviderEnvironmentError_base: Schema.Class<TerminalProviderEnvironmentError, Schema.TaggedStruct<"TerminalProviderEnvironmentError", {
    readonly providerInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
    readonly cause: Schema.Defect;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalProviderEnvironmentError extends TerminalProviderEnvironmentError_base {
    get message(): string;
}
declare const TerminalNotRunningError_base: Schema.Class<TerminalNotRunningError, Schema.TaggedStruct<"TerminalNotRunningError", {
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalNotRunningError extends TerminalNotRunningError_base {
    get message(): string;
}
declare const TerminalWriteError_base: Schema.Class<TerminalWriteError, Schema.TaggedStruct<"TerminalWriteError", {
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly terminalPid: Schema.Number;
    readonly cause: Schema.Defect;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalWriteError extends TerminalWriteError_base {
    get message(): string;
}
declare const TerminalResizeError_base: Schema.Class<TerminalResizeError, Schema.TaggedStruct<"TerminalResizeError", {
    readonly threadId: Schema.String;
    readonly terminalId: Schema.String;
    readonly terminalPid: Schema.Number;
    readonly cols: Schema.Int;
    readonly rows: Schema.Int;
    readonly cause: Schema.Defect;
}>, import("effect/Cause").YieldableError>;
export declare class TerminalResizeError extends TerminalResizeError_base {
    get message(): string;
}
declare const TerminalProcessChangedError_base: Schema.Class<TerminalProcessChangedError, Schema.TaggedStruct<"TerminalProcessChangedError", {}>, import("effect/Cause").YieldableError>;
export declare class TerminalProcessChangedError extends TerminalProcessChangedError_base {
}
export declare const TerminalError: Schema.Union<readonly [Schema.Union<readonly [typeof TerminalCwdNotFoundError, typeof TerminalCwdNotDirectoryError, typeof TerminalCwdStatError]>, typeof TerminalHistoryError, typeof TerminalSessionLookupError, typeof TerminalProviderInstanceNotFoundError, typeof TerminalProviderEnvironmentError, typeof TerminalNotRunningError, typeof TerminalProcessChangedError, typeof TerminalWriteError, typeof TerminalResizeError]>;
export type TerminalError = typeof TerminalError.Type;
export {};
