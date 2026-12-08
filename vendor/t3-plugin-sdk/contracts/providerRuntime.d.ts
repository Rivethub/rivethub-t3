import * as Schema from "effect/Schema";
declare const RuntimeTurnState: Schema.Literals<readonly ["completed", "failed", "interrupted", "cancelled"]>;
export type RuntimeTurnState = typeof RuntimeTurnState.Type;
declare const RuntimeItemStatus: Schema.Literals<readonly ["inProgress", "completed", "failed", "declined"]>;
export type RuntimeItemStatus = typeof RuntimeItemStatus.Type;
export declare const ToolLifecycleItemType: Schema.Literals<readonly ["command_execution", "file_change", "mcp_tool_call", "dynamic_tool_call", "collab_agent_tool_call", "web_search", "image_view"]>;
export type ToolLifecycleItemType = typeof ToolLifecycleItemType.Type;
export declare function isToolLifecycleItemType(value: string): value is ToolLifecycleItemType;
export declare const ThreadTokenUsageSnapshot: Schema.Struct<{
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
}>;
export type ThreadTokenUsageSnapshot = typeof ThreadTokenUsageSnapshot.Type;
export declare const TurnTokenUsage: Schema.Union<readonly [Schema.Struct<{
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
}>]>;
export type TurnTokenUsage = typeof TurnTokenUsage.Type;
export declare const ToolActivitySurface: Schema.Literals<readonly ["browser", "computer"]>;
export type ToolActivitySurface = typeof ToolActivitySurface.Type;
export declare const ToolActivityNativeAppReference: Schema.Union<readonly [Schema.TaggedStruct<"app-id", {
    readonly appId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.TaggedStruct<"display-name", {
    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>]>;
export type ToolActivityNativeAppReference = typeof ToolActivityNativeAppReference.Type;
export declare const ToolActivityIcon: Schema.Union<readonly [Schema.TaggedStruct<"website", {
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
}>]>;
export type ToolActivityIcon = typeof ToolActivityIcon.Type;
export declare const ToolActivitySource: Schema.Struct<{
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
}>;
export type ToolActivitySource = typeof ToolActivitySource.Type;
export declare const UserInputQuestion: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly header: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly question: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly options: Schema.$Array<Schema.Struct<{
        readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.String;
        readonly value: Schema.optional<Schema.String>;
    }>>;
    readonly allowCustomAnswer: Schema.optional<Schema.Boolean>;
    readonly initialAnswer: Schema.optional<Schema.String>;
    readonly multiSelect: Schema.withConstructorDefault<Schema.optional<Schema.Boolean>>;
}>;
export type UserInputQuestion = typeof UserInputQuestion.Type;
export {};
