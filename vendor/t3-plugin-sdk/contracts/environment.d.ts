import * as Schema from "effect/Schema";
export declare const ORCHESTRATION_PROTOCOL_VERSION = 2;
export declare const ORCHESTRATION_PROTOCOL_VERSION_TEXT = "2";
export declare const ORCHESTRATION_PROTOCOL_QUERY_PARAM = "orchestrationProtocol";
export declare const ORCHESTRATION_PROTOCOL_HEADER = "x-t3-orchestration-protocol";
/** Wire shapes a client understands, comma-separated; a client that omits one gets the older shape. */
export declare const CLIENT_CAPABILITIES_QUERY_PARAM = "clientCapabilities";
/** Secret fields may hold a secret provider reference instead of a string. */
export declare const SETTINGS_SECRET_REFERENCES_CAPABILITY = "settingsSecretReferences";
/** Usage limit sources may be of kind "http", not only "cliproxy". */
export declare const HTTP_USAGE_LIMIT_SOURCES_CAPABILITY = "httpUsageLimitSources";
export declare const ExecutionEnvironmentPlatformOs: Schema.Literals<readonly ["darwin", "linux", "windows", "unknown"]>;
export type ExecutionEnvironmentPlatformOs = typeof ExecutionEnvironmentPlatformOs.Type;
export declare const ExecutionEnvironmentPlatformArch: Schema.Literals<readonly ["arm64", "x64", "other"]>;
export type ExecutionEnvironmentPlatformArch = typeof ExecutionEnvironmentPlatformArch.Type;
export declare const ENVIRONMENT_MACHINE_KINDS: readonly ["server", "cloud", "linux", "desktop", "laptop", "mac-mini", "mac-studio"];
export declare const EnvironmentMachineKind: Schema.Literals<readonly ["server", "cloud", "linux", "desktop", "laptop", "mac-mini", "mac-studio"]>;
export type EnvironmentMachineKind = typeof EnvironmentMachineKind.Type;
export declare const isEnvironmentMachineKind: <I>(input: I) => input is I & ("desktop" | "server" | "linux" | "cloud" | "laptop" | "mac-mini" | "mac-studio");
export declare const ENVIRONMENT_NAME_MAX_LENGTH = 64;
/** The name a server gives itself in settings; empty means its machine name. */
export declare const EnvironmentName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export declare const ExecutionEnvironmentPlatform: Schema.Struct<{
    readonly os: Schema.Literals<readonly ["darwin", "linux", "windows", "unknown"]>;
    readonly arch: Schema.Literals<readonly ["arm64", "x64", "other"]>;
    readonly machine: Schema.decodeTo<Schema.optionalKey<Schema.UndefinedOr<Schema.Literals<readonly ["server", "cloud", "linux", "desktop", "laptop", "mac-mini", "mac-studio"]>>>, Schema.optionalKey<Schema.Unknown>, never, never>;
}>;
export declare const ThreadEnvMode: Schema.Literals<readonly ["local", "worktree"]>;
export type ThreadEnvMode = typeof ThreadEnvMode.Type;
export declare const WorktreeSubmodules: Schema.Literals<readonly ["recursive", "top-level", "none"]>;
export type WorktreeSubmodules = typeof WorktreeSubmodules.Type;
export type ExecutionEnvironmentPlatform = typeof ExecutionEnvironmentPlatform.Type;
export declare const ServerSelfUpdateMethod: Schema.Literals<readonly ["boot-service", "respawn", "desktop-app"]>;
export type ServerSelfUpdateMethod = typeof ServerSelfUpdateMethod.Type;
export declare const ServerInstallation: Schema.Union<readonly [Schema.Struct<{
    readonly kind: Schema.Literals<readonly ["npx", "pnpm-dlx", "bunx"]>;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"npm-global">;
    readonly prefix: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"t3-launcher">;
    readonly launcher: Schema.String;
    readonly baseDir: Schema.String;
}>]>;
export type ServerInstallation = typeof ServerInstallation.Type;
export declare const ServerSelfUpdateCapability: Schema.Literals<readonly ["boot-service", "respawn", "desktop-managed"]>;
export type ServerSelfUpdateCapability = typeof ServerSelfUpdateCapability.Type;
export declare const ExecutionEnvironmentCapabilities: Schema.Struct<{
    readonly repositoryIdentity: Schema.withDecodingDefault<Schema.Boolean, never>;
    readonly connectionProbe: Schema.optionalKey<Schema.Boolean>;
    /** A DPoP session from a pairing link renews at /oauth/token; pair with a bearer where absent. */
    readonly accessTokenRenewal: Schema.optionalKey<Schema.Boolean>;
    /** A pairing code can be bound to the requesting session's DPoP key (`bindToSessionKey`). */
    readonly sessionKeyPairing: Schema.optionalKey<Schema.Boolean>;
    readonly attachmentUploads: Schema.optionalKey<Schema.Boolean>;
    readonly questionAttachments: Schema.optionalKey<Schema.Boolean>;
    readonly fileAttachments: Schema.optionalKey<Schema.Struct<{
        readonly maxUploadBytes: Schema.Int;
    }>>;
    readonly pullRequests: Schema.optionalKey<Schema.Boolean>;
    readonly pullRequestChecks: Schema.optionalKey<Schema.Boolean>;
    readonly issues: Schema.optionalKey<Schema.Boolean>;
    /** Side chats: hidden `lineage.sideChat` forks. Older servers ignore the fork flag. */
    readonly sideChats: Schema.optionalKey<Schema.Boolean>;
    readonly vcsBranchStatus: Schema.optionalKey<Schema.Boolean>;
    /** Every protocol-2 server sends this; older mobile builds still read it. */
    readonly inlineMessageContext: Schema.optionalKey<Schema.Boolean>;
    readonly requiredWorktreeBootstrap: Schema.optionalKey<Schema.Boolean>;
    readonly threadSettlement: Schema.optionalKey<Schema.Boolean>;
    readonly threadAutoSettlement: Schema.optionalKey<Schema.Boolean>;
    readonly storageCleanup: Schema.optionalKey<Schema.Boolean>;
    readonly storageCleanupRun: Schema.optionalKey<Schema.Boolean>;
    readonly databaseStorage: Schema.optionalKey<Schema.Boolean>;
    readonly otlpEndpointCheck: Schema.optionalKey<Schema.Boolean>;
    /** Serves `server.checkSecretSource`; hide the secret check where it is absent. */
    readonly secretSourceCheck: Schema.optionalKey<Schema.Boolean>;
    readonly projectWorktreeCleanup: Schema.optionalKey<Schema.Boolean>;
    readonly settledWorktreeCleanup: Schema.optionalKey<Schema.Boolean>;
    readonly worktreesDirectory: Schema.optionalKey<Schema.Boolean>;
    /** Sent by macOS servers, which honor the fastWorktreeCheckout setting. */
    readonly fastWorktreeCheckout: Schema.optionalKey<Schema.Boolean>;
    readonly threadAutoSettlementScope: Schema.optionalKey<Schema.Boolean>;
    readonly threadRestartContinuation: Schema.optionalKey<Schema.Boolean>;
    readonly projectSettingsOverrides: Schema.optionalKey<Schema.Boolean>;
    /** Hide the switch when absent; older servers silently drop per-project provider patches. */
    readonly projectProviderInstanceOverrides: Schema.optionalKey<Schema.Boolean>;
    readonly threadSnooze: Schema.optionalKey<Schema.Boolean>;
    /** Serves `orchestration.forceStopThread`; hide Force stop where it is absent. */
    readonly threadForceStop: Schema.optionalKey<Schema.Boolean>;
    /** Sends `hostPressureUpdated` to config subscribers that ask for it. */
    readonly hostPressure: Schema.optionalKey<Schema.Boolean>;
    /** Every protocol-2 server sends this; older mobile builds still read it. */
    readonly environmentThemes: Schema.optionalKey<Schema.Boolean>;
    readonly usageLimitSources: Schema.optionalKey<Schema.Boolean>;
    /** Honors `workspaceSnapshotsOnDemand`; older servers send every snapshot and drop them in the stream. */
    readonly providerWorkspaceSnapshotsOnDemand: Schema.optionalKey<Schema.Boolean>;
    /** Honors `modelCatalogOnly`; older servers drop the field and probe every provider. */
    readonly modelCatalogRefresh: Schema.optionalKey<Schema.Boolean>;
    readonly usagePriceOverrides: Schema.optionalKey<Schema.Boolean>;
    readonly usageModelAliases: Schema.optionalKey<Schema.Boolean>;
    readonly threadPinning: Schema.optionalKey<Schema.Boolean>;
    readonly threadPinReorder: Schema.optionalKey<Schema.Boolean>;
    readonly threadActiveReorder: Schema.optionalKey<Schema.Boolean>;
    readonly threadAutoSettleOptOut: Schema.optionalKey<Schema.Boolean>;
    readonly threadProjectFromScratch: Schema.optionalKey<Schema.Boolean>;
    readonly threadTitleRegeneration: Schema.optionalKey<Schema.Boolean>;
    readonly threadVisitedTracking: Schema.optionalKey<Schema.Boolean>;
    readonly threadPullRequestLinking: Schema.optionalKey<Schema.Boolean>;
    readonly serverResolvedCommandContext: Schema.optionalKey<Schema.Boolean>;
    readonly threadStop: Schema.optionalKey<Schema.Boolean>;
    /** Absent on older servers and on Windows hosts, which cannot stop a discovered server. */
    readonly localServerStop: Schema.optionalKey<Schema.Boolean>;
    /** Honors `enablePreviewTunnel`; hide the switch where absent, since the tunnel stays on there. */
    readonly previewTunnelSetting: Schema.optionalKey<Schema.Boolean>;
    readonly threadPullRequests: Schema.optionalKey<Schema.Boolean>;
    /** Local plugin lifecycle and authenticated contribution management. */
    readonly plugins: Schema.optionalKey<Schema.Boolean>;
    readonly threadPullRequestWatch: Schema.optionalKey<Schema.Boolean>;
    readonly pullRequestStackActions: Schema.optionalKey<Schema.Boolean>;
    readonly serverSelfUpdate: Schema.optionalKey<Schema.Literals<readonly ["boot-service", "respawn", "desktop-managed"]>>;
    /** Server answers server.getNpmRelease using its configured npm registry. */
    readonly npmReleaseLookup: Schema.optionalKey<Schema.Boolean>;
    /** Manual commands must update this install, not the host's default global prefix. */
    readonly serverInstallation: Schema.decodeTo<Schema.optionalKey<Schema.UndefinedOr<Schema.Union<readonly [Schema.Struct<{
        readonly kind: Schema.Literals<readonly ["npx", "pnpm-dlx", "bunx"]>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"npm-global">;
        readonly prefix: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"t3-launcher">;
        readonly launcher: Schema.String;
        readonly baseDir: Schema.String;
    }>]>>>, Schema.optionalKey<Schema.Unknown>, never, never>;
    readonly serverSelfUpdateProgress: Schema.optionalKey<Schema.Boolean>;
    readonly serverUpdateStaging: Schema.optionalKey<Schema.Boolean>;
    readonly serverUpdateThreadContinuation: Schema.optionalKey<Schema.Boolean>;
    /** Only explicit false skips Live Activity seeding; older servers may still publish. */
    readonly agentActivityPublishing: Schema.optionalKey<Schema.Boolean>;
    readonly projectCloneTracking: Schema.optionalKey<Schema.Boolean>;
    /** Server keeps `pinned` and `archived` from project.update. Older servers drop them. */
    readonly projectOrganization: Schema.optionalKey<Schema.Boolean>;
    readonly threadWorkspaceMoves: Schema.optionalKey<Schema.Boolean>;
    /** Server answers projects.listIgnoredFiles. */
    readonly ignoredFileListing: Schema.optionalKey<Schema.Boolean>;
    /** projects.listIgnoredFiles honors `query`. Older servers ignore it. */
    readonly ignoredFileSearch: Schema.optionalKey<Schema.Boolean>;
    readonly environmentIcon: Schema.optionalKey<Schema.Boolean>;
    /** Settings accept `environmentName`, and the descriptor's label follows it live. */
    readonly environmentName: Schema.optionalKey<Schema.Boolean>;
    readonly desktopAppUpdate: Schema.optionalKey<Schema.Boolean>;
    /** The desktop app switches update tracks when a server update request names one. */
    readonly desktopAppChannelSwitch: Schema.optionalKey<Schema.Boolean>;
    /** Subscribe to command output only when advertised; older servers never send it. */
    readonly commandOutputStreaming: Schema.optionalKey<Schema.Boolean>;
    /** Hosts headless Chromium tabs streamed over /api/preview-stream for clients without a local runtime. */
    readonly serverBrowser: Schema.optionalKey<Schema.Boolean>;
    /** Server links to other environments (`PeerLink`) and its agents can work
        in them. Absent on servers from before linking, which clients must not
        offer linking for. */
    readonly peerLinks: Schema.optionalKey<Schema.Boolean>;
    /** Server has the Thread groups beta and its `threadGroupsEnabled` setting. */
    readonly threadGroups: Schema.optionalKey<Schema.Boolean>;
    /** Server's `/mcp` narrows an OAuth client's modes from `T3-Mode-Limit`, so
        a linked environment's calls keep its agent's limits. Another environment
        links to this one only when it is set. */
    readonly mcpModeLimitHeader: Schema.optionalKey<Schema.Boolean>;
    /** Work a linked environment starts here stays within its link
        (`linkOrigin`). Another environment links to this one only when it is
        set, since without it that work could change the user's own threads. */
    readonly linkFence: Schema.optionalKey<Schema.Boolean>;
    /** Serves a thread's stream, history pages and item detail to a link's session
        (`PEER_LINK_THREAD_STREAM_ROUTE`), so a client of the linking environment can read it. */
    readonly linkThreadStream: Schema.optionalKey<Schema.Boolean>;
    /** A full-access link can ask this server for a one-time pairing credential for a client
        of the linking environment. Absent on servers from before it. */
    readonly linkClientPairing: Schema.optionalKey<Schema.Boolean>;
    /** The same route also mints a pairing code for a link from another environment. */
    readonly linkPairingForLink: Schema.optionalKey<Schema.Boolean>;
    /** `t3_thread_wait` with `untilDelegatedWorkSettled` names the waited run's own answer as
        `resultRun`, never a run another send started or its restart. */
    readonly runScopedThreadWait: Schema.optionalKey<Schema.Boolean>;
    /** Accepts `t3_thread_import`, for threads handed off here from a linked environment. */
    readonly threadImport: Schema.optionalKey<Schema.Boolean>;
    /** Mints pairing codes that approve one agent sign-in at a set level (`AUTO-…`). */
    readonly mcpApprovalCodes: Schema.optionalKey<Schema.Boolean>;
    readonly peerLinkPairingCodes: Schema.optionalKey<Schema.Boolean>;
    /** Agent sign-ins on its T3 Connect address are approved on the hosted app, without a code. */
    readonly mcpHostedApproval: Schema.optionalKey<Schema.Boolean>;
    /** Server answers server.prepareTriage. */
    readonly triage: Schema.optionalKey<Schema.Boolean>;
    /** Server accepts `{ type: "once" }` scheduled tasks; older servers reject them on save. */
    readonly oneTimeSchedules: Schema.optionalKey<Schema.Boolean>;
    /** Server honors `freshContext` on sends; older servers ignore it and keep the old context. */
    readonly freshContext: Schema.optionalKey<Schema.Boolean>;
    /** Server saves and runs scheduled task `threadMode`; older servers ignore it. */
    readonly scheduledTaskThreadModes: Schema.optionalKey<Schema.Boolean>;
    /** Server can transcribe 16 kHz mono PCM audio on the environment machine. */
    readonly voiceTranscription: Schema.optionalKey<Schema.Boolean>;
    readonly cloudVoiceTranscription: Schema.optionalKey<Schema.Boolean>;
    /**
     * The server config's flags of the same names. A server that names them here lets a client
     * load the shell snapshot before the socket opens, and answers its `resumeFrom`.
     */
    readonly shellThreadFamilies: Schema.optionalKey<Schema.Boolean>;
    readonly shellOlderSettled: Schema.optionalKey<Schema.Boolean>;
    readonly htmlPreviewTheme: Schema.optionalKey<Schema.Boolean>;
    /** Publishes a pull request refresh when linked-thread answers change; older servers need polling. */
    readonly linkedThreadRefreshes: Schema.optionalKey<Schema.Boolean>;
    /** Honors the `agentFeedback` setting; older servers drop it, so hide its switch where absent. */
    readonly agentFeedback: Schema.optionalKey<Schema.Boolean>;
    /** Answers `issues.linkedThreads`, the threads an issue is linked to. */
    readonly issueLinkedThreads: Schema.optionalKey<Schema.Boolean>;
    /** Keeps more than one account per standalone issue tracker; older servers keep one. */
    readonly issueTrackerAccounts: Schema.optionalKey<Schema.Boolean>;
    /** Max count-windowed stream chunks a single WebSocket Ack releases when `?ackWindow=<n>` is set. */
    readonly wsAckWindow: Schema.optionalKey<Schema.Int>;
}>;
export type ExecutionEnvironmentCapabilities = typeof ExecutionEnvironmentCapabilities.Type;
export declare const ExecutionEnvironmentDescriptor: Schema.Struct<{
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly platform: Schema.Struct<{
        readonly os: Schema.Literals<readonly ["darwin", "linux", "windows", "unknown"]>;
        readonly arch: Schema.Literals<readonly ["arm64", "x64", "other"]>;
        readonly machine: Schema.decodeTo<Schema.optionalKey<Schema.UndefinedOr<Schema.Literals<readonly ["server", "cloud", "linux", "desktop", "laptop", "mac-mini", "mac-studio"]>>>, Schema.optionalKey<Schema.Unknown>, never, never>;
    }>;
    readonly serverVersion: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly orchestrationProtocolVersion: Schema.optionalKey<Schema.Int>;
    /** Highest migration this server's database holds; absent on older servers. */
    readonly databaseMigration: Schema.optionalKey<Schema.Int>;
    /**
     * Whether this machine stays online all day, measured by the server from its own uptime.
     * False marks a machine that is often offline, such as a laptop, so clients do not wait
     * for it or report it as failing. Absent on older servers and until two days are measured.
     */
    readonly alwaysOn: Schema.optionalKey<Schema.Boolean>;
    readonly capabilities: Schema.Struct<{
        readonly repositoryIdentity: Schema.withDecodingDefault<Schema.Boolean, never>;
        readonly connectionProbe: Schema.optionalKey<Schema.Boolean>;
        /** A DPoP session from a pairing link renews at /oauth/token; pair with a bearer where absent. */
        readonly accessTokenRenewal: Schema.optionalKey<Schema.Boolean>;
        /** A pairing code can be bound to the requesting session's DPoP key (`bindToSessionKey`). */
        readonly sessionKeyPairing: Schema.optionalKey<Schema.Boolean>;
        readonly attachmentUploads: Schema.optionalKey<Schema.Boolean>;
        readonly questionAttachments: Schema.optionalKey<Schema.Boolean>;
        readonly fileAttachments: Schema.optionalKey<Schema.Struct<{
            readonly maxUploadBytes: Schema.Int;
        }>>;
        readonly pullRequests: Schema.optionalKey<Schema.Boolean>;
        readonly pullRequestChecks: Schema.optionalKey<Schema.Boolean>;
        readonly issues: Schema.optionalKey<Schema.Boolean>;
        /** Side chats: hidden `lineage.sideChat` forks. Older servers ignore the fork flag. */
        readonly sideChats: Schema.optionalKey<Schema.Boolean>;
        readonly vcsBranchStatus: Schema.optionalKey<Schema.Boolean>;
        /** Every protocol-2 server sends this; older mobile builds still read it. */
        readonly inlineMessageContext: Schema.optionalKey<Schema.Boolean>;
        readonly requiredWorktreeBootstrap: Schema.optionalKey<Schema.Boolean>;
        readonly threadSettlement: Schema.optionalKey<Schema.Boolean>;
        readonly threadAutoSettlement: Schema.optionalKey<Schema.Boolean>;
        readonly storageCleanup: Schema.optionalKey<Schema.Boolean>;
        readonly storageCleanupRun: Schema.optionalKey<Schema.Boolean>;
        readonly databaseStorage: Schema.optionalKey<Schema.Boolean>;
        readonly otlpEndpointCheck: Schema.optionalKey<Schema.Boolean>;
        /** Serves `server.checkSecretSource`; hide the secret check where it is absent. */
        readonly secretSourceCheck: Schema.optionalKey<Schema.Boolean>;
        readonly projectWorktreeCleanup: Schema.optionalKey<Schema.Boolean>;
        readonly settledWorktreeCleanup: Schema.optionalKey<Schema.Boolean>;
        readonly worktreesDirectory: Schema.optionalKey<Schema.Boolean>;
        /** Sent by macOS servers, which honor the fastWorktreeCheckout setting. */
        readonly fastWorktreeCheckout: Schema.optionalKey<Schema.Boolean>;
        readonly threadAutoSettlementScope: Schema.optionalKey<Schema.Boolean>;
        readonly threadRestartContinuation: Schema.optionalKey<Schema.Boolean>;
        readonly projectSettingsOverrides: Schema.optionalKey<Schema.Boolean>;
        /** Hide the switch when absent; older servers silently drop per-project provider patches. */
        readonly projectProviderInstanceOverrides: Schema.optionalKey<Schema.Boolean>;
        readonly threadSnooze: Schema.optionalKey<Schema.Boolean>;
        /** Serves `orchestration.forceStopThread`; hide Force stop where it is absent. */
        readonly threadForceStop: Schema.optionalKey<Schema.Boolean>;
        /** Sends `hostPressureUpdated` to config subscribers that ask for it. */
        readonly hostPressure: Schema.optionalKey<Schema.Boolean>;
        /** Every protocol-2 server sends this; older mobile builds still read it. */
        readonly environmentThemes: Schema.optionalKey<Schema.Boolean>;
        readonly usageLimitSources: Schema.optionalKey<Schema.Boolean>;
        /** Honors `workspaceSnapshotsOnDemand`; older servers send every snapshot and drop them in the stream. */
        readonly providerWorkspaceSnapshotsOnDemand: Schema.optionalKey<Schema.Boolean>;
        /** Honors `modelCatalogOnly`; older servers drop the field and probe every provider. */
        readonly modelCatalogRefresh: Schema.optionalKey<Schema.Boolean>;
        readonly usagePriceOverrides: Schema.optionalKey<Schema.Boolean>;
        readonly usageModelAliases: Schema.optionalKey<Schema.Boolean>;
        readonly threadPinning: Schema.optionalKey<Schema.Boolean>;
        readonly threadPinReorder: Schema.optionalKey<Schema.Boolean>;
        readonly threadActiveReorder: Schema.optionalKey<Schema.Boolean>;
        readonly threadAutoSettleOptOut: Schema.optionalKey<Schema.Boolean>;
        readonly threadProjectFromScratch: Schema.optionalKey<Schema.Boolean>;
        readonly threadTitleRegeneration: Schema.optionalKey<Schema.Boolean>;
        readonly threadVisitedTracking: Schema.optionalKey<Schema.Boolean>;
        readonly threadPullRequestLinking: Schema.optionalKey<Schema.Boolean>;
        readonly serverResolvedCommandContext: Schema.optionalKey<Schema.Boolean>;
        readonly threadStop: Schema.optionalKey<Schema.Boolean>;
        /** Absent on older servers and on Windows hosts, which cannot stop a discovered server. */
        readonly localServerStop: Schema.optionalKey<Schema.Boolean>;
        /** Honors `enablePreviewTunnel`; hide the switch where absent, since the tunnel stays on there. */
        readonly previewTunnelSetting: Schema.optionalKey<Schema.Boolean>;
        readonly threadPullRequests: Schema.optionalKey<Schema.Boolean>;
        /** Local plugin lifecycle and authenticated contribution management. */
        readonly plugins: Schema.optionalKey<Schema.Boolean>;
        readonly threadPullRequestWatch: Schema.optionalKey<Schema.Boolean>;
        readonly pullRequestStackActions: Schema.optionalKey<Schema.Boolean>;
        readonly serverSelfUpdate: Schema.optionalKey<Schema.Literals<readonly ["boot-service", "respawn", "desktop-managed"]>>;
        /** Server answers server.getNpmRelease using its configured npm registry. */
        readonly npmReleaseLookup: Schema.optionalKey<Schema.Boolean>;
        /** Manual commands must update this install, not the host's default global prefix. */
        readonly serverInstallation: Schema.decodeTo<Schema.optionalKey<Schema.UndefinedOr<Schema.Union<readonly [Schema.Struct<{
            readonly kind: Schema.Literals<readonly ["npx", "pnpm-dlx", "bunx"]>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"npm-global">;
            readonly prefix: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>, Schema.Struct<{
            readonly kind: Schema.Literal<"t3-launcher">;
            readonly launcher: Schema.String;
            readonly baseDir: Schema.String;
        }>]>>>, Schema.optionalKey<Schema.Unknown>, never, never>;
        readonly serverSelfUpdateProgress: Schema.optionalKey<Schema.Boolean>;
        readonly serverUpdateStaging: Schema.optionalKey<Schema.Boolean>;
        readonly serverUpdateThreadContinuation: Schema.optionalKey<Schema.Boolean>;
        /** Only explicit false skips Live Activity seeding; older servers may still publish. */
        readonly agentActivityPublishing: Schema.optionalKey<Schema.Boolean>;
        readonly projectCloneTracking: Schema.optionalKey<Schema.Boolean>;
        /** Server keeps `pinned` and `archived` from project.update. Older servers drop them. */
        readonly projectOrganization: Schema.optionalKey<Schema.Boolean>;
        readonly threadWorkspaceMoves: Schema.optionalKey<Schema.Boolean>;
        /** Server answers projects.listIgnoredFiles. */
        readonly ignoredFileListing: Schema.optionalKey<Schema.Boolean>;
        /** projects.listIgnoredFiles honors `query`. Older servers ignore it. */
        readonly ignoredFileSearch: Schema.optionalKey<Schema.Boolean>;
        readonly environmentIcon: Schema.optionalKey<Schema.Boolean>;
        /** Settings accept `environmentName`, and the descriptor's label follows it live. */
        readonly environmentName: Schema.optionalKey<Schema.Boolean>;
        readonly desktopAppUpdate: Schema.optionalKey<Schema.Boolean>;
        /** The desktop app switches update tracks when a server update request names one. */
        readonly desktopAppChannelSwitch: Schema.optionalKey<Schema.Boolean>;
        /** Subscribe to command output only when advertised; older servers never send it. */
        readonly commandOutputStreaming: Schema.optionalKey<Schema.Boolean>;
        /** Hosts headless Chromium tabs streamed over /api/preview-stream for clients without a local runtime. */
        readonly serverBrowser: Schema.optionalKey<Schema.Boolean>;
        /** Server links to other environments (`PeerLink`) and its agents can work
            in them. Absent on servers from before linking, which clients must not
            offer linking for. */
        readonly peerLinks: Schema.optionalKey<Schema.Boolean>;
        /** Server has the Thread groups beta and its `threadGroupsEnabled` setting. */
        readonly threadGroups: Schema.optionalKey<Schema.Boolean>;
        /** Server's `/mcp` narrows an OAuth client's modes from `T3-Mode-Limit`, so
            a linked environment's calls keep its agent's limits. Another environment
            links to this one only when it is set. */
        readonly mcpModeLimitHeader: Schema.optionalKey<Schema.Boolean>;
        /** Work a linked environment starts here stays within its link
            (`linkOrigin`). Another environment links to this one only when it is
            set, since without it that work could change the user's own threads. */
        readonly linkFence: Schema.optionalKey<Schema.Boolean>;
        /** Serves a thread's stream, history pages and item detail to a link's session
            (`PEER_LINK_THREAD_STREAM_ROUTE`), so a client of the linking environment can read it. */
        readonly linkThreadStream: Schema.optionalKey<Schema.Boolean>;
        /** A full-access link can ask this server for a one-time pairing credential for a client
            of the linking environment. Absent on servers from before it. */
        readonly linkClientPairing: Schema.optionalKey<Schema.Boolean>;
        /** The same route also mints a pairing code for a link from another environment. */
        readonly linkPairingForLink: Schema.optionalKey<Schema.Boolean>;
        /** `t3_thread_wait` with `untilDelegatedWorkSettled` names the waited run's own answer as
            `resultRun`, never a run another send started or its restart. */
        readonly runScopedThreadWait: Schema.optionalKey<Schema.Boolean>;
        /** Accepts `t3_thread_import`, for threads handed off here from a linked environment. */
        readonly threadImport: Schema.optionalKey<Schema.Boolean>;
        /** Mints pairing codes that approve one agent sign-in at a set level (`AUTO-…`). */
        readonly mcpApprovalCodes: Schema.optionalKey<Schema.Boolean>;
        readonly peerLinkPairingCodes: Schema.optionalKey<Schema.Boolean>;
        /** Agent sign-ins on its T3 Connect address are approved on the hosted app, without a code. */
        readonly mcpHostedApproval: Schema.optionalKey<Schema.Boolean>;
        /** Server answers server.prepareTriage. */
        readonly triage: Schema.optionalKey<Schema.Boolean>;
        /** Server accepts `{ type: "once" }` scheduled tasks; older servers reject them on save. */
        readonly oneTimeSchedules: Schema.optionalKey<Schema.Boolean>;
        /** Server honors `freshContext` on sends; older servers ignore it and keep the old context. */
        readonly freshContext: Schema.optionalKey<Schema.Boolean>;
        /** Server saves and runs scheduled task `threadMode`; older servers ignore it. */
        readonly scheduledTaskThreadModes: Schema.optionalKey<Schema.Boolean>;
        /** Server can transcribe 16 kHz mono PCM audio on the environment machine. */
        readonly voiceTranscription: Schema.optionalKey<Schema.Boolean>;
        readonly cloudVoiceTranscription: Schema.optionalKey<Schema.Boolean>;
        /**
         * The server config's flags of the same names. A server that names them here lets a client
         * load the shell snapshot before the socket opens, and answers its `resumeFrom`.
         */
        readonly shellThreadFamilies: Schema.optionalKey<Schema.Boolean>;
        readonly shellOlderSettled: Schema.optionalKey<Schema.Boolean>;
        readonly htmlPreviewTheme: Schema.optionalKey<Schema.Boolean>;
        /** Publishes a pull request refresh when linked-thread answers change; older servers need polling. */
        readonly linkedThreadRefreshes: Schema.optionalKey<Schema.Boolean>;
        /** Honors the `agentFeedback` setting; older servers drop it, so hide its switch where absent. */
        readonly agentFeedback: Schema.optionalKey<Schema.Boolean>;
        /** Answers `issues.linkedThreads`, the threads an issue is linked to. */
        readonly issueLinkedThreads: Schema.optionalKey<Schema.Boolean>;
        /** Keeps more than one account per standalone issue tracker; older servers keep one. */
        readonly issueTrackerAccounts: Schema.optionalKey<Schema.Boolean>;
        /** Max count-windowed stream chunks a single WebSocket Ack releases when `?ackWindow=<n>` is set. */
        readonly wsAckWindow: Schema.optionalKey<Schema.Int>;
    }>;
}>;
export type ExecutionEnvironmentDescriptor = typeof ExecutionEnvironmentDescriptor.Type;
export declare const RepositoryIdentityLocator: Schema.Struct<{
    readonly source: Schema.Literal<"git-remote">;
    readonly remoteName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly remoteUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type RepositoryIdentityLocator = typeof RepositoryIdentityLocator.Type;
export declare const RepositoryOrigin: Schema.Struct<{
    readonly canonicalKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly remoteUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly displayName: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type RepositoryOrigin = typeof RepositoryOrigin.Type;
export declare const RepositoryIdentity: Schema.Struct<{
    readonly canonicalKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly locator: Schema.Struct<{
        readonly source: Schema.Literal<"git-remote">;
        readonly remoteName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly remoteUrl: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>;
    readonly webUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Work tree root, or the git dir for a bare repository. */
    readonly rootPath: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly displayName: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly provider: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SourceControlProviderKind">>;
    readonly owner: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly name: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly origin: Schema.optionalKey<Schema.Struct<{
        readonly canonicalKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly remoteUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly displayName: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>;
}>;
export type RepositoryIdentity = typeof RepositoryIdentity.Type;
export declare function repositoryGroupingKeyOf(identity: RepositoryIdentity): string;
export declare function repositoryGroupingDisplayNameOf(identity: RepositoryIdentity): string | undefined;
export declare const ScopedProjectRef: Schema.Struct<{
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
}>;
export type ScopedProjectRef = typeof ScopedProjectRef.Type;
export declare const ScopedThreadRef: Schema.Struct<{
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
}>;
export type ScopedThreadRef = typeof ScopedThreadRef.Type;
