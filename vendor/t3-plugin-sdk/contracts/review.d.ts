import * as Schema from "effect/Schema";
import { GitCommandError } from "./git.ts";
export declare const ReviewDiffChangeType: Schema.Literals<readonly ["change", "rename-pure", "rename-changed", "new", "deleted"]>;
export type ReviewDiffChangeType = typeof ReviewDiffChangeType.Type;
export declare const ReviewDiffPreviewInput: Schema.Struct<{
    readonly cwd: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    readonly baseRef: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly mergeBase: Schema.optionalKey<Schema.String>;
    readonly commitSha: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly ignoreWhitespace: Schema.optionalKey<Schema.Boolean>;
    readonly sourceKind: Schema.optionalKey<Schema.Literals<readonly ["working-tree", "branch-range"]>>;
    readonly trackedOnly: Schema.optionalKey<Schema.Boolean>;
    /** From a trackedOnly result, so the complete read adds only the untracked files. */
    readonly completionToken: Schema.optionalKey<Schema.String>;
    /** Opt into delta completion responses instead of resending tracked files. */
    readonly completionDelta: Schema.optionalKey<Schema.Boolean>;
    /** Attach per-file content fingerprints so patch caches survive unchanged refreshes. */
    readonly includeFileFingerprints: Schema.optionalKey<Schema.Boolean>;
    readonly metadataOnly: Schema.optionalKey<Schema.Boolean>;
    readonly file: Schema.optionalKey<Schema.Struct<{
        readonly path: Schema.NonEmptyString;
        readonly previousPath: Schema.NullOr<Schema.NonEmptyString>;
        readonly sourceKind: Schema.Literals<readonly ["working-tree", "branch-range", "commit"]>;
        readonly changeType: Schema.optionalKey<Schema.Literals<readonly ["change", "rename-pure", "rename-changed", "new", "deleted"]>>;
    }>>;
}>;
export type ReviewDiffPreviewInput = typeof ReviewDiffPreviewInput.Type;
export declare const ReviewBranchCommitsInput: Schema.Struct<{
    readonly cwd: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    readonly baseRef: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type ReviewBranchCommitsInput = typeof ReviewBranchCommitsInput.Type;
export declare const ReviewBranchCommitsResult: Schema.Struct<{
    readonly commits: Schema.$Array<Schema.Struct<{
        readonly sha: Schema.String;
        readonly subject: Schema.String;
        readonly committedAt: Schema.String;
    }>>;
    readonly truncated: Schema.Boolean;
}>;
export type ReviewBranchCommitsResult = typeof ReviewBranchCommitsResult.Type;
export declare const ReviewDiffPreviewSourceKind: Schema.Literals<readonly ["working-tree", "branch-range", "commit"]>;
export type ReviewDiffPreviewSourceKind = typeof ReviewDiffPreviewSourceKind.Type;
export declare const ReviewDiffFileStat: Schema.Struct<{
    readonly path: Schema.String;
    readonly previousPath: Schema.NullOr<Schema.String>;
    readonly changeType: Schema.optionalKey<Schema.Literals<readonly ["change", "rename-pure", "rename-changed", "new", "deleted"]>>;
    readonly additions: Schema.Number;
    readonly deletions: Schema.Number;
    readonly fingerprint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type ReviewDiffFileStat = typeof ReviewDiffFileStat.Type;
export declare const ReviewDiffPreviewSource: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly kind: Schema.Literals<readonly ["working-tree", "branch-range", "commit"]>;
    readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly commitSubject: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly baseRef: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly headRef: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly mergeBase: Schema.optionalKey<Schema.String>;
    readonly diff: Schema.String;
    readonly diffHash: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly truncated: Schema.Boolean;
    readonly patchesDeferred: Schema.optionalKey<Schema.Boolean>;
    readonly files: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly path: Schema.String;
        readonly previousPath: Schema.NullOr<Schema.String>;
        readonly changeType: Schema.optionalKey<Schema.Literals<readonly ["change", "rename-pure", "rename-changed", "new", "deleted"]>>;
        readonly additions: Schema.Number;
        readonly deletions: Schema.Number;
        readonly fingerprint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>>;
}>;
export type ReviewDiffPreviewSource = typeof ReviewDiffPreviewSource.Type;
export declare const ReviewDiffFileContentsInput: Schema.Struct<{
    readonly cwd: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    readonly sourceKind: Schema.Literals<readonly ["working-tree", "branch-range", "commit"]>;
    readonly changeType: Schema.Literals<readonly ["change", "rename-pure", "rename-changed", "new", "deleted"]>;
    readonly baseRef: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly headRef: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly oldPath: Schema.NonEmptyString;
    readonly newPath: Schema.NonEmptyString;
}>;
export type ReviewDiffFileContentsInput = typeof ReviewDiffFileContentsInput.Type;
export declare const ReviewDiffFileContentsResult: Schema.Struct<{
    readonly oldContents: Schema.String;
    readonly newContents: Schema.String;
}>;
export type ReviewDiffFileContentsResult = typeof ReviewDiffFileContentsResult.Type;
export declare const ReviewDiffPreviewResult: Schema.Struct<{
    readonly cwd: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    readonly generatedAt: Schema.DateTimeUtc;
    readonly sources: Schema.$Array<Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly kind: Schema.Literals<readonly ["working-tree", "branch-range", "commit"]>;
        readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly commitSubject: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly baseRef: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly headRef: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly mergeBase: Schema.optionalKey<Schema.String>;
        readonly diff: Schema.String;
        readonly diffHash: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly truncated: Schema.Boolean;
        readonly patchesDeferred: Schema.optionalKey<Schema.Boolean>;
        readonly files: Schema.optionalKey<Schema.$Array<Schema.Struct<{
            readonly path: Schema.String;
            readonly previousPath: Schema.NullOr<Schema.String>;
            readonly changeType: Schema.optionalKey<Schema.Literals<readonly ["change", "rename-pure", "rename-changed", "new", "deleted"]>>;
            readonly additions: Schema.Number;
            readonly deletions: Schema.Number;
            readonly fingerprint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>>;
    }>>;
    readonly incomplete: Schema.optionalKey<Schema.Boolean>;
    readonly completionToken: Schema.optionalKey<Schema.String>;
    readonly completionMode: Schema.optionalKey<Schema.Literals<readonly ["unchanged", "append-files"]>>;
}>;
export type ReviewDiffPreviewResult = typeof ReviewDiffPreviewResult.Type;
export declare const ReviewDiffPreviewError: Schema.Union<readonly [Schema.Union<readonly [typeof import("./vcs.ts").VcsCheckpointStorageError, typeof import("./vcs.ts").VcsProcessSpawnError, typeof import("./vcs.ts").VcsProcessExitError, typeof import("./vcs.ts").VcsProcessTimeoutError, typeof import("./vcs.ts").VcsProcessStdinWriteError, typeof import("./vcs.ts").VcsProcessOutputReadError, typeof import("./vcs.ts").VcsProcessOutputLimitError, typeof import("./vcs.ts").VcsProcessMissingExitCodeError, typeof import("./vcs.ts").VcsRepositoryDetectionError, typeof import("./vcs.ts").VcsUnsupportedOperationError]>, typeof GitCommandError]>;
export type ReviewDiffPreviewError = typeof ReviewDiffPreviewError.Type;
