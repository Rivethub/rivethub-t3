import * as Schema from "effect/Schema";
export declare const ThreadLinkedPullRequest: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly number: Schema.Int;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ThreadLinkedPullRequest = typeof ThreadLinkedPullRequest.Type;
/**
 * stack-dismissed hides an unlinked native stack member or branch pull request, so neither sync
 * nor the branch fallback brings it back.
 */
export declare const ThreadPullRequestLinkSource: Schema.Literals<readonly ["manual", "created", "agent", "stack", "stack-dismissed"]>;
export type ThreadPullRequestLinkSource = typeof ThreadPullRequestLinkSource.Type;
export declare const ThreadPullRequestSnapshot: Schema.Struct<{
    readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
    readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly headBranch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly baseBranch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly isDraft: Schema.Boolean;
    readonly updatedAt: Schema.NullOr<Schema.String>;
    readonly syncedAt: Schema.String;
    readonly closedAt: Schema.optional<Schema.NullOr<Schema.String>>;
    readonly mergedAt: Schema.optional<Schema.NullOr<Schema.String>>;
    readonly author: Schema.optional<Schema.NullOr<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>>;
    readonly additions: Schema.optional<Schema.Int>;
    readonly deletions: Schema.optional<Schema.Int>;
    readonly changedFiles: Schema.optional<Schema.Int>;
    readonly reviewDecision: Schema.optional<Schema.NullOr<Schema.Literals<readonly ["approved", "changes-requested", "review-required"]>>>;
    readonly checksState: Schema.optional<Schema.NullOr<Schema.Literals<readonly ["passing", "failing", "pending"]>>>;
    readonly mergeability: Schema.optional<Schema.Literals<readonly ["mergeable", "conflicting", "unknown"]>>;
    readonly rebaseRequired: Schema.optional<Schema.Boolean>;
}>;
export type ThreadPullRequestSnapshot = typeof ThreadPullRequestSnapshot.Type;
export declare const ThreadPullRequestStackLayer: Schema.Struct<{
    readonly number: Schema.Int;
    readonly headBranch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
}>;
export type ThreadPullRequestStackLayer = typeof ThreadPullRequestStackLayer.Type;
/** Layers run bottom to top. */
export declare const ThreadPullRequestStack: Schema.Struct<{
    readonly kind: Schema.Literal<"native">;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly number: Schema.Int;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly base: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly layers: Schema.$Array<Schema.Struct<{
        readonly number: Schema.Int;
        readonly headBranch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
    }>>;
}>;
export type ThreadPullRequestStack = typeof ThreadPullRequestStack.Type;
export declare const ThreadPullRequestKey: Schema.Struct<{
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly number: Schema.Int;
}>;
export type ThreadPullRequestKey = typeof ThreadPullRequestKey.Type;
export declare const ThreadPullRequestWatch: Schema.Struct<{
    readonly startedAt: Schema.String;
    readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly failedChecks: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly passed: Schema.Boolean;
    readonly passedChecks: Schema.withDecodingDefault<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>, never>;
    /**
     * Marks one wake owed once every check has finished: the checks still pending when the required
     * ones passed early, or the failed ones while a failure keeps the required ones from passing.
     */
    readonly owedChecks: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** Approval holds keyed by workflow run URL, or check name when no run URL is known. */
    readonly awaitingApproval: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** The agent was told checks await approval on this head, so later ones stay quiet. */
    readonly approvalAnnounced: Schema.optional<Schema.Boolean>;
    readonly remarksThrough: Schema.String;
    /** Reported remarks at remarksThrough, so late arrivals at that timestamp still count. */
    readonly remarkIds: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly conflicting: Schema.Boolean;
    readonly rebaseRequired: Schema.optional<Schema.Boolean>;
    /** Last removal seen; null after an empty read, absent before the first read. */
    readonly mergeQueueRemovalId: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** Consecutive comment-only wakes; limited to prevent bot loops. */
    readonly wakes: Schema.Int;
    /**
     * What is already on the pull request is recorded, not reported: conflicts on the first read, and
     * checks on the first read that can be trusted to show them (one with a head and a full check read).
     */
    readonly awaitingBaseline: Schema.optional<Schema.Literals<readonly ["all", "checks"]>>;
    /**
     * When the head was first read without any check, until a check shows up or the agent is told
     * none did. Null once either happened; absent on watches saved before it existed.
     */
    readonly checksAwaitedSince: Schema.optional<Schema.NullOr<Schema.String>>;
    /**
     * Whether the host was still running checks on the head at the last read. Only then does the
     * watch keep its thread waiting; absent on watches not read since it existed.
     */
    readonly checksPending: Schema.optional<Schema.Boolean>;
    /** How long the watch holds its thread. Absent means until every check finished. */
    readonly until: Schema.optional<Schema.Literal<"merged">>;
}>;
export type ThreadPullRequestWatch = typeof ThreadPullRequestWatch.Type;
/** `merged` also ends when the PR closes or the agent unwatches it. */
export declare const PullRequestWatchUntil: Schema.Literals<readonly ["checks", "merged"]>;
export type PullRequestWatchUntil = typeof PullRequestWatchUntil.Type;
export declare const ThreadPullRequestLink: Schema.Struct<{
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** An actual browser or clone URL; older agent display URLs may be synthesized. */
    readonly repositoryWebUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly source: Schema.Literals<readonly ["manual", "created", "agent", "stack", "stack-dismissed"]>;
    readonly linkedAt: Schema.String;
    readonly snapshot: Schema.NullOr<Schema.Struct<{
        readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
        readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly headBranch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly baseBranch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly isDraft: Schema.Boolean;
        readonly updatedAt: Schema.NullOr<Schema.String>;
        readonly syncedAt: Schema.String;
        readonly closedAt: Schema.optional<Schema.NullOr<Schema.String>>;
        readonly mergedAt: Schema.optional<Schema.NullOr<Schema.String>>;
        readonly author: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly isBot: Schema.optional<Schema.Boolean>;
            readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.NullOr<Schema.String>;
            readonly avatarUrl: Schema.NullOr<Schema.String>;
        }>>>;
        readonly additions: Schema.optional<Schema.Int>;
        readonly deletions: Schema.optional<Schema.Int>;
        readonly changedFiles: Schema.optional<Schema.Int>;
        readonly reviewDecision: Schema.optional<Schema.NullOr<Schema.Literals<readonly ["approved", "changes-requested", "review-required"]>>>;
        readonly checksState: Schema.optional<Schema.NullOr<Schema.Literals<readonly ["passing", "failing", "pending"]>>>;
        readonly mergeability: Schema.optional<Schema.Literals<readonly ["mergeable", "conflicting", "unknown"]>>;
        readonly rebaseRequired: Schema.optional<Schema.Boolean>;
    }>>;
    readonly stack: Schema.NullOr<Schema.Struct<{
        readonly kind: Schema.Literal<"native">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly number: Schema.Int;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly base: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly layers: Schema.$Array<Schema.Struct<{
            readonly number: Schema.Int;
            readonly headBranch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
        }>>;
    }>>;
    readonly watch: Schema.optional<Schema.Struct<{
        readonly startedAt: Schema.String;
        readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly failedChecks: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly passed: Schema.Boolean;
        readonly passedChecks: Schema.withDecodingDefault<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>, never>;
        /**
         * Marks one wake owed once every check has finished: the checks still pending when the required
         * ones passed early, or the failed ones while a failure keeps the required ones from passing.
         */
        readonly owedChecks: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** Approval holds keyed by workflow run URL, or check name when no run URL is known. */
        readonly awaitingApproval: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** The agent was told checks await approval on this head, so later ones stay quiet. */
        readonly approvalAnnounced: Schema.optional<Schema.Boolean>;
        readonly remarksThrough: Schema.String;
        /** Reported remarks at remarksThrough, so late arrivals at that timestamp still count. */
        readonly remarkIds: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly conflicting: Schema.Boolean;
        readonly rebaseRequired: Schema.optional<Schema.Boolean>;
        /** Last removal seen; null after an empty read, absent before the first read. */
        readonly mergeQueueRemovalId: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** Consecutive comment-only wakes; limited to prevent bot loops. */
        readonly wakes: Schema.Int;
        /**
         * What is already on the pull request is recorded, not reported: conflicts on the first read, and
         * checks on the first read that can be trusted to show them (one with a head and a full check read).
         */
        readonly awaitingBaseline: Schema.optional<Schema.Literals<readonly ["all", "checks"]>>;
        /**
         * When the head was first read without any check, until a check shows up or the agent is told
         * none did. Null once either happened; absent on watches saved before it existed.
         */
        readonly checksAwaitedSince: Schema.optional<Schema.NullOr<Schema.String>>;
        /**
         * Whether the host was still running checks on the head at the last read. Only then does the
         * watch keep its thread waiting; absent on watches not read since it existed.
         */
        readonly checksPending: Schema.optional<Schema.Boolean>;
        /** How long the watch holds its thread. Absent means until every check finished. */
        readonly until: Schema.optional<Schema.Literal<"merged">>;
    }>>;
    /** Resume from the ended watch to avoid duplicate notifications. */
    readonly endedWatch: Schema.optional<Schema.Struct<{
        readonly startedAt: Schema.String;
        readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly failedChecks: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly passed: Schema.Boolean;
        readonly passedChecks: Schema.withDecodingDefault<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>, never>;
        /**
         * Marks one wake owed once every check has finished: the checks still pending when the required
         * ones passed early, or the failed ones while a failure keeps the required ones from passing.
         */
        readonly owedChecks: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** Approval holds keyed by workflow run URL, or check name when no run URL is known. */
        readonly awaitingApproval: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** The agent was told checks await approval on this head, so later ones stay quiet. */
        readonly approvalAnnounced: Schema.optional<Schema.Boolean>;
        readonly remarksThrough: Schema.String;
        /** Reported remarks at remarksThrough, so late arrivals at that timestamp still count. */
        readonly remarkIds: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly conflicting: Schema.Boolean;
        readonly rebaseRequired: Schema.optional<Schema.Boolean>;
        /** Last removal seen; null after an empty read, absent before the first read. */
        readonly mergeQueueRemovalId: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** Consecutive comment-only wakes; limited to prevent bot loops. */
        readonly wakes: Schema.Int;
        /**
         * What is already on the pull request is recorded, not reported: conflicts on the first read, and
         * checks on the first read that can be trusted to show them (one with a head and a full check read).
         */
        readonly awaitingBaseline: Schema.optional<Schema.Literals<readonly ["all", "checks"]>>;
        /**
         * When the head was first read without any check, until a check shows up or the agent is told
         * none did. Null once either happened; absent on watches saved before it existed.
         */
        readonly checksAwaitedSince: Schema.optional<Schema.NullOr<Schema.String>>;
        /**
         * Whether the host was still running checks on the head at the last read. Only then does the
         * watch keep its thread waiting; absent on watches not read since it existed.
         */
        readonly checksPending: Schema.optional<Schema.Boolean>;
        /** How long the watch holds its thread. Absent means until every check finished. */
        readonly until: Schema.optional<Schema.Literal<"merged">>;
    }>>;
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly number: Schema.Int;
}>;
export type ThreadPullRequestLink = typeof ThreadPullRequestLink.Type;
