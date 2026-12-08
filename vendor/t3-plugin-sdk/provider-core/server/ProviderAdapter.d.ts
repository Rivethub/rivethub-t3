import type { OrchestrationV2HistoricalMessage } from "@t3tools/contracts";
import { type AgentFeedbackMode, CheckpointId, MessageId, ModelSelection, NodeId, OrchestrationV2AppThread, OrchestrationV2ConversationMessage, OrchestrationV2ProviderSession, OrchestrationV2ProviderCapabilities, OrchestrationV2ProviderThread, OrchestrationV2ProviderTurn, OrchestrationV2RuntimeRequest, OrchestrationV2Subagent, ProviderApprovalDecision, ProviderDriverKind, ProviderInstanceId, ProviderMcpSignInError, ProviderUserInputAnswers, ProviderSessionId, ProviderThreadId, ProviderTurnId, RuntimeRequestId, RunAttemptId, RunId, ThreadId } from "@t3tools/contracts";
import * as Context from "effect/Context";
import * as Schema from "effect/Schema";
import type * as Effect from "effect/Effect";
import type * as Scope from "effect/Scope";
import type * as Stream from "effect/Stream";
import type { ProviderSelectionTransitionInput, ProviderSelectionTransitionPlan } from "./selectionTransition.ts";
/** The folders of a multi-folder thread besides `cwd`. Single-folder threads omit it. */
export declare const ProviderAdapterV2RuntimeWorkspace: Schema.Struct<{
    readonly folders: Schema.$Array<Schema.Struct<{
        readonly name: Schema.String;
        readonly path: Schema.String;
        readonly isGitRepository: Schema.Boolean;
    }>>;
    /** Folder paths outside `cwd`. Adapters grant them as writable roots where the provider can. */
    readonly extraRoots: Schema.$Array<Schema.String>;
}>;
export type ProviderAdapterV2RuntimeWorkspace = typeof ProviderAdapterV2RuntimeWorkspace.Type;
export declare const ProviderAdapterV2RuntimePolicy: Schema.Struct<{
    readonly runtimeMode: Schema.Literals<readonly ["approval-required", "auto-accept-edits", "auto", "full-access"]>;
    readonly interactionMode: Schema.Literals<readonly ["default", "plan"]>;
    readonly cwd: Schema.NullOr<Schema.String>;
    readonly approvalPolicy: Schema.optional<Schema.Unknown>;
    readonly sandboxPolicy: Schema.optional<Schema.Unknown>;
    /**
     * The administrator's ceiling, when a managed policy sets one. `runtimeMode` is already under
     * it; adapters use it to refuse native mode choices a user makes beside T3 Code's own.
     */
    readonly maxRuntimeMode: Schema.optional<Schema.Literals<readonly ["approval-required", "auto-accept-edits", "auto", "full-access"]>>;
    readonly workspace: Schema.optional<Schema.Struct<{
        readonly folders: Schema.$Array<Schema.Struct<{
            readonly name: Schema.String;
            readonly path: Schema.String;
            readonly isGitRepository: Schema.Boolean;
        }>>;
        /** Folder paths outside `cwd`. Adapters grant them as writable roots where the provider can. */
        readonly extraRoots: Schema.$Array<Schema.String>;
    }>>;
}>;
export type ProviderAdapterV2RuntimePolicy = typeof ProviderAdapterV2RuntimePolicy.Type;
export declare const ProviderAdapterV2TurnMessage: Schema.Struct<{
    readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
    readonly text: Schema.String;
    readonly attachments: Schema.$Array<Schema.Union<readonly [Schema.Struct<{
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
                readonly root: Schema.Codec<import("@t3tools/contracts").SnapShotAccessibilityNode, import("@t3tools/contracts").SnapShotAccessibilityNode, never, never>;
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
    }>]>>;
    readonly createdBy: Schema.Literals<readonly ["user", "agent", "system"]>;
    readonly creationSource: Schema.Literals<readonly ["web", "mobile", "mcp", "provider", "server"]>;
    readonly scheduledTaskId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ScheduledTaskId">>;
    readonly senderThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
}>;
export type ProviderAdapterV2TurnMessage = typeof ProviderAdapterV2TurnMessage.Type;
export declare const ProviderAdapterV2SessionStatus: Schema.Literals<readonly ["starting", "ready", "running", "waiting", "stopped", "error"]>;
export type ProviderAdapterV2SessionStatus = typeof ProviderAdapterV2SessionStatus.Type;
export declare const ProviderAdapterV2Event: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"app_thread.created">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly appThread: Schema.Struct<{
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
        readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly providerInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly modelSelection: Schema.decodeTo<Schema.Struct<{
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
            readonly options: Schema.optional<Schema.NullOr<Schema.Union<readonly [Schema.$Array<Schema.Struct<{
                readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
            }>>, Schema.decodeTo<Schema.$Array<Schema.Struct<{
                readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
            }>>, Schema.$Record<Schema.String, Schema.Unknown>, never, never>]>>>;
        }>, never, never>;
        readonly runtimeMode: Schema.Literals<readonly ["approval-required", "auto-accept-edits", "auto", "full-access"]>;
        readonly interactionMode: Schema.Literals<readonly ["default", "plan"]>;
        readonly branch: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly worktreePath: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly linkedPullRequest: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
            readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly number: Schema.Int;
            readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
        readonly pullRequests: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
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
                readonly owedChecks: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
                readonly awaitingApproval: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
                readonly approvalAnnounced: Schema.optional<Schema.Boolean>;
                readonly remarksThrough: Schema.String;
                readonly remarkIds: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly conflicting: Schema.Boolean;
                readonly rebaseRequired: Schema.optional<Schema.Boolean>;
                readonly mergeQueueRemovalId: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
                readonly wakes: Schema.Int;
                readonly awaitingBaseline: Schema.optional<Schema.Literals<readonly ["all", "checks"]>>;
                readonly checksAwaitedSince: Schema.optional<Schema.NullOr<Schema.String>>;
                readonly checksPending: Schema.optional<Schema.Boolean>;
                readonly until: Schema.optional<Schema.Literal<"merged">>;
            }>>;
            readonly endedWatch: Schema.optional<Schema.Struct<{
                readonly startedAt: Schema.String;
                readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly failedChecks: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly passed: Schema.Boolean;
                readonly passedChecks: Schema.withDecodingDefault<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>, never>;
                readonly owedChecks: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
                readonly awaitingApproval: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
                readonly approvalAnnounced: Schema.optional<Schema.Boolean>;
                readonly remarksThrough: Schema.String;
                readonly remarkIds: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly conflicting: Schema.Boolean;
                readonly rebaseRequired: Schema.optional<Schema.Boolean>;
                readonly mergeQueueRemovalId: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
                readonly wakes: Schema.Int;
                readonly awaitingBaseline: Schema.optional<Schema.Literals<readonly ["all", "checks"]>>;
                readonly checksAwaitedSince: Schema.optional<Schema.NullOr<Schema.String>>;
                readonly checksPending: Schema.optional<Schema.Boolean>;
                readonly until: Schema.optional<Schema.Literal<"merged">>;
            }>>;
            readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly number: Schema.Int;
        }>>>;
        readonly branchPullRequest: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
            readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly number: Schema.Int;
            readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
        readonly issues: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
            readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly source: Schema.Literals<readonly ["manual", "agent"]>;
            readonly linkedAt: Schema.String;
            readonly displayKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
            readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
        readonly activeProviderThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly historyOrigin: Schema.optional<Schema.Literals<readonly ["native", "v1_import"]>>;
        readonly linkOrigin: Schema.optional<Schema.Struct<{
            readonly sessionId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly label: Schema.String;
            readonly access: Schema.optional<Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>>;
            readonly adopted: Schema.optional<Schema.Literal<true>>;
        }>>;
        readonly delegatedFrom: Schema.optional<Schema.Struct<{
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly title: Schema.String;
        }>>;
        readonly workflowRun: Schema.optional<Schema.Struct<{
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly runId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly workflow: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly step: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
        readonly handoff: Schema.optional<Schema.Union<readonly [Schema.Struct<{
            readonly state: Schema.Literal<"pending">;
            readonly handoffId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly label: Schema.String;
            readonly projectId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
            readonly continuationPrompt: Schema.optional<Schema.String>;
            readonly acceptedAt: Schema.optional<Schema.String>;
        }>, Schema.Struct<{
            readonly state: Schema.Literal<"departing">;
            readonly handoffId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly label: Schema.String;
            readonly projectId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
            readonly continuationPrompt: Schema.optional<Schema.String>;
            readonly confirmingImport: Schema.optionalKey<Schema.Literal<true>>;
            readonly sentBundle: Schema.optionalKey<Schema.Struct<{
                readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly branch: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly tip: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly snapshot: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>, Schema.Struct<{
            readonly state: Schema.Literal<"departed">;
            readonly handoffId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly label: Schema.String;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        }>, Schema.Struct<{
            readonly state: Schema.Literal<"failed">;
            readonly handoffId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly label: Schema.String;
            readonly lastError: Schema.String;
        }>]>>;
        readonly movedSubagentBranches: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        readonly lineage: Schema.Struct<{
            readonly parentThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly relationshipToParent: Schema.NullOr<Schema.Literals<readonly ["fork", "subagent"]>>;
            readonly rootThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly sideChat: Schema.optional<Schema.Boolean>;
            readonly workflowStep: Schema.optional<Schema.Boolean>;
        }>;
        readonly forkedFrom: Schema.NullOr<Schema.Union<readonly [Schema.Struct<{
            readonly type: Schema.Literal<"run">;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly runId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"node">;
            readonly nodeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"provider_thread">;
            readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
            readonly providerTurnId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        }>]>>;
        readonly createdAt: Schema.DateTimeUtc;
        readonly updatedAt: Schema.DateTimeUtc;
        readonly archivedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly settledOverride: Schema.withDecodingDefault<Schema.NullOr<Schema.Literals<readonly ["settled", "active"]>>, never>;
        readonly settledAt: Schema.withDecodingDefault<Schema.NullOr<Schema.DateTimeUtc>, never>;
        readonly unsettledAt: Schema.optional<Schema.NullOr<Schema.DateTimeUtc>>;
        readonly snoozedUntil: Schema.optional<Schema.NullOr<Schema.DateTimeUtc>>;
        readonly snoozedAt: Schema.optional<Schema.NullOr<Schema.DateTimeUtc>>;
        readonly lastSnoozeWakeAt: Schema.optional<Schema.NullOr<Schema.DateTimeUtc>>;
        readonly limitRecovery: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly requestId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CommandId">>;
            readonly runId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">;
            readonly resetAt: Schema.String;
            readonly autoResume: Schema.Boolean;
            readonly snooze: Schema.optional<Schema.Boolean>;
        }>>>;
        readonly guestShare: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestShareId">;
            readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly createdAt: Schema.String;
            readonly expiresAt: Schema.String;
            readonly guestName: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly messages: Schema.$Array<Schema.Struct<{
                readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestMessageId">;
                readonly text: Schema.String;
                readonly status: Schema.Literals<readonly ["pending", "sent", "dismissed"]>;
                readonly submittedAt: Schema.String;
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
                            readonly root: Schema.Codec<import("@t3tools/contracts").SnapShotAccessibilityNode, import("@t3tools/contracts").SnapShotAccessibilityNode, never, never>;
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
            }>>;
        }>>>;
        readonly pinnedAt: Schema.optional<Schema.NullOr<Schema.DateTimeUtc>>;
        readonly autoSettleDisabledAt: Schema.optional<Schema.NullOr<Schema.DateTimeUtc>>;
        readonly pinOrderKey: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        readonly activeOrderKey: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        readonly activeOrderAt: Schema.optional<Schema.NullOr<Schema.DateTimeUtc>>;
        readonly tags: Schema.optional<Schema.middlewareDecoding<Schema.$Array<Schema.String>, never>>;
        readonly group: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
        readonly toolOverrides: Schema.optional<Schema.Struct<{
            readonly mcpServers: Schema.optionalKey<Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean>>;
            readonly skills: Schema.optionalKey<Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean>>;
        }>>;
        readonly lastVisitedAt: Schema.withDecodingDefault<Schema.NullOr<Schema.DateTimeUtc>, never>;
        readonly opens: Schema.optional<Schema.middlewareDecoding<Schema.NullOr<Schema.Struct<{
            readonly openedAt: Schema.Finite;
            readonly scoredAt: Schema.optional<Schema.Finite>;
            readonly score: Schema.Finite;
            readonly picks: Schema.$Array<Schema.Struct<{
                readonly query: Schema.String;
                readonly at: Schema.Finite;
            }>>;
        }>>, never>>;
        readonly titleRegeneration: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CommandId">;
            readonly startedAt: Schema.DateTimeUtc;
        }>>>;
        readonly lastTitleRegeneration: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CommandId">;
            readonly completedAt: Schema.DateTimeUtc;
            readonly status: Schema.Literals<readonly ["renamed", "unchanged", "failed"]>;
            readonly message: Schema.optional<Schema.String>;
        }>>>;
        readonly titleRenamed: Schema.optional<Schema.Boolean>;
        readonly rollbackRequestId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CommandId">>;
        readonly rollbackFailure: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CommandId">;
            readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
        readonly rollbackUnrestored: Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CommandId">;
            readonly repositories: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>>;
        readonly deletedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly createdBy: Schema.Literals<readonly ["user", "agent", "system"]>;
        readonly creationSource: Schema.Literals<readonly ["web", "mobile", "mcp", "provider", "server"]>;
    }>;
    readonly createOnly: Schema.optional<Schema.Boolean>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"provider_session.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerSession: Schema.Struct<{
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderSessionId">;
        readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
        readonly providerInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly status: Schema.Literals<readonly ["starting", "ready", "running", "waiting", "stopped", "error"]>;
        readonly cwd: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly model: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly capabilities: Schema.Struct<{
            readonly sessions: Schema.Struct<{
                readonly supportsMultipleProviderThreadsPerSession: Schema.Boolean;
                readonly supportsModelSwitchInSession: Schema.Boolean;
                readonly supportsProviderSwitchingViaHandoff: Schema.Boolean;
                readonly supportsRuntimeModeSwitchInSession: Schema.Boolean;
                readonly pendingRequestsSurviveRestart: Schema.Boolean;
            }>;
            readonly threads: Schema.Struct<{
                readonly canCreateEmptyThread: Schema.Boolean;
                readonly canReadThreadSnapshot: Schema.Boolean;
                readonly canRollbackThread: Schema.Boolean;
                readonly canForkThread: Schema.Boolean;
                readonly canForkFromTurn: Schema.Boolean;
                readonly canForkWhileSourceRunning: Schema.optional<Schema.Boolean>;
                readonly canForkFromSubagentThread: Schema.Boolean;
                readonly exposesNativeThreadId: Schema.Boolean;
            }>;
            readonly turns: Schema.Struct<{
                readonly supportsNativeGoals: Schema.optional<Schema.Boolean>;
                readonly exposesNativeTurnId: Schema.Boolean;
                readonly emitsTurnStarted: Schema.Boolean;
                readonly emitsTurnCompleted: Schema.Boolean;
                readonly supportsInterrupt: Schema.Boolean;
                readonly supportsNativeResume: Schema.optional<Schema.Boolean>;
                readonly supportsActiveSteering: Schema.Boolean;
                readonly activeSteeringInterruptsTools: Schema.optional<Schema.Boolean>;
                readonly activeSteeringAcceptsAttachments: Schema.optional<Schema.Boolean>;
                readonly activeSteeringDuringCompaction: Schema.optional<Schema.Boolean>;
                readonly supportsSteeringByInterruptRestart: Schema.Boolean;
                readonly supportsQueuedMessages: Schema.Boolean;
                readonly terminalStatusQuality: Schema.Literals<readonly ["strong", "weak", "none"]>;
            }>;
            readonly streaming: Schema.Struct<{
                readonly streamsAssistantText: Schema.Boolean;
                readonly streamsReasoning: Schema.Boolean;
                readonly streamsToolOutput: Schema.Boolean;
                readonly streamsPlanText: Schema.Boolean;
                readonly emitsMessageCompleted: Schema.Boolean;
            }>;
            readonly tools: Schema.Struct<{
                readonly exposesToolItemIds: Schema.Boolean;
                readonly emitsToolStarted: Schema.Boolean;
                readonly emitsToolCompleted: Schema.Boolean;
                readonly emitsToolOutput: Schema.Boolean;
                readonly supportsMcpTools: Schema.Boolean;
                readonly supportsDynamicToolCallbacks: Schema.Boolean;
                readonly supportsBackgroundWait: Schema.optional<Schema.Boolean>;
            }>;
            readonly approvals: Schema.Struct<{
                readonly supportsCommandApproval: Schema.Boolean;
                readonly supportsFileReadApproval: Schema.Boolean;
                readonly supportsFileChangeApproval: Schema.Boolean;
                readonly supportsApplyPatchApproval: Schema.Boolean;
                readonly approvalsHaveNativeRequestIds: Schema.Boolean;
                readonly approvalCallbacksAreLiveOnly: Schema.Boolean;
                readonly approvalsCanOriginateFromSubagents: Schema.Boolean;
            }>;
            readonly planning: Schema.Struct<{
                readonly emitsPlanUpdated: Schema.Boolean;
                readonly emitsTodoList: Schema.Boolean;
                readonly emitsProposedPlan: Schema.Boolean;
                readonly supportsStructuredQuestions: Schema.Boolean;
                readonly planDeltasHaveItemIds: Schema.Boolean;
            }>;
            readonly subagents: Schema.Struct<{
                readonly supportsSubagents: Schema.Boolean;
                readonly exposesSubagentThreadIds: Schema.Boolean;
                readonly emitsSubagentLifecycle: Schema.Boolean;
                readonly canWaitForSubagents: Schema.Boolean;
                readonly canCloseSubagents: Schema.Boolean;
                readonly canForkSubagentThread: Schema.Boolean;
            }>;
            readonly context: Schema.Struct<{
                readonly acceptsSystemContext: Schema.Boolean;
                readonly acceptsDeveloperContext: Schema.Boolean;
                readonly acceptsSyntheticUserContext: Schema.Boolean;
                readonly canGenerateSummaries: Schema.Boolean;
                readonly canConsumeHandoffSummaries: Schema.Boolean;
                readonly supportsDeltaHandoff: Schema.Boolean;
                readonly supportsFullThreadHandoff: Schema.Boolean;
                readonly maxRecommendedHandoffChars: Schema.NullOr<Schema.Int>;
            }>;
            readonly checkpointing: Schema.Struct<{
                readonly appCanCheckpointFilesystem: Schema.Boolean;
                readonly supportsNestedCheckpointScopes: Schema.Boolean;
                readonly providerCanRollbackConversation: Schema.Boolean;
                readonly providerRollbackReturnsSnapshot: Schema.Boolean;
                readonly providerCanReadConversationSnapshot: Schema.Boolean;
            }>;
            readonly identity: Schema.Struct<{
                readonly nativeThreadIds: Schema.Literals<readonly ["strong", "weak", "none"]>;
                readonly nativeTurnIds: Schema.Literals<readonly ["strong", "weak", "none"]>;
                readonly nativeItemIds: Schema.Literals<readonly ["strong", "weak", "none"]>;
                readonly nativeRequestIds: Schema.Literals<readonly ["strong", "weak", "none"]>;
            }>;
            readonly runtimePolicy: Schema.withDecodingDefault<Schema.Struct<{
                readonly enforcement: Schema.Literals<readonly ["native", "client-boundary"]>;
            }>, never>;
        }>;
        readonly extensionStatuses: Schema.withDecodingDefault<Schema.optional<Schema.$Array<Schema.Struct<{
            readonly key: Schema.String;
            readonly text: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>, never>;
        readonly startupPhase: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly startupPhaseThreadId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly createdAt: Schema.DateTimeUtc;
        readonly updatedAt: Schema.DateTimeUtc;
        readonly lastError: Schema.NullOr<Schema.String>;
    }>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"provider_thread.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThread: Schema.Struct<{
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
        readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
        readonly providerInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly providerSessionId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderSessionId">>;
        readonly appThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly ownerNodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly nativeThreadRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly nativeConversationHeadRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly status: Schema.Literals<readonly ["not_loaded", "idle", "active", "archived", "closed", "error"]>;
        readonly firstRunOrdinal: Schema.NullOr<Schema.Int>;
        readonly lastRunOrdinal: Schema.NullOr<Schema.Int>;
        readonly handoffIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ContextHandoffId">>;
        readonly forkedFrom: Schema.NullOr<Schema.Struct<{
            readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
            readonly providerTurnId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
            readonly checkpointId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CheckpointId">>;
        }>>;
        readonly pendingBackgroundTasks: Schema.withDecodingDefault<Schema.optional<Schema.$Array<Schema.Union<readonly [Schema.Struct<{
            readonly kind: Schema.Literal<"subagent">;
            readonly providerInstanceId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"command">;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"monitor">;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"background_task">;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>, Schema.decodeTo<Schema.Union<readonly [Schema.Struct<{
            readonly kind: Schema.Literal<"subagent">;
            readonly providerInstanceId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"command">;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"monitor">;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"background_task">;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>]>, Schema.Struct<{
            readonly kind: Schema.optional<Schema.String>;
            readonly command: Schema.optional<Schema.String>;
            readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
            readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly awaited: Schema.optional<Schema.Literal<true>>;
            readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
            readonly needsUserActionAt: Schema.optional<Schema.String>;
        }>, never, never>]>>>, never>;
        readonly contextUsage: Schema.withDecodingDefault<Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly usedTokens: Schema.Int;
            readonly totalProcessedTokens: Schema.optional<Schema.Int>;
            readonly maxTokens: Schema.optional<Schema.Int>;
            readonly inputTokens: Schema.optional<Schema.Int>;
            readonly cachedInputTokens: Schema.optional<Schema.Int>;
            readonly outputTokens: Schema.optional<Schema.Int>;
            readonly reasoningOutputTokens: Schema.optional<Schema.Int>;
            readonly lastUsedTokens: Schema.optional<Schema.Int>;
            readonly lastInputTokens: Schema.optional<Schema.Int>;
            readonly lastCachedInputTokens: Schema.optional<Schema.Int>;
            readonly lastOutputTokens: Schema.optional<Schema.Int>;
            readonly lastReasoningOutputTokens: Schema.optional<Schema.Int>;
            readonly toolUses: Schema.optional<Schema.Int>;
            readonly durationMs: Schema.optional<Schema.Int>;
            readonly compactsAutomatically: Schema.optional<Schema.Boolean>;
            readonly autoCompactThreshold: Schema.optional<Schema.Int>;
            readonly cost: Schema.optional<Schema.Struct<{
                readonly amount: Schema.Number;
                readonly currency: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>>, never>;
        readonly nativeMetadata: Schema.withDecodingDefault<Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly cursorStoreCwd: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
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
                readonly options: Schema.optional<Schema.NullOr<Schema.Union<readonly [Schema.$Array<Schema.Struct<{
                    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
                }>>, Schema.decodeTo<Schema.$Array<Schema.Struct<{
                    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
                }>>, Schema.$Record<Schema.String, Schema.Unknown>, never, never>]>>>;
            }>, never, never>>;
            readonly title: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
            readonly updatedAt: Schema.optional<Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
            readonly itemIdentityVersion: Schema.optional<Schema.Literal<2>>;
            readonly forkHeadMessageId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly claudeAttachmentBudget: Schema.optional<Schema.Struct<{
                readonly bytesUsed: Schema.Int;
                readonly pagesUsed: Schema.Int;
            }>>;
            readonly claudeDeliveredAppContext: Schema.optional<Schema.$Record<Schema.String, Schema.String>>;
        }>>>, never>;
        readonly goal: Schema.withDecodingDefault<Schema.optional<Schema.NullOr<Schema.Struct<{
            readonly objective: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly status: Schema.Literals<readonly ["active", "paused", "blocked", "usage_limited", "budget_limited", "complete"]>;
            readonly resumeOnWake: Schema.optional<Schema.Literal<true>>;
            readonly tokensUsed: Schema.optional<Schema.Int>;
            readonly tokenBudget: Schema.optional<Schema.NullOr<Schema.Int>>;
            readonly timeUsedSeconds: Schema.optional<Schema.Int>;
            readonly checks: Schema.optional<Schema.Int>;
            readonly lastCheck: Schema.optional<Schema.String>;
        }>>>, never>;
        readonly createdAt: Schema.DateTimeUtc;
        readonly updatedAt: Schema.DateTimeUtc;
    }>;
    /** Work remaining at this point in the event stream, including native continuations. */
    readonly pendingBackgroundWork: Schema.optional<Schema.Boolean>;
    /** Persist idle background snapshots before a run subscriber exists. */
    readonly sessionScoped: Schema.optional<Schema.Boolean>;
    readonly retainedNativeTurnIds: Schema.optional<Schema.$Array<Schema.String>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"thread_model_selection.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly instanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
    /** Applies only where the thread still holds `from`, so newer user picks win. */
    readonly changes: Schema.$Array<Schema.Struct<{
        readonly id: Schema.String;
        readonly from: Schema.String;
        readonly to: Schema.String;
    }>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"provider_turn.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly providerTurn: Schema.Struct<{
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">;
        readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
        readonly nodeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly runAttemptId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunAttemptId">>;
        readonly nativeTurnRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly nativeThreadRef: Schema.optional<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["pending", "running", "completed", "interrupted", "failed", "cancelled"]>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly tokenUsage: Schema.optional<Schema.Struct<{
            readonly usedTokens: Schema.Int;
            readonly maxTokens: Schema.optional<Schema.NullOr<Schema.Int>>;
            readonly inputTokens: Schema.optional<Schema.Int>;
            readonly cachedInputTokens: Schema.optional<Schema.Int>;
            readonly outputTokens: Schema.optional<Schema.Int>;
            readonly reasoningOutputTokens: Schema.optional<Schema.Int>;
            readonly promptCacheTtlMs: Schema.optional<Schema.Int>;
            readonly autoCompactThreshold: Schema.optional<Schema.Int>;
            readonly promptCacheExpiresAt: Schema.optional<Schema.String>;
            readonly updatedAt: Schema.String;
        }>>;
        readonly turnTokenUsage: Schema.optional<Schema.Union<readonly [Schema.Struct<{
            readonly usageStatus: Schema.Literal<"complete">;
            readonly inputTokens: Schema.Int;
            readonly outputTokens: Schema.Int;
            readonly usageScope: Schema.Literal<"main_agent">;
            readonly cachedInputTokens: Schema.optional<Schema.Int>;
            readonly cacheCreationTokens: Schema.optional<Schema.Int>;
            readonly reasoningTokens: Schema.optional<Schema.Int>;
            readonly hasSubagents: Schema.Boolean;
            readonly models: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
            readonly localCommand: Schema.optional<Schema.Boolean>;
            readonly otherUsage: Schema.optional<Schema.Struct<{
                readonly inputTokens: Schema.Int;
                readonly outputTokens: Schema.Int;
            }>>;
        }>, Schema.Struct<{
            readonly usageStatus: Schema.Literals<readonly ["partial", "unavailable"]>;
            readonly inputTokens: Schema.optional<Schema.Int>;
            readonly outputTokens: Schema.optional<Schema.Int>;
            readonly usageScope: Schema.Literal<"main_agent">;
            readonly cachedInputTokens: Schema.optional<Schema.Int>;
            readonly cacheCreationTokens: Schema.optional<Schema.Int>;
            readonly reasoningTokens: Schema.optional<Schema.Int>;
            readonly hasSubagents: Schema.Boolean;
            readonly models: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
            readonly localCommand: Schema.optional<Schema.Boolean>;
            readonly otherUsage: Schema.optional<Schema.Struct<{
                readonly inputTokens: Schema.Int;
                readonly outputTokens: Schema.Int;
            }>>;
        }>]>>;
        readonly model: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly promptDropped: Schema.optional<Schema.Literal<true>>;
    }>;
    /** Questions the adapter keeps open after this turn ends; the rest of the turn's are dismissed. */
    readonly retainedRuntimeRequestIds: Schema.optional<Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"node.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly node: Schema.Struct<{
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly parentNodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly rootNodeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly kind: Schema.Literals<readonly ["root_turn", "assistant_message", "reasoning", "plan", "todo_list", "tool_call", "approval_request", "user_input_request", "subagent", "hook", "system"]>;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "interrupted", "failed", "cancelled", "rolled_back"]>;
        readonly countsForRun: Schema.Boolean;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly runtimeRequestId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">>;
        readonly checkpointScopeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CheckpointScopeId">>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
    }>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"subagent.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly subagent: Schema.Struct<{
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly parentNodeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly origin: Schema.Literals<readonly ["provider_native", "app_owned"]>;
        readonly createdBy: Schema.Literals<readonly ["user", "agent", "system"]>;
        readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
        readonly providerInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly childThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly remoteChild: Schema.optional<Schema.Struct<{
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly label: Schema.String;
            readonly title: Schema.optional<Schema.String>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly stoppedThere: Schema.optional<Schema.Boolean>;
            readonly stopCount: Schema.optional<Schema.Int>;
        }>>;
        readonly nativeTaskRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly prompt: Schema.String;
        readonly title: Schema.NullOr<Schema.String>;
        readonly model: Schema.NullOr<Schema.String>;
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
            readonly options: Schema.optional<Schema.NullOr<Schema.Union<readonly [Schema.$Array<Schema.Struct<{
                readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
            }>>, Schema.decodeTo<Schema.$Array<Schema.Struct<{
                readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
            }>>, Schema.$Record<Schema.String, Schema.Unknown>, never, never>]>>>;
        }>, never, never>>;
        readonly executedModel: Schema.optional<Schema.String>;
        readonly completionWake: Schema.optional<Schema.Literals<readonly ["always", "settled_only"]>>;
        readonly completionDelivery: Schema.optional<Schema.Struct<{
            readonly state: Schema.Literals<readonly ["pending", "claimed", "acknowledged", "delivered", "disposed"]>;
            readonly observedByRunId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        }>>;
        readonly cancelledRunId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly progress: Schema.optional<Schema.String>;
        readonly workflow: Schema.optional<Schema.Struct<{
            readonly name: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly runHandles: Schema.optional<Schema.Struct<{
                readonly runId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly transcriptDir: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly scriptPath: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>>;
            readonly phases: Schema.$Array<Schema.Struct<{
                readonly index: Schema.Int;
                readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
            readonly agents: Schema.$Array<Schema.Struct<{
                readonly index: Schema.Int;
                readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly agentId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
                readonly state: Schema.Literals<readonly ["queued", "running", "completed", "failed"]>;
                readonly phaseIndex: Schema.optional<Schema.Int>;
                readonly phaseTitle: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly model: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly effort: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly speed: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly attempt: Schema.optional<Schema.Int>;
                readonly totalTokens: Schema.optional<Schema.Int>;
                readonly toolCalls: Schema.optional<Schema.Int>;
                readonly durationMs: Schema.optional<Schema.Int>;
                readonly queuedAt: Schema.optional<Schema.Int>;
                readonly startedAt: Schema.optional<Schema.Int>;
                readonly completedAt: Schema.optional<Schema.Int>;
                readonly prompt: Schema.optional<Schema.NonEmptyString>;
                readonly result: Schema.optional<Schema.NonEmptyString>;
            }>>;
            readonly totalTokens: Schema.optional<Schema.Int>;
            readonly toolCalls: Schema.optional<Schema.Int>;
            readonly durationMs: Schema.optional<Schema.Int>;
        }>>;
        readonly result: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
        readonly promptOmitted: Schema.optionalKey<Schema.Literal<true>>;
        readonly resultOmitted: Schema.optionalKey<Schema.Literal<true>>;
    }>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"message.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly message: Schema.Struct<{
        readonly scheduledTaskId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ScheduledTaskId">>;
        readonly followsThreadSelection: Schema.optional<Schema.Literal<true>>;
        readonly senderThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly linkedSender: Schema.optional<Schema.Struct<{
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly title: Schema.String;
        }>>;
        readonly idleCompaction: Schema.optional<Schema.Literals<readonly ["beforeCacheExpires", "onReturn"]>>;
        readonly workflowScript: Schema.optional<Schema.Boolean>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly role: Schema.Literals<readonly ["user", "assistant", "system"]>;
        readonly text: Schema.String;
        readonly context: Schema.optional<Schema.Struct<{
            readonly version: Schema.Literal<1>;
            readonly guest: Schema.optional<Schema.Struct<{
                readonly guestMessageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestMessageId">;
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly text: Schema.String;
                readonly shareId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestShareId">>;
            }>>;
            readonly records: Schema.decodeTo<import("@t3tools/contracts").ForwardCompatibleArray<Schema.Union<readonly [Schema.Struct<{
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
                        readonly root: Schema.Codec<import("@t3tools/contracts").SnapShotAccessibilityNode, import("@t3tools/contracts").SnapShotAccessibilityNode, never, never>;
                    }>]>>;
                    readonly appIdentifier: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                    readonly appIconDataUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                }>>;
                readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly sizeBytes: Schema.Int;
                readonly kind: Schema.Literal<"image">;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly sizeBytes: Schema.Int;
                readonly kind: Schema.Literal<"file">;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"terminal">;
                readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly terminalLabel: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly lineStart: Schema.Int;
                readonly lineEnd: Schema.Int;
                readonly text: Schema.String;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly pageUrl: Schema.String;
                readonly pageTitle: Schema.NullOr<Schema.String>;
                readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly selector: Schema.NullOr<Schema.String>;
                readonly htmlPreview: Schema.String;
                readonly componentName: Schema.NullOr<Schema.String>;
                readonly source: Schema.NullOr<Schema.Struct<{
                    readonly functionName: Schema.NullOr<Schema.String>;
                    readonly fileName: Schema.NullOr<Schema.String>;
                    readonly lineNumber: Schema.NullOr<Schema.Int>;
                    readonly columnNumber: Schema.NullOr<Schema.Int>;
                }>>;
                readonly styles: Schema.String;
                readonly kind: Schema.Literal<"element">;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"preview-annotation">;
                readonly annotationId: Schema.String;
                readonly pageUrl: Schema.String;
                readonly pageTitle: Schema.NullOr<Schema.String>;
                readonly comment: Schema.String;
                readonly targetSummary: Schema.String;
                readonly styleChanges: Schema.$Array<Schema.String>;
                readonly elements: Schema.optionalKey<Schema.$Array<Schema.Struct<{
                    readonly pageUrl: Schema.String;
                    readonly pageTitle: Schema.NullOr<Schema.String>;
                    readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly selector: Schema.NullOr<Schema.String>;
                    readonly htmlPreview: Schema.String;
                    readonly componentName: Schema.NullOr<Schema.String>;
                    readonly source: Schema.NullOr<Schema.Struct<{
                        readonly functionName: Schema.NullOr<Schema.String>;
                        readonly fileName: Schema.NullOr<Schema.String>;
                        readonly lineNumber: Schema.NullOr<Schema.Int>;
                        readonly columnNumber: Schema.NullOr<Schema.Int>;
                    }>>;
                    readonly styles: Schema.String;
                }>>>;
                readonly elementIds: Schema.optionalKey<Schema.$Array<Schema.String>>;
                readonly regionCount: Schema.optionalKey<Schema.Int>;
                readonly strokeCount: Schema.optionalKey<Schema.Int>;
                readonly styleChangeDetails: Schema.optionalKey<Schema.$Array<Schema.Struct<{
                    readonly targetId: Schema.String;
                    readonly selector: Schema.NullOr<Schema.String>;
                    readonly property: Schema.String;
                    readonly previousValue: Schema.String;
                    readonly value: Schema.String;
                }>>>;
                readonly screenshotContextId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">>;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"review-comment">;
                readonly sectionId: Schema.NonEmptyString;
                readonly sectionTitle: Schema.String;
                readonly filePath: Schema.NonEmptyString;
                readonly startIndex: Schema.Int;
                readonly endIndex: Schema.Int;
                readonly rangeLabel: Schema.String;
                readonly text: Schema.String;
                readonly diff: Schema.String;
                readonly fenceLanguage: Schema.optionalKey<Schema.String>;
                readonly pullRequest: Schema.optionalKey<Schema.Struct<{
                    readonly number: Schema.Int;
                    readonly title: Schema.String;
                    readonly url: Schema.String;
                    readonly headBranch: Schema.String;
                    readonly baseBranch: Schema.String;
                    readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
                    readonly isDraft: Schema.Boolean;
                }>>;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"mention">;
                readonly path: Schema.NonEmptyString;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"skill">;
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"thread">;
                readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
                readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
                readonly title: Schema.String;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"environment">;
                readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"response">;
                readonly citation: Schema.Struct<{
                    readonly version: Schema.Literal<1>;
                    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
                    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
                    readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
                    readonly text: Schema.String;
                    readonly comment: Schema.optional<Schema.String>;
                    readonly start: Schema.Int;
                    readonly end: Schema.Int;
                    readonly prefix: Schema.String;
                    readonly suffix: Schema.String;
                }>;
                readonly itemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
                readonly subagents: Schema.optional<Schema.$Array<Schema.Struct<{
                    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
                    readonly title: Schema.String;
                    readonly environmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
                }>>>;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly payload: Schema.Unknown;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>]>>, Schema.$Array<Schema.Unknown>, never, never>;
        }>>;
        readonly attachments: Schema.$Array<Schema.Union<readonly [Schema.Struct<{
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
                    readonly root: Schema.Codec<import("@t3tools/contracts").SnapShotAccessibilityNode, import("@t3tools/contracts").SnapShotAccessibilityNode, never, never>;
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
        }>]>>;
        readonly streaming: Schema.Boolean;
        readonly createdAt: Schema.DateTimeUtc;
        readonly updatedAt: Schema.DateTimeUtc;
        readonly delegatedCompletion: Schema.optional<Schema.Struct<{
            readonly parentRunId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">;
            readonly generation: Schema.Int;
            readonly taskIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        }>>;
        readonly createdBy: Schema.Literals<readonly ["user", "agent", "system"]>;
        readonly creationSource: Schema.Literals<readonly ["web", "mobile", "mcp", "provider", "server"]>;
        readonly notification: Schema.optional<Schema.Struct<{
            readonly source: Schema.Union<readonly [Schema.Struct<{
                readonly kind: Schema.Literal<"delegated_task">;
                readonly taskIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            }>, Schema.decodeTo<Schema.toType<Schema.Struct<{
                readonly kind: Schema.Literal<"subagent">;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            }>>, Schema.Struct<{
                readonly kind: Schema.Literal<"background_task">;
                readonly work: Schema.Literal<"subagent">;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            }>, never, never>, Schema.Struct<{
                readonly kind: Schema.decodeTo<Schema.Literal<"command">, Schema.Literal<"background_command">, never, never>;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"subagent">;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"command">;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"monitor">;
                readonly pullRequest: Schema.optional<Schema.Struct<{
                    readonly watchStartedAt: Schema.String;
                    readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                    readonly watchEnded: Schema.optional<Schema.Boolean>;
                    readonly section: Schema.optional<Schema.Struct<{
                        readonly text: Schema.String;
                        readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
                        readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    }>>;
                    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly number: Schema.Int;
                }>>;
                readonly otherPullRequests: Schema.optional<Schema.$Array<Schema.Struct<{
                    readonly watchStartedAt: Schema.String;
                    readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                    readonly watchEnded: Schema.optional<Schema.Boolean>;
                    readonly section: Schema.optional<Schema.Struct<{
                        readonly text: Schema.String;
                        readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
                        readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    }>>;
                    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly number: Schema.Int;
                }>>>;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"background_task">;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"system">;
            }>, Schema.decodeTo<Schema.Union<readonly [Schema.Struct<{
                readonly kind: Schema.Literal<"delegated_task">;
                readonly taskIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            }>, Schema.decodeTo<Schema.toType<Schema.Struct<{
                readonly kind: Schema.Literal<"subagent">;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            }>>, Schema.Struct<{
                readonly kind: Schema.Literal<"background_task">;
                readonly work: Schema.Literal<"subagent">;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            }>, never, never>, Schema.Struct<{
                readonly kind: Schema.decodeTo<Schema.Literal<"command">, Schema.Literal<"background_command">, never, never>;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"subagent">;
                readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"command">;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"monitor">;
                readonly pullRequest: Schema.optional<Schema.Struct<{
                    readonly watchStartedAt: Schema.String;
                    readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                    readonly watchEnded: Schema.optional<Schema.Boolean>;
                    readonly section: Schema.optional<Schema.Struct<{
                        readonly text: Schema.String;
                        readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
                        readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    }>>;
                    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly number: Schema.Int;
                }>>;
                readonly otherPullRequests: Schema.optional<Schema.$Array<Schema.Struct<{
                    readonly watchStartedAt: Schema.String;
                    readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                    readonly watchEnded: Schema.optional<Schema.Boolean>;
                    readonly section: Schema.optional<Schema.Struct<{
                        readonly text: Schema.String;
                        readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
                        readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    }>>;
                    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly number: Schema.Int;
                }>>>;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"background_task">;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"system">;
            }>]>, Schema.Struct<{
                readonly kind: Schema.optional<Schema.String>;
            }>, never, never>]>;
            readonly sourceRunId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
            readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly detail: Schema.optional<Schema.String>;
        }>>;
    }>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"turn_item.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly turnItem: Schema.Union<readonly [Schema.Struct<{
        readonly detailTruncated: Schema.optional<Schema.Boolean>;
        readonly source: Schema.Union<readonly [Schema.Struct<{
            readonly kind: Schema.Literal<"delegated_task">;
            readonly taskIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        }>, Schema.decodeTo<Schema.toType<Schema.Struct<{
            readonly kind: Schema.Literal<"subagent">;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        }>>, Schema.Struct<{
            readonly kind: Schema.Literal<"background_task">;
            readonly work: Schema.Literal<"subagent">;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        }>, never, never>, Schema.Struct<{
            readonly kind: Schema.decodeTo<Schema.Literal<"command">, Schema.Literal<"background_command">, never, never>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"subagent">;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"command">;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"monitor">;
            readonly pullRequest: Schema.optional<Schema.Struct<{
                readonly watchStartedAt: Schema.String;
                readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly watchEnded: Schema.optional<Schema.Boolean>;
                readonly section: Schema.optional<Schema.Struct<{
                    readonly text: Schema.String;
                    readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
                    readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
                readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly number: Schema.Int;
            }>>;
            readonly otherPullRequests: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly watchStartedAt: Schema.String;
                readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly watchEnded: Schema.optional<Schema.Boolean>;
                readonly section: Schema.optional<Schema.Struct<{
                    readonly text: Schema.String;
                    readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
                    readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
                readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly number: Schema.Int;
            }>>>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"background_task">;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"system">;
        }>, Schema.decodeTo<Schema.Union<readonly [Schema.Struct<{
            readonly kind: Schema.Literal<"delegated_task">;
            readonly taskIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        }>, Schema.decodeTo<Schema.toType<Schema.Struct<{
            readonly kind: Schema.Literal<"subagent">;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        }>>, Schema.Struct<{
            readonly kind: Schema.Literal<"background_task">;
            readonly work: Schema.Literal<"subagent">;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        }>, never, never>, Schema.Struct<{
            readonly kind: Schema.decodeTo<Schema.Literal<"command">, Schema.Literal<"background_command">, never, never>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"subagent">;
            readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"command">;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"monitor">;
            readonly pullRequest: Schema.optional<Schema.Struct<{
                readonly watchStartedAt: Schema.String;
                readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly watchEnded: Schema.optional<Schema.Boolean>;
                readonly section: Schema.optional<Schema.Struct<{
                    readonly text: Schema.String;
                    readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
                    readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
                readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly number: Schema.Int;
            }>>;
            readonly otherPullRequests: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly watchStartedAt: Schema.String;
                readonly headSha: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly watchEnded: Schema.optional<Schema.Boolean>;
                readonly section: Schema.optional<Schema.Struct<{
                    readonly text: Schema.String;
                    readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
                    readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
                readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly number: Schema.Int;
            }>>>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"background_task">;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"system">;
        }>]>, Schema.Struct<{
            readonly kind: Schema.optional<Schema.String>;
        }>, never, never>]>;
        readonly sourceRunId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly outcome: Schema.Literals<readonly ["completed", "failed", "cancelled", "updated", "unknown"]>;
        readonly summary: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly detail: Schema.optional<Schema.String>;
        readonly type: Schema.Literal<"notification">;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"user_message">;
        readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
        readonly scheduledTaskId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ScheduledTaskId">>;
        readonly senderThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly linkedSender: Schema.optional<Schema.Struct<{
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly title: Schema.String;
        }>>;
        readonly idleCompaction: Schema.optional<Schema.Literals<readonly ["beforeCacheExpires", "onReturn"]>>;
        readonly workflowScript: Schema.optional<Schema.Boolean>;
        readonly freshContext: Schema.optional<Schema.Boolean>;
        readonly inputIntent: Schema.Literals<readonly ["turn_start", "queued_turn", "steer", "promoted_queued_to_steer"]>;
        readonly text: Schema.String;
        readonly textOmitted: Schema.optionalKey<Schema.Literal<true>>;
        readonly context: Schema.optional<Schema.Struct<{
            readonly version: Schema.Literal<1>;
            readonly guest: Schema.optional<Schema.Struct<{
                readonly guestMessageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestMessageId">;
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly text: Schema.String;
                readonly shareId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestShareId">>;
            }>>;
            readonly records: Schema.decodeTo<import("@t3tools/contracts").ForwardCompatibleArray<Schema.Union<readonly [Schema.Struct<{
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
                        readonly root: Schema.Codec<import("@t3tools/contracts").SnapShotAccessibilityNode, import("@t3tools/contracts").SnapShotAccessibilityNode, never, never>;
                    }>]>>;
                    readonly appIdentifier: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                    readonly appIconDataUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                }>>;
                readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly sizeBytes: Schema.Int;
                readonly kind: Schema.Literal<"image">;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly sizeBytes: Schema.Int;
                readonly kind: Schema.Literal<"file">;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"terminal">;
                readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly terminalLabel: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly lineStart: Schema.Int;
                readonly lineEnd: Schema.Int;
                readonly text: Schema.String;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly pageUrl: Schema.String;
                readonly pageTitle: Schema.NullOr<Schema.String>;
                readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly selector: Schema.NullOr<Schema.String>;
                readonly htmlPreview: Schema.String;
                readonly componentName: Schema.NullOr<Schema.String>;
                readonly source: Schema.NullOr<Schema.Struct<{
                    readonly functionName: Schema.NullOr<Schema.String>;
                    readonly fileName: Schema.NullOr<Schema.String>;
                    readonly lineNumber: Schema.NullOr<Schema.Int>;
                    readonly columnNumber: Schema.NullOr<Schema.Int>;
                }>>;
                readonly styles: Schema.String;
                readonly kind: Schema.Literal<"element">;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"preview-annotation">;
                readonly annotationId: Schema.String;
                readonly pageUrl: Schema.String;
                readonly pageTitle: Schema.NullOr<Schema.String>;
                readonly comment: Schema.String;
                readonly targetSummary: Schema.String;
                readonly styleChanges: Schema.$Array<Schema.String>;
                readonly elements: Schema.optionalKey<Schema.$Array<Schema.Struct<{
                    readonly pageUrl: Schema.String;
                    readonly pageTitle: Schema.NullOr<Schema.String>;
                    readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly selector: Schema.NullOr<Schema.String>;
                    readonly htmlPreview: Schema.String;
                    readonly componentName: Schema.NullOr<Schema.String>;
                    readonly source: Schema.NullOr<Schema.Struct<{
                        readonly functionName: Schema.NullOr<Schema.String>;
                        readonly fileName: Schema.NullOr<Schema.String>;
                        readonly lineNumber: Schema.NullOr<Schema.Int>;
                        readonly columnNumber: Schema.NullOr<Schema.Int>;
                    }>>;
                    readonly styles: Schema.String;
                }>>>;
                readonly elementIds: Schema.optionalKey<Schema.$Array<Schema.String>>;
                readonly regionCount: Schema.optionalKey<Schema.Int>;
                readonly strokeCount: Schema.optionalKey<Schema.Int>;
                readonly styleChangeDetails: Schema.optionalKey<Schema.$Array<Schema.Struct<{
                    readonly targetId: Schema.String;
                    readonly selector: Schema.NullOr<Schema.String>;
                    readonly property: Schema.String;
                    readonly previousValue: Schema.String;
                    readonly value: Schema.String;
                }>>>;
                readonly screenshotContextId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">>;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"review-comment">;
                readonly sectionId: Schema.NonEmptyString;
                readonly sectionTitle: Schema.String;
                readonly filePath: Schema.NonEmptyString;
                readonly startIndex: Schema.Int;
                readonly endIndex: Schema.Int;
                readonly rangeLabel: Schema.String;
                readonly text: Schema.String;
                readonly diff: Schema.String;
                readonly fenceLanguage: Schema.optionalKey<Schema.String>;
                readonly pullRequest: Schema.optionalKey<Schema.Struct<{
                    readonly number: Schema.Int;
                    readonly title: Schema.String;
                    readonly url: Schema.String;
                    readonly headBranch: Schema.String;
                    readonly baseBranch: Schema.String;
                    readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
                    readonly isDraft: Schema.Boolean;
                }>>;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"mention">;
                readonly path: Schema.NonEmptyString;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"skill">;
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"thread">;
                readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
                readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
                readonly title: Schema.String;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"environment">;
                readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.Literal<"response">;
                readonly citation: Schema.Struct<{
                    readonly version: Schema.Literal<1>;
                    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
                    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
                    readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
                    readonly text: Schema.String;
                    readonly comment: Schema.optional<Schema.String>;
                    readonly start: Schema.Int;
                    readonly end: Schema.Int;
                    readonly prefix: Schema.String;
                    readonly suffix: Schema.String;
                }>;
                readonly itemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
                readonly subagents: Schema.optional<Schema.$Array<Schema.Struct<{
                    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
                    readonly title: Schema.String;
                    readonly environmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
                }>>>;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>, Schema.Struct<{
                readonly kind: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly payload: Schema.Unknown;
                readonly version: Schema.Literal<1>;
                readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
                readonly label: Schema.String;
            }>]>>, Schema.$Array<Schema.Unknown>, never, never>;
        }>>;
        readonly attachments: Schema.$Array<Schema.Union<readonly [Schema.Struct<{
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
                    readonly root: Schema.Codec<import("@t3tools/contracts").SnapShotAccessibilityNode, import("@t3tools/contracts").SnapShotAccessibilityNode, never, never>;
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
        }>]>>;
        readonly modelSwitch: Schema.optional<Schema.Struct<{
            readonly from: Schema.decodeTo<Schema.Struct<{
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
                readonly options: Schema.optional<Schema.NullOr<Schema.Union<readonly [Schema.$Array<Schema.Struct<{
                    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
                }>>, Schema.decodeTo<Schema.$Array<Schema.Struct<{
                    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
                }>>, Schema.$Record<Schema.String, Schema.Unknown>, never, never>]>>>;
            }>, never, never>;
            readonly to: Schema.decodeTo<Schema.Struct<{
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
                readonly options: Schema.optional<Schema.NullOr<Schema.Union<readonly [Schema.$Array<Schema.Struct<{
                    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
                }>>, Schema.decodeTo<Schema.$Array<Schema.Struct<{
                    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
                }>>, Schema.$Record<Schema.String, Schema.Unknown>, never, never>]>>>;
            }>, never, never>;
        }>>;
        readonly createdBy: Schema.Literals<readonly ["user", "agent", "system"]>;
        readonly creationSource: Schema.Literals<readonly ["web", "mobile", "mcp", "provider", "server"]>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"assistant_message">;
        readonly phase: Schema.optional<Schema.Literals<readonly ["commentary", "partial_answer", "final_answer"]>>;
        readonly delivery: Schema.optional<Schema.Literal<"async">>;
        readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
        readonly text: Schema.String;
        readonly textOmitted: Schema.optionalKey<Schema.Literal<true>>;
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
                    readonly root: Schema.Codec<import("@t3tools/contracts").SnapShotAccessibilityNode, import("@t3tools/contracts").SnapShotAccessibilityNode, never, never>;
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
        readonly streaming: Schema.Boolean;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"reasoning">;
        readonly text: Schema.String;
        readonly textOmitted: Schema.optionalKey<Schema.Literal<true>>;
        readonly streaming: Schema.Boolean;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"proposed_plan">;
        readonly planId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "PlanId">;
        readonly markdown: Schema.String;
        readonly streaming: Schema.Boolean;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"todo_list">;
        readonly planId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "PlanId">;
        readonly steps: Schema.$Array<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly text: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly status: Schema.Literals<readonly ["pending", "running", "completed"]>;
            readonly durationAnchorAt: Schema.optional<Schema.String>;
            readonly durationMs: Schema.optional<Schema.Int>;
        }>>;
        readonly explanation: Schema.optional<Schema.String>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"user_input_request">;
        readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">;
        readonly questions: Schema.$Array<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly header: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly question: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly options: Schema.$Array<Schema.Struct<{
                readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly description: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.optional<Schema.String>;
                readonly preview: Schema.optional<Schema.String>;
            }>>;
            readonly multiSelect: Schema.optional<Schema.Boolean>;
            readonly minSelections: Schema.optional<Schema.Int>;
            readonly allowCustomAnswer: Schema.optional<Schema.Boolean>;
            readonly initialAnswer: Schema.optional<Schema.String>;
            readonly required: Schema.optional<Schema.Boolean>;
        }>>;
        readonly questionAnswer: Schema.optional<Schema.Struct<{
            readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly questionTextById: Schema.optional<Schema.$Record<Schema.String, Schema.String>>;
            readonly answers: Schema.$Record<Schema.String, Schema.Unknown>;
            readonly attachmentsByQuestionId: Schema.$Record<Schema.String, Schema.$Array<Schema.Union<readonly [Schema.Struct<{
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
                        readonly root: Schema.Codec<import("@t3tools/contracts").SnapShotAccessibilityNode, import("@t3tools/contracts").SnapShotAccessibilityNode, never, never>;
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
            }>]>>>;
        }>>;
        readonly responseMode: Schema.optional<Schema.Literal<"message">>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"file_change">;
        readonly fileName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly additions: Schema.optional<Schema.Int>;
        readonly deletions: Schema.optional<Schema.Int>;
        readonly diffStr: Schema.optional<Schema.String>;
        readonly oldStr: Schema.optional<Schema.String>;
        readonly newStr: Schema.optional<Schema.String>;
        readonly changes: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly operation: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly path: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly oldPath: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly fileType: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly mimeType: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"command_execution">;
        readonly input: Schema.String;
        readonly output: Schema.optional<Schema.String>;
        readonly outputOmitted: Schema.optional<Schema.Boolean>;
        readonly outputIndicatesFailure: Schema.optional<Schema.Boolean>;
        readonly exitCode: Schema.optional<Schema.Int>;
        readonly monitor: Schema.optional<Schema.Boolean>;
        readonly completionWake: Schema.optional<Schema.Literal<"always">>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"file_search">;
        readonly pattern: Schema.optional<Schema.String>;
        readonly results: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly fileName: Schema.NonEmptyString;
            readonly line: Schema.optional<Schema.Int>;
            readonly column: Schema.optional<Schema.Int>;
            readonly preview: Schema.optional<Schema.String>;
        }>>>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"web_search">;
        readonly patterns: Schema.optional<Schema.$Array<Schema.String>>;
        readonly results: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly title: Schema.optional<Schema.String>;
            readonly url: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly snippet: Schema.optional<Schema.String>;
        }>>>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"approval_request">;
        readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">;
        readonly requestKind: Schema.Literals<readonly ["command", "file-read", "file-change", "mcp-elicitation", "permission"]>;
        readonly prompt: Schema.optional<Schema.String>;
        readonly reason: Schema.optional<Schema.String>;
        readonly fullAccessOverride: Schema.optional<Schema.Literals<readonly ["ask_rule", "provider_check"]>>;
        readonly appName: Schema.optional<Schema.String>;
        readonly pushHooks: Schema.optional<Schema.Struct<{
            readonly branch: Schema.String;
            readonly files: Schema.$Array<Schema.String>;
            readonly commands: Schema.$Array<Schema.Struct<{
                readonly name: Schema.String;
                readonly command: Schema.String;
            }>>;
        }>>;
        readonly options: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly decision: Schema.Literals<readonly ["accept", "acceptForSession", "acceptAlways", "decline", "cancel"]>;
            readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly warning: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"checkpoint">;
        readonly checkpointId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CheckpointId">;
        readonly scopeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CheckpointScopeId">;
        readonly files: Schema.$Array<Schema.Struct<{
            readonly path: Schema.NonEmptyString;
            readonly kind: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly additions: Schema.Int;
            readonly deletions: Schema.Int;
        }>>;
        readonly filesTotal: Schema.optionalKey<Schema.Struct<{
            readonly count: Schema.Int;
            readonly additions: Schema.Int;
            readonly deletions: Schema.Int;
        }>>;
        readonly filesOmitted: Schema.optionalKey<Schema.Literal<true>>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"run_interrupt_request">;
        readonly message: Schema.String;
        readonly unresponsiveAt: Schema.optionalKey<Schema.DateTimeUtc>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"run_interrupt_result">;
        readonly message: Schema.String;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"system_notice">;
        readonly message: Schema.String;
        readonly level: Schema.optional<Schema.Literals<readonly ["info", "warning", "error"]>>;
        readonly mcpSignIn: Schema.optional<Schema.Struct<{
            readonly server: Schema.String;
            readonly requested: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"error">;
        readonly failure: Schema.Struct<{
            readonly class: Schema.Literals<readonly ["usage_limit", "provider_error", "transport_error", "permission_error", "validation_error", "unknown"]>;
            readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly code: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly retryable: Schema.NullOr<Schema.Boolean>;
            readonly resetAt: Schema.optional<Schema.NullOr<Schema.String>>;
            readonly verificationUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>;
        readonly retry: Schema.optional<Schema.Struct<{
            readonly attempt: Schema.Int;
            readonly maxAttempts: Schema.NullOr<Schema.Int>;
            readonly retryDelayMs: Schema.NullOr<Schema.Int>;
        }>>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"compaction">;
        readonly driver: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">>;
        readonly summary: Schema.optional<Schema.String>;
        readonly beforeTokenCount: Schema.optional<Schema.Int>;
        readonly afterTokenCount: Schema.optional<Schema.Int>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"handoff">;
        readonly contextHandoffId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ContextHandoffId">;
        readonly fromProviderThreadIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly toProviderThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
        readonly fromProviderInstanceIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
        readonly toProviderInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly fromModelSelections: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.Struct<{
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
            readonly options: Schema.optional<Schema.NullOr<Schema.Union<readonly [Schema.$Array<Schema.Struct<{
                readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
            }>>, Schema.decodeTo<Schema.$Array<Schema.Struct<{
                readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean]>;
            }>>, Schema.$Record<Schema.String, Schema.Unknown>, never, never>]>>>;
        }>, never, never>>>;
        readonly toModel: Schema.optional<Schema.String>;
        readonly strategy: Schema.Literals<readonly ["delta_since_target_last_seen", "fork_delta_summary", "full_thread_summary", "checkpoint_summary", "manual_context"]>;
        readonly summary: Schema.optional<Schema.String>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"fork">;
        readonly source: Schema.Union<readonly [Schema.Struct<{
            readonly type: Schema.Literal<"run">;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly runId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"node">;
            readonly nodeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"provider_thread">;
            readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
            readonly providerTurnId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        }>]>;
        readonly targetThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly providerThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"thread_created">;
        readonly targetThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly targetRunId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly targetProviderInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly targetModel: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"secret_request">;
        readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly reason: Schema.String;
        readonly url: Schema.optional<Schema.String>;
        readonly placeholder: Schema.optional<Schema.String>;
        readonly delivery: Schema.optional<Schema.Literal<"file">>;
        readonly fields: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly placeholder: Schema.optional<Schema.String>;
            readonly secret: Schema.optional<Schema.Boolean>;
        }>>>;
        readonly secretStatus: Schema.Literals<readonly ["pending", "saved", "declined", "cancelled"]>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"link_request">;
        readonly url: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly reason: Schema.String;
        readonly environmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
        readonly label: Schema.optional<Schema.String>;
        readonly hint: Schema.optional<Schema.String>;
        readonly requestedAccess: Schema.optional<Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>>;
        readonly linkStatus: Schema.Literals<readonly ["pending", "linked", "declined", "cancelled", "failed"]>;
        readonly linkedEnvironmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
        readonly linkedLabel: Schema.optional<Schema.String>;
        readonly linkedAccess: Schema.optional<Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>>;
        readonly failure: Schema.optional<Schema.String>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"feedback_request">;
        readonly preview: Schema.Struct<{
            readonly kind: Schema.Literals<readonly ["bug", "confusing", "missing_capability", "wrong_docs", "other"]>;
            readonly subject: Schema.String;
            readonly expected: Schema.String;
            readonly actual: Schema.String;
            readonly workaround: Schema.String;
            readonly trace: Schema.NullOr<Schema.Struct<{
                readonly turns: Schema.Int;
                readonly textTurns: Schema.Int;
                readonly truncated: Schema.Boolean;
                readonly entries: Schema.$Array<Schema.Struct<{
                    readonly turn: Schema.Int;
                    readonly type: Schema.Literals<readonly ["user", "assistant", "tool"]>;
                    readonly tool: Schema.optionalKey<Schema.String>;
                    readonly outcome: Schema.optionalKey<Schema.Literals<readonly ["ok", "error", "unfinished"]>>;
                    readonly durationMs: Schema.optionalKey<Schema.Int>;
                    readonly length: Schema.optionalKey<Schema.Int>;
                    readonly text: Schema.optionalKey<Schema.String>;
                }>>;
            }>>;
        }>;
        readonly conversationTrace: Schema.optionalKey<Schema.Struct<{
            readonly turns: Schema.Int;
            readonly textTurns: Schema.Int;
            readonly truncated: Schema.Boolean;
            readonly entries: Schema.$Array<Schema.Struct<{
                readonly turn: Schema.Int;
                readonly type: Schema.Literals<readonly ["user", "assistant", "tool"]>;
                readonly tool: Schema.optionalKey<Schema.String>;
                readonly outcome: Schema.optionalKey<Schema.Literals<readonly ["ok", "error", "unfinished"]>>;
                readonly durationMs: Schema.optionalKey<Schema.Int>;
                readonly length: Schema.optionalKey<Schema.Int>;
                readonly text: Schema.optionalKey<Schema.String>;
            }>>;
        }>>;
        readonly feedbackStatus: Schema.Literals<readonly ["pending", "sent", "declined", "cancelled"]>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"handoff_request">;
        readonly environmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
        readonly label: Schema.optional<Schema.String>;
        readonly projectId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
        readonly continuationPrompt: Schema.optional<Schema.String>;
        readonly handoffStatus: Schema.Literals<readonly ["pending", "accepted", "declined", "cancelled"]>;
        readonly acceptedEnvironmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
        readonly acceptedLabel: Schema.optional<Schema.String>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"subagent">;
        readonly subagentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly origin: Schema.Literals<readonly ["provider_native", "app_owned"]>;
        readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
        readonly providerInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly childThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly remoteChild: Schema.optional<Schema.Struct<{
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly label: Schema.String;
            readonly title: Schema.optional<Schema.String>;
            readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
            readonly stoppedThere: Schema.optional<Schema.Boolean>;
            readonly stopCount: Schema.optional<Schema.Int>;
        }>>;
        readonly prompt: Schema.String;
        readonly progress: Schema.optional<Schema.String>;
        readonly result: Schema.NullOr<Schema.String>;
        readonly promptOmitted: Schema.optionalKey<Schema.Literal<true>>;
        readonly resultOmitted: Schema.optionalKey<Schema.Literal<true>>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"dynamic_tool">;
        readonly toolName: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly viewedImagePath: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly input: Schema.Unknown;
        readonly output: Schema.optional<Schema.Unknown>;
        readonly outputOmitted: Schema.optional<Schema.Boolean>;
        readonly deferredWork: Schema.optionalKey<Schema.Struct<{
            readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly itemCount: Schema.Int;
            readonly lastOrdinal: Schema.Int;
            readonly deferredTurn: Schema.optionalKey<Schema.Literal<true>>;
        }>>;
        readonly toolNonExecutionKind: Schema.optional<Schema.String>;
        readonly toolSurface: Schema.optional<Schema.Literals<readonly ["browser", "computer"]>>;
        readonly toolIcon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
            readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>, Schema.TaggedStruct<"native-app", {
            readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>, Schema.TaggedStruct<"display-name", {
                readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
        }>, Schema.TaggedStruct<"themed-logo", {
            readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>]>>;
        readonly toolSource: Schema.optional<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly kind: Schema.Literals<readonly ["browser", "computer", "integration"]>;
            readonly icon: Schema.optional<Schema.Union<readonly [Schema.TaggedStruct<"website", {
                readonly pageUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly faviconUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly faviconUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>, Schema.TaggedStruct<"native-app", {
                readonly app: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
                    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>, Schema.TaggedStruct<"display-name", {
                    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>]>;
            }>, Schema.TaggedStruct<"themed-logo", {
                readonly logoUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logoUrlDark: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>]>>;
        }>>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">>;
        readonly providerThreadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">>;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeItemRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly parentItemId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly ordinal: Schema.Int;
        readonly status: Schema.Literals<readonly ["idle", "pending", "running", "waiting", "completed", "failed", "cancelled", "interrupted"]>;
        readonly title: Schema.NullOr<Schema.String>;
        readonly startedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly completedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly updatedAt: Schema.DateTimeUtc;
    }>]>;
    /** Persist recovered activity independently of a run subscription. */
    readonly sessionScoped: Schema.optional<Schema.Boolean>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"steer.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly runId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">;
    readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
    readonly status: Schema.Literals<readonly ["pending", "completed", "cancelled"]>;
    /** Acceptance arrived before the provider emitted the reply to the steer. */
    readonly atPromptStart: Schema.optional<Schema.Literal<true>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"background_work.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerTurnId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">;
    readonly pending: Schema.Boolean;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"background_work.lost">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly tasks: Schema.$Array<Schema.Union<readonly [Schema.Struct<{
        readonly kind: Schema.Literal<"subagent">;
        readonly providerInstanceId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
        readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"command">;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"monitor">;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"background_task">;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>, Schema.decodeTo<Schema.Union<readonly [Schema.Struct<{
        readonly kind: Schema.Literal<"subagent">;
        readonly providerInstanceId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
        readonly childThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"command">;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"monitor">;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"background_task">;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>]>, Schema.Struct<{
        readonly kind: Schema.optional<Schema.String>;
        readonly command: Schema.optional<Schema.String>;
        readonly itemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
        readonly sourceThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        readonly taskId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly parentTaskId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly nativeItemId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly runId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly awaited: Schema.optional<Schema.Literal<true>>;
        readonly needsUserAction: Schema.optional<Schema.Literal<true>>;
        readonly needsUserActionAt: Schema.optional<Schema.String>;
    }>, never, never>]>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"command_output.delta">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly itemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
    readonly chunk: Schema.String;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"prompt_suggestion.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly runId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">;
    readonly text: Schema.String;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"runtime_request.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    readonly runtimeRequest: Schema.Struct<{
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">;
        readonly nodeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly providerTurnId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">>;
        readonly nativeRequestRef: Schema.NullOr<Schema.Struct<{
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            readonly nativeId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly strength: Schema.Literals<readonly ["strong", "weak", "none"]>;
            readonly fingerprint: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly ordinal: Schema.optional<Schema.Int>;
        }>>;
        readonly kind: Schema.Union<readonly [Schema.Literals<readonly ["command", "file-read", "file-change", "mcp-elicitation", "permission"]>, Schema.Literals<readonly ["dynamic_tool_call", "user_input", "auth_refresh"]>]>;
        readonly status: Schema.Literals<readonly ["pending", "resolved", "expired", "cancelled"]>;
        readonly responseCapability: Schema.Union<readonly [Schema.Struct<{
            readonly type: Schema.Literal<"live">;
            readonly providerSessionId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderSessionId">;
            readonly supportsFeedback: Schema.optional<Schema.Boolean>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"message">;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"not_resumable">;
            readonly reason: Schema.String;
        }>]>;
        readonly createdAt: Schema.DateTimeUtc;
        readonly resolvedAt: Schema.NullOr<Schema.DateTimeUtc>;
        readonly decision: Schema.optional<Schema.Literals<readonly ["accept", "acceptForSession", "acceptAlways", "decline", "cancel"]>>;
        readonly feedback: Schema.optional<Schema.String>;
        readonly answers: Schema.optional<Schema.$Record<Schema.String, Schema.Unknown>>;
    }>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"plan.updated">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly plan: Schema.Union<readonly [Schema.Struct<{
        readonly kind: Schema.Literal<"proposed_plan">;
        readonly markdown: Schema.String;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "PlanId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly status: Schema.Literals<readonly ["draft", "active", "completed", "superseded"]>;
        readonly detailInTurnItem: Schema.optional<Schema.Literal<true>>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"todo_list">;
        readonly steps: Schema.$Array<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly text: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly status: Schema.Literals<readonly ["pending", "running", "completed"]>;
            readonly durationAnchorAt: Schema.optional<Schema.String>;
            readonly durationMs: Schema.optional<Schema.Int>;
        }>>;
        readonly explanation: Schema.optional<Schema.String>;
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "PlanId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly runId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">>;
        readonly nodeId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "NodeId">;
        readonly status: Schema.Literals<readonly ["draft", "active", "completed", "superseded"]>;
        readonly detailInTurnItem: Schema.optional<Schema.Literal<true>>;
    }>]>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"turn.terminal">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly providerTurnId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">;
    readonly runOrdinal: Schema.Int;
    readonly status: Schema.Literals<readonly ["completed", "interrupted", "cancelled"]>;
    readonly failure: Schema.Null;
    readonly reason: Schema.optional<Schema.String>;
    readonly threadDisposition: Schema.Literals<readonly ["reusable", "broken"]>;
    /** The provider dropped this turn's request before persisting it to native history. */
    readonly promptDropped: Schema.optional<Schema.Literal<true>>;
    readonly retainedRuntimeRequestIds: Schema.optional<Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"turn.terminal">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly providerTurnId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">;
    readonly runOrdinal: Schema.Int;
    readonly failureItemOrdinal: Schema.Int;
    /** The row the failure lands on; defaults to the turn's `terminal-failure` row. */
    readonly failureItemId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">>;
    readonly status: Schema.Literal<"failed">;
    readonly failure: Schema.Struct<{
        readonly class: Schema.Literals<readonly ["usage_limit", "provider_error", "transport_error", "permission_error", "validation_error", "unknown"]>;
        readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly code: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly retryable: Schema.NullOr<Schema.Boolean>;
        readonly resetAt: Schema.optional<Schema.NullOr<Schema.String>>;
        readonly verificationUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    readonly retry: Schema.optional<Schema.Struct<{
        readonly attempt: Schema.Int;
        readonly maxAttempts: Schema.NullOr<Schema.Int>;
        readonly retryDelayMs: Schema.NullOr<Schema.Int>;
    }>>;
    readonly retryStartedAt: Schema.optional<Schema.DateTimeUtc>;
    readonly threadDisposition: Schema.Literals<readonly ["reusable", "broken"]>;
    /** The provider dropped this turn's request before persisting it to native history. */
    readonly promptDropped: Schema.optional<Schema.Literal<true>>;
    /** Child turns outlive root failure and report their own terminals; otherwise open children settle. */
    readonly childTurnsContinue: Schema.optional<Schema.Literal<true>>;
    readonly retainedRuntimeRequestIds: Schema.optional<Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">>>;
}>]>;
export type ProviderAdapterV2Event = typeof ProviderAdapterV2Event.Type;
declare const ProviderAdapterCapabilitiesError_base: Schema.Class<ProviderAdapterCapabilitiesError, Schema.TaggedStruct<"ProviderAdapterCapabilitiesError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterCapabilitiesError extends ProviderAdapterCapabilitiesError_base {
    get message(): string;
}
declare const ProviderAdapterOpenSessionError_base: Schema.Class<ProviderAdapterOpenSessionError, Schema.TaggedStruct<"ProviderAdapterOpenSessionError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerSessionId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderSessionId">;
    readonly requiresSignIn: Schema.optional<Schema.Literal<true>>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterOpenSessionError extends ProviderAdapterOpenSessionError_base {
    get message(): string;
}
declare const ProviderAdapterCloseSessionError_base: Schema.Class<ProviderAdapterCloseSessionError, Schema.TaggedStruct<"ProviderAdapterCloseSessionError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerSessionId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderSessionId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterCloseSessionError extends ProviderAdapterCloseSessionError_base {
    get message(): string;
}
declare const ProviderAdapterResumeThreadError_base: Schema.Class<ProviderAdapterResumeThreadError, Schema.TaggedStruct<"ProviderAdapterResumeThreadError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerSessionId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderSessionId">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterResumeThreadError extends ProviderAdapterResumeThreadError_base {
    get message(): string;
}
declare const ProviderAdapterThreadInUseError_base: Schema.Class<ProviderAdapterThreadInUseError, Schema.TaggedStruct<"ProviderAdapterThreadInUseError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly detail: Schema.String;
    readonly cause: Schema.Defect;
}>, import("effect/Cause").YieldableError>;
/**
 * The native thread is live in another process that owns its writes. Starting
 * a replacement would split the conversation, so callers must not fall back.
 */
