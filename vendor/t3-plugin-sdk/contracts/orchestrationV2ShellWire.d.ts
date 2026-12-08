import * as Schema from "effect/Schema";
/**
 * Opt-in v1 shell wire compaction: omits documented default/derived fields and interns repeated
 * strings in `ids`. Changing an existing field's rule needs a new opt-in (`compactShell=2` / WS flag).
 */
type JsonObject = {
    [key: string]: unknown;
};
type ShellWireTarget = {
    readonly kind: "snapshot";
    readonly key: string | null;
    readonly emptyArrays: ReadonlyArray<string>;
} | {
    readonly kind: "thread";
    readonly key: string;
} | {
    readonly kind: "project";
    readonly key: string;
};
export declare const THREAD_SHELL_WIRE_POLICY: {
    readonly createdBy: {
        readonly default: "user";
    };
    readonly creationSource: {
        readonly default: "web";
    };
    readonly id: "keep";
    readonly projectId: "keep";
    readonly title: "keep";
    readonly providerInstanceId: "derived";
    readonly modelSelection: "keep";
    readonly runtimeMode: {
        readonly default: "full-access";
    };
    readonly interactionMode: {
        readonly default: "default";
    };
    readonly branch: "null";
    readonly worktreePath: "null";
    readonly linkedPullRequest: "keep";
    readonly pullRequests: "keep";
    readonly branchPullRequest: "keep";
    readonly issues: "keep";
    readonly lineage: "derived";
    readonly forkedFrom: "null";
    readonly activeProviderThreadId: "null";
    readonly historyOrigin: "keep";
    readonly linkOrigin: "keep";
    readonly delegatedFrom: "keep";
    readonly workflowRun: "keep";
    readonly handoff: "keep";
    readonly latestRunId: "null";
    readonly latestRunRequestedAt: "null";
    readonly latestRunStartedAt: "null";
    readonly latestRunCompletedAt: "null";
    readonly latestRunStopRequested: {
        readonly default: false;
    };
    readonly latestRunBackgroundWake: {
        readonly default: false;
    };
    readonly activeRunId: "null";
    readonly activityRunStartedAt: "null";
    readonly activityRunStatus: "null";
    readonly blockedOnThreadWait: {
        readonly default: false;
    };
    readonly status: {
        readonly default: "idle";
    };
    readonly lastError: "null";
    readonly lastErrorClass: "null";
    readonly lastErrorCode: "null";
    readonly usageLimitResetAt: "null";
    readonly pendingRuntimeRequest: "null";
    readonly pendingGuestMessageCount: {
        readonly default: 0;
    };
    readonly latestVisibleMessage: "null";
    readonly latestUserMessageAt: "null";
    readonly latestUserAuthoredMessageAt: "null";
    readonly hasActionableProposedPlan: {
        readonly default: false;
    };
    readonly pendingBackgroundTasks: "empty-array";
    readonly runningSubagentCount: "keep";
    readonly providerInstanceHistory: "empty-array";
    readonly goal: "null";
    readonly itemCount: {
        readonly default: 0;
    };
    readonly visibleItemCount: "derived";
    readonly createdAt: "keep";
    readonly updatedAt: "derived";
    readonly archivedAt: "null";
    readonly settledOverride: "null";
    readonly settledAt: "null";
    readonly unsettledAt: "null";
    readonly snoozedUntil: "null";
    readonly snoozedAt: "null";
    readonly limitRecovery: "null";
    readonly pinnedAt: "null";
    readonly autoSettleDisabledAt: "null";
    readonly pinOrderKey: "null";
    readonly activeOrderKey: "keep";
    readonly activeOrderAt: "keep";
    readonly tags: "keep";
    readonly group: "keep";
    readonly toolOverrides: "keep";
    readonly lastVisitedAt: "null";
    readonly opens: "null";
    readonly titleRegeneration: "null";
    readonly lastTitleRegeneration: "null";
    readonly deletedAt: "null";
};
export declare const PROJECT_SHELL_WIRE_POLICY: {
    readonly id: "keep";
    readonly title: "keep";
    readonly hasCustomTitle: "keep";
    readonly workspaceRoot: "keep";
    readonly repositoryIdentity: "keep";
    readonly defaultModelSelection: "null";
    readonly defaultThreadEnvMode: "keep";
    readonly autoPull: "keep";
    readonly faviconPath: "keep";
    readonly projectIcon: "keep";
    readonly scripts: "empty-array";
    readonly trackedFolders: "keep";
    readonly pinnedAt: "keep";
    readonly archivedAt: "keep";
    readonly createdAt: "keep";
    readonly updatedAt: "derived";
};
/**
 * Adds opt-in compact shell row encoding (omitting default/derived fields) and
 * frequency-gated string interning (`ids`) to shell snapshot and stream schemas.
 */
export declare const withCompactShellWire: <S extends Schema.Top>(schema: S, target: (value: JsonObject) => ShellWireTarget | undefined) => Schema.decodeTo<Schema.toCodecJson<S>, Schema.declare<unknown, unknown>, never, never>;
export {};