export declare class ProviderAdapterThreadInUseError extends ProviderAdapterThreadInUseError_base {
    get message(): string;
}
declare const ProviderResumeUnsupportedError_base: Schema.Class<ProviderResumeUnsupportedError, Schema.TaggedStruct<"ProviderResumeUnsupportedError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
}>, import("effect/Cause").YieldableError>;
/**
 * The user sent `/compact` to a driver whose session has no native compaction.
 */
export declare class ProviderResumeUnsupportedError extends ProviderResumeUnsupportedError_base {
    get message(): string;
}
declare const ProviderCompactionUnsupportedError_base: Schema.Class<ProviderCompactionUnsupportedError, Schema.TaggedStruct<"ProviderCompactionUnsupportedError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderCompactionUnsupportedError extends ProviderCompactionUnsupportedError_base {
    get message(): string;
}
declare const ProviderAdapterEnsureThreadError_base: Schema.Class<ProviderAdapterEnsureThreadError, Schema.TaggedStruct<"ProviderAdapterEnsureThreadError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterEnsureThreadError extends ProviderAdapterEnsureThreadError_base {
    get message(): string;
}
declare const ProviderAdapterReadThreadSnapshotError_base: Schema.Class<ProviderAdapterReadThreadSnapshotError, Schema.TaggedStruct<"ProviderAdapterReadThreadSnapshotError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterReadThreadSnapshotError extends ProviderAdapterReadThreadSnapshotError_base {
    get message(): string;
}
declare const ProviderAdapterRollbackThreadError_base: Schema.Class<ProviderAdapterRollbackThreadError, Schema.TaggedStruct<"ProviderAdapterRollbackThreadError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly checkpointId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "CheckpointId">>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterRollbackThreadError extends ProviderAdapterRollbackThreadError_base {
    get message(): string;
}
declare const ProviderAdapterForkThreadError_base: Schema.Class<ProviderAdapterForkThreadError, Schema.TaggedStruct<"ProviderAdapterForkThreadError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterForkThreadError extends ProviderAdapterForkThreadError_base {
    get message(): string;
}
declare const ProviderAdapterTurnStartError_base: Schema.Class<ProviderAdapterTurnStartError, Schema.TaggedStruct<"ProviderAdapterTurnStartError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly runId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RunId">;
    readonly cause: Schema.optional<Schema.Defect>;
    /** The agent received no part of the turn, so context staged for it is still unsent. */
    readonly refusedBeforePrompt: Schema.optional<Schema.Boolean>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterTurnStartError extends ProviderAdapterTurnStartError_base {
    get message(): string;
}
declare const ProviderAdapterSteerRunUnsupportedError_base: Schema.Class<ProviderAdapterSteerRunUnsupportedError, Schema.TaggedStruct<"ProviderAdapterSteerRunUnsupportedError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterSteerRunUnsupportedError extends ProviderAdapterSteerRunUnsupportedError_base {
    get message(): string;
}
declare const ProviderAdapterSteerDeclinedError_base: Schema.Class<ProviderAdapterSteerDeclinedError, Schema.TaggedStruct<"ProviderAdapterSteerDeclinedError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly providerTurnId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterSteerDeclinedError extends ProviderAdapterSteerDeclinedError_base {
}
declare const ProviderAdapterSteerRunError_base: Schema.Class<ProviderAdapterSteerRunError, Schema.TaggedStruct<"ProviderAdapterSteerRunError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly providerTurnId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterSteerRunError extends ProviderAdapterSteerRunError_base {
    get message(): string;
}
declare const ProviderAdapterInterruptError_base: Schema.Class<ProviderAdapterInterruptError, Schema.TaggedStruct<"ProviderAdapterInterruptError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly providerTurnId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterInterruptError extends ProviderAdapterInterruptError_base {
    get message(): string;
}
declare const ProviderAdapterInterruptTimeoutError_base: Schema.Class<ProviderAdapterInterruptTimeoutError, Schema.TaggedStruct<"ProviderAdapterInterruptTimeoutError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerThreadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderThreadId">;
    readonly providerTurnId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderTurnId">;
    readonly timeoutMs: Schema.Number;
}>, import("effect/Cause").YieldableError>;
/** The provider did not confirm a stop in time; its processes may still be running. */
export declare class ProviderAdapterInterruptTimeoutError extends ProviderAdapterInterruptTimeoutError_base {
    get message(): string;
}
declare const ProviderAdapterRuntimeRequestResponseError_base: Schema.Class<ProviderAdapterRuntimeRequestResponseError, Schema.TaggedStruct<"ProviderAdapterRuntimeRequestResponseError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly requestId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "RuntimeRequestId">;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterRuntimeRequestResponseError extends ProviderAdapterRuntimeRequestResponseError_base {
    get message(): string;
}
declare const ProviderAdapterEventStreamError_base: Schema.Class<ProviderAdapterEventStreamError, Schema.TaggedStruct<"ProviderAdapterEventStreamError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly providerSessionId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderSessionId">;
    /** Set when T3 closed the session because this thread detached from it, not the provider. */
    readonly detachedThreadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    /** Set when T3 raised this itself; unset when the adapter reported its runtime failing. */
    readonly raisedByT3: Schema.optional<Schema.Boolean>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterEventStreamError extends ProviderAdapterEventStreamError_base {
    get message(): string;
}
declare const ProviderAdapterFailureReason: Schema.Literals<readonly ["previous_turn_active", "attachment_unreadable"]>;
export type ProviderAdapterFailureReason = typeof ProviderAdapterFailureReason.Type;
declare const ProviderAdapterProtocolError_base: Schema.Class<ProviderAdapterProtocolError, Schema.TaggedStruct<"ProviderAdapterProtocolError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly detail: Schema.String;
    readonly reason: Schema.optional<Schema.Literals<readonly ["previous_turn_active", "attachment_unreadable"]>>;
    readonly cause: Schema.optional<Schema.Defect>;
    readonly payload: Schema.optional<Schema.Unknown>;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterProtocolError extends ProviderAdapterProtocolError_base {
    get message(): string;
}
declare const ProviderAdapterSessionStoppedError_base: Schema.Class<ProviderAdapterSessionStoppedError, Schema.TaggedStruct<"ProviderAdapterSessionStoppedError", {
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
}>, import("effect/Cause").YieldableError>;
export declare class ProviderAdapterSessionStoppedError extends ProviderAdapterSessionStoppedError_base {
    get message(): string;
}
export declare const ProviderAdapterV2Error: Schema.Union<readonly [typeof ProviderAdapterCapabilitiesError, typeof ProviderAdapterOpenSessionError, typeof ProviderAdapterCloseSessionError, typeof ProviderAdapterResumeThreadError, typeof ProviderAdapterThreadInUseError, typeof ProviderAdapterEnsureThreadError, typeof ProviderAdapterReadThreadSnapshotError, typeof ProviderAdapterRollbackThreadError, typeof ProviderAdapterForkThreadError, typeof ProviderAdapterTurnStartError, typeof ProviderResumeUnsupportedError, typeof ProviderAdapterSteerRunUnsupportedError, typeof ProviderAdapterSteerRunError, typeof ProviderAdapterSteerDeclinedError, typeof ProviderAdapterInterruptError, typeof ProviderAdapterInterruptTimeoutError, typeof ProviderAdapterRuntimeRequestResponseError, typeof ProviderAdapterEventStreamError, typeof ProviderAdapterProtocolError, typeof ProviderAdapterSessionStoppedError]>;
export type ProviderAdapterV2Error = typeof ProviderAdapterV2Error.Type;
export interface ProviderAdapterV2OpenSessionInput {
    readonly threadId: ThreadId;
    readonly providerSessionId: ProviderSessionId;
    readonly modelSelection: ModelSelection;
    readonly runtimePolicy: ProviderAdapterV2RuntimePolicy;
    /** Labs flag, read live: emit `prompt_suggestion.updated` after completed turns, where the provider can. */
    readonly promptSuggestions?: Effect.Effect<boolean>;
    readonly resumeFromSession?: OrchestrationV2ProviderSession;
    readonly initialNativeThreadId?: string;
    readonly initialProviderItemIdentityVersion?: 2;
}
export interface ProviderAdapterV2EnsureThreadInput {
    readonly threadId: ThreadId;
    readonly title?: string;
    readonly modelSelection: ModelSelection;
    readonly runtimePolicy: ProviderAdapterV2RuntimePolicy;
    readonly providerSessionId?: ProviderSessionId;
    readonly existingProviderThread?: OrchestrationV2ProviderThread;
    readonly forceNewNativeThread?: boolean;
}
export interface ProviderAdapterV2TurnInput {
    readonly agentFeedback?: AgentFeedbackMode;
    readonly appThread: OrchestrationV2AppThread;
    readonly threadId: ThreadId;
    readonly runId: RunId;
    readonly runOrdinal: number;
    readonly nativeThreadHasTurns?: boolean;
    readonly providerTurnOrdinal: number;
    readonly restartContinuationOfRunId?: RunId;
    readonly resume?: true;
    readonly attemptId: RunAttemptId;
    readonly rootNodeId: NodeId;
    readonly providerThread: OrchestrationV2ProviderThread;
    readonly message: ProviderAdapterV2TurnMessage;
    /** Leading characters of `message.text` that are inline handoff context, not the user's words. */
    readonly inlineContextLength?: number;
    readonly modelSelection: ModelSelection;
    readonly runtimePolicy: ProviderAdapterV2RuntimePolicy;
    readonly appContext?: ReadonlyArray<{
        readonly key: string;
        readonly text: string;
        /** ISO time the note was last set, so a resent note reads as earlier state, not news. */
        readonly updatedAt?: string;
    }>;
}
export type ProviderAdapterV2ResumeTurnInput = Omit<ProviderAdapterV2TurnInput, "message" | "resume"> & {
    readonly messageId: MessageId;
};
export declare function resumeTurnInput(input: ProviderAdapterV2ResumeTurnInput): ProviderAdapterV2TurnInput;
export interface ProviderAdapterV2SteerInput {
    readonly threadId: ThreadId;
    readonly runId: RunId;
    readonly providerThread: OrchestrationV2ProviderThread;
    readonly providerTurnId: ProviderTurnId;
    readonly message: ProviderAdapterV2TurnMessage;
    /** The selection sent with the message when it differs from the running turn's. */
    readonly modelSelection?: ModelSelection;
    /** The thread's MCP app notes; the adapter sends those the agent has not seen yet. */
    readonly appContext?: ProviderAdapterV2TurnInput["appContext"];
}
export interface ProviderAdapterV2InterruptInput {
    readonly providerThread: OrchestrationV2ProviderThread;
    readonly providerTurnId: ProviderTurnId;
    readonly requestRuntimeRestart?: boolean;
}
export interface ProviderAdapterV2RuntimeRequestResponseInput {
    readonly requestId: RuntimeRequestId;
    readonly decision?: ProviderApprovalDecision;
    readonly feedback?: string;
    readonly answers?: ProviderUserInputAnswers;
}
export interface ProviderAdapterV2ThreadSnapshot {
    readonly providerThread: OrchestrationV2ProviderThread;
    readonly messages: ReadonlyArray<OrchestrationV2ConversationMessage>;
    /** Ids in `messages` that hold the agent's reasoning, not its reply. */
    readonly reasoningMessageIds?: ReadonlyArray<OrchestrationV2ConversationMessage["id"]>;
    readonly runtimeRequests: ReadonlyArray<OrchestrationV2RuntimeRequest>;
    readonly providerPayload?: unknown;
}
export interface ProviderAdapterV2ReadThreadSnapshotInput {
    readonly providerThread: OrchestrationV2ProviderThread;
}
export type ProviderAdapterV2RollbackTarget = {
    readonly type: "thread_start";
    readonly checkpointId: CheckpointId;
    readonly appRunOrdinal: 0;
} | {
    readonly type: "provider_turn";
    readonly checkpointId: CheckpointId;
    readonly appRunOrdinal: number;
    readonly providerTurn: OrchestrationV2ProviderTurn;
    readonly message?: Pick<OrchestrationV2ConversationMessage, "role" | "text" | "attachments">;
};
export interface ProviderAdapterV2RollbackThreadInput {
    readonly providerThread: OrchestrationV2ProviderThread;
    readonly target: ProviderAdapterV2RollbackTarget;
    readonly providerThreadTurns: ReadonlyArray<OrchestrationV2ProviderTurn>;
}
export interface ProviderAdapterV2ForkThreadInput {
    readonly sourceProviderThread: OrchestrationV2ProviderThread;
    readonly sourceProviderTurns?: ReadonlyArray<OrchestrationV2ProviderTurn>;
    readonly providerTurnId?: ProviderTurnId;
    /** The message that started the run `providerTurnId` belongs to. */
    readonly message?: Pick<OrchestrationV2ConversationMessage, "role" | "text" | "attachments">;
    readonly targetThreadId: ThreadId;
    readonly ownerNodeId?: NodeId;
    readonly modelSelection?: ModelSelection;
    readonly runtimePolicy?: ProviderAdapterV2RuntimePolicy;
}
export interface ProviderAdapterV2EventSubscription {
    readonly events: Stream.Stream<ProviderAdapterV2Event, ProviderAdapterV2Error>;
    readonly close: Effect.Effect<void>;
}
export interface ProviderAdapterV2HistoricalContext {
    readonly messages: ReadonlyArray<OrchestrationV2HistoricalMessage>;
    readonly context: string;
}
export interface ProviderAdapterV2McpTool {
    readonly name: string;
    readonly inputSchema: unknown;
    readonly _meta?: unknown;
    readonly annotations?: unknown;
}
export interface ProviderAdapterV2McpCallToolResult {
    readonly content: ReadonlyArray<unknown>;
    readonly structuredContent?: unknown;
    readonly isError?: boolean;
    readonly _meta?: unknown;
}
export interface ProviderAdapterV2McpApps {
    readonly listTools: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly server: string;
    }) => Effect.Effect<ReadonlyArray<ProviderAdapterV2McpTool>, ProviderAdapterV2Error>;
    readonly callTool: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly server: string;
        readonly tool: string;
        readonly arguments: Record<string, unknown>;
    }) => Effect.Effect<ProviderAdapterV2McpCallToolResult, ProviderAdapterV2Error>;
    readonly readResource: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly server: string;
        readonly uri: string;
    }) => Effect.Effect<{
        readonly contents: ReadonlyArray<unknown>;
    }, ProviderAdapterV2Error>;
}
/**
 * Signs one of the session's MCP servers in. `start` returns the page to approve
 * on; `complete` takes the address the browser was sent back to afterwards,
 * usually a localhost page that may sit on another machine, and finishes here.
 */
export interface ProviderAdapterV2McpSignIn {
    readonly start: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly server: string;
    }) => Effect.Effect<{
        readonly authorizationUrl: string | null;
    }, ProviderMcpSignInError | ProviderAdapterV2Error>;
    readonly complete: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly server: string;
        readonly callbackUrl: string;
    }) => Effect.Effect<void, ProviderMcpSignInError | ProviderAdapterV2Error>;
    /**
     * Connects a server again in the live session, after T3 signed it in for the gateway. A
     * provider without it reopens the session instead.
     */
    readonly reconnect?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly server: string;
    }) => Effect.Effect<void, ProviderMcpSignInError | ProviderAdapterV2Error>;
}
export type ProviderAdapterV2SubagentOutcome = {
    readonly status: "completed" | "failed" | "cancelled";
    readonly completedAt: NonNullable<OrchestrationV2Subagent["completedAt"]>;
    readonly result: OrchestrationV2Subagent["result"];
};
export interface ProviderAdapterV2SessionRuntime {
    readonly instanceId: ProviderInstanceId;
    readonly driver: ProviderDriverKind;
    readonly providerSessionId: ProviderSessionId;
    readonly providerSession: OrchestrationV2ProviderSession;
    /** False keeps conversations alive when the provider cannot restore them after a restart. */
    readonly canResumeAfterRestart?: boolean;
    /** Registry-owned generation admission. Existing active turns remain usable after retirement. */
    readonly acceptingTurns?: Effect.Effect<boolean>;
    /** How long an idle session stays open, when the provider does useful work while idle. */
    readonly idleTimeoutMs?: number;
    readonly events: Stream.Stream<ProviderAdapterV2Event, ProviderAdapterV2Error>;
    /** Manager runtimes broadcast independent subscriptions; adapters may expose only a single-consumer stream. */
    readonly subscribeEvents?: Effect.Effect<ProviderAdapterV2EventSubscription>;
    readonly hasPendingBackgroundWork?: Effect.Effect<boolean>;
    /** Root-subscription probe; replacement checks opt in to subagents owned by the live process. */
    readonly hasPendingBackgroundWorkForThread?: (providerThread: OrchestrationV2ProviderThread, options?: {
        readonly includeSubagents?: boolean;
    }) => Effect.Effect<boolean>;
    /**
     * Set only if all session background tasks and tool calls end with its process. Releasing the
     * session then clears its task roster and interrupts its open tool calls; otherwise threads
     * must keep Waiting.
     */
    readonly backgroundTasksEndWithProcess?: true;
    readonly getModelContextWindow?: (modelSelection: ModelSelection, cwd?: string | null) => number | undefined;
    readonly canReuseContextUsage?: (previous: ModelSelection, next: ModelSelection) => boolean;
    /**
     * False when the native session no longer holds a cancelled turn's request. Set only by
     * providers that can drop one, so a turn a restart cut off is settled like a Stop.
     */
    readonly nativeTurnKept?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly nativeTurnId: string;
    }) => Effect.Effect<boolean, ProviderAdapterV2Error>;
    /** Excludes turn-scoped options from native thread load matching. */
    readonly normalizeThreadLoadModelSelection?: (selection: ModelSelection) => ModelSelection;
    readonly ensureThread: (input: ProviderAdapterV2EnsureThreadInput) => Effect.Effect<OrchestrationV2ProviderThread, ProviderAdapterV2Error>;
    readonly resumeThread: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly threadId?: ThreadId;
        readonly modelSelection?: ModelSelection;
        readonly runtimePolicy?: ProviderAdapterV2RuntimePolicy;
        /** The native session is the only copy of the thread's imported history: fail when it is gone. */
        readonly importedNativeSession?: boolean;
    }) => Effect.Effect<OrchestrationV2ProviderThread, ProviderAdapterV2Error>;
    /** False means the native protocol explicitly does not support history injection. */
    readonly injectHistory?: (input: ProviderAdapterV2HistoricalContext & {
        readonly providerThread: OrchestrationV2ProviderThread;
    }) => Effect.Effect<boolean, ProviderAdapterV2Error>;
    readonly startTurn: (input: ProviderAdapterV2TurnInput) => Effect.Effect<void, ProviderAdapterV2Error>;
    readonly resumeTurn?: (input: ProviderAdapterV2ResumeTurnInput) => Effect.Effect<void, ProviderAdapterV2Error>;
    readonly compactThread?: (input: ProviderAdapterV2TurnInput) => Effect.Effect<void, ProviderAdapterV2Error>;
    readonly steerTurn: (input: ProviderAdapterV2SteerInput) => Effect.Effect<void, ProviderAdapterV2Error>;
    /** Applies a thread's new selection to its running process where the provider can; otherwise it waits for the next turn. */
    readonly applyModelSelection?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly modelSelection: ModelSelection;
    }) => Effect.Effect<void, ProviderAdapterV2Error>;
    /** Renames the provider's native session while its process is running; otherwise the next turn does. */
    readonly applyThreadTitle?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly title: string;
    }) => Effect.Effect<void, ProviderAdapterV2Error>;
    readonly stopTask?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly taskId: string;
    }) => Effect.Effect<void, ProviderAdapterV2Error>;
    /**
     * Marks or unmarks background tasks the agent will resume from, using the ids the agent saw.
     * Ids not running on this provider thread come back unmatched and change nothing. Each mark
     * replaces the last, so `needsUserAction` is set only while `awaited` is, and a plain mark clears it.
     */
    readonly awaitBackgroundTasks?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly taskIds: ReadonlyArray<string>;
        readonly awaited: boolean;
        /** Only a person can end this work, so the thread asks for input instead of showing Working. */
        readonly needsUserAction?: boolean;
    }) => Effect.Effect<{
        readonly matched: ReadonlyArray<string>;
    }, ProviderAdapterV2Error>;
    /**
     * Set when an awaited task holds the provider turn open, so the run stays active and the
     * thread cannot leave Working. Marks with `needsUserAction` are then refused.
     */
    readonly holdsTurnForBackgroundWait?: true;
    readonly interruptTurn: (input: ProviderAdapterV2InterruptInput) => Effect.Effect<void, ProviderAdapterV2Error>;
    readonly stopSubagent?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly nativeTaskId: string;
        /** A delayed Stop must not interrupt a task resumed after this request. */
        readonly requestedAt?: NonNullable<OrchestrationV2Subagent["startedAt"]>;
    }) => Effect.Effect<void | ProviderAdapterV2SubagentOutcome, ProviderAdapterV2Error>;
    readonly unloadThread?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        /** Wait for native unload before another runtime takes over this thread. */
        readonly awaitClosed?: boolean;
        /** Also hide it from the provider's own clients where it can; resuming it must restore it. */
        readonly archive?: boolean;
    }) => Effect.Effect<void, ProviderAdapterV2Error>;
    readonly respondToRuntimeRequest: (input: ProviderAdapterV2RuntimeRequestResponseInput) => Effect.Effect<void, ProviderAdapterV2Error>;
    readonly readThreadSnapshot: (input: ProviderAdapterV2ReadThreadSnapshotInput) => Effect.Effect<ProviderAdapterV2ThreadSnapshot, ProviderAdapterV2Error>;
    readonly uploadFeedback?: (input: {
        readonly providerThread: OrchestrationV2ProviderThread;
        readonly reason?: string;
    }) => Effect.Effect<{
        readonly feedbackId: string;
    }, ProviderAdapterV2Error>;
    /** Absent means non-interactive apps with plain tool rows. */
    readonly mcpApps?: ProviderAdapterV2McpApps;
    /** Absent when the agent has no way to sign an MCP server in. */
    readonly mcpSignIn?: ProviderAdapterV2McpSignIn;
    readonly rollbackThread: (input: ProviderAdapterV2RollbackThreadInput) => Effect.Effect<ProviderAdapterV2ThreadSnapshot, ProviderAdapterV2Error>;
    readonly forkThread: (input: ProviderAdapterV2ForkThreadInput) => Effect.Effect<OrchestrationV2ProviderThread, ProviderAdapterV2Error>;
}
declare const ProviderAdapterV2_base: Context.ServiceClass<ProviderAdapterV2, "@t3tools/provider-core/server/ProviderAdapter/ProviderAdapterV2", {
    readonly instanceId: ProviderInstanceId;
    readonly driver: ProviderDriverKind;
    /**
     * Set when `openSession` rates the version the runtime reports at its handshake. The host then
     * skips its own check, which only knows the version from the last status probe.
     */
    readonly checksVersionAtHandshake?: boolean;
    /**
     * Completes once the provider instance behind this adapter is torn down (settings change,
     * disable, removal). Sessions it opened are dead from then on and must not be reused.
     */
    readonly retired?: Effect.Effect<void>;
    readonly getCapabilities: () => Effect.Effect<OrchestrationV2ProviderCapabilities, ProviderAdapterV2Error>;
    readonly planSelectionTransition: (input: ProviderSelectionTransitionInput) => Effect.Effect<ProviderSelectionTransitionPlan, ProviderAdapterV2Error>;
    /**
     * True when `steerTurn` on the provider thread's running turn would decline this text, so
     * promoting it can only run it next. Runs inside a command decision, so it must not do I/O.
     */
    readonly needsOwnTurn?: (input: {
        readonly text: string;
        readonly providerThreadId: ProviderThreadId;
    }) => Effect.Effect<boolean>;
    readonly openSession: (input: ProviderAdapterV2OpenSessionInput) => Effect.Effect<ProviderAdapterV2SessionRuntime, ProviderAdapterV2Error, Scope.Scope>;
}>;
export declare class ProviderAdapterV2 extends ProviderAdapterV2_base {
}
export {};
