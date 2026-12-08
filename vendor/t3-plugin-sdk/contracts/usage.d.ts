import * as Schema from "effect/Schema";
import { ForwardCompatibleArray } from "./baseSchemas.ts";
/** Bump for incompatible UsageSummary changes; skipped unknown array variants need no bump. */
export declare const USAGE_CONTRACT_VERSION: 6;
export declare const USAGE_MERGE_COMPATIBLE_SINCE: 4;
export declare const UsageProviderKind: Schema.Literals<readonly ["claude", "codex", "grok", "cursor", "opencode", "antigravity", "pi", "muse"]>;
export type UsageProviderKind = typeof UsageProviderKind.Type;
export declare const UsageDay: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "UsageDay">;
export type UsageDay = typeof UsageDay.Type;
export declare const UsageResolution: Schema.Literals<readonly ["day", "hour"]>;
export type UsageResolution = typeof UsageResolution.Type;
export declare const UsageCostSource: Schema.Literals<readonly ["providerReported", "modelPriced", "unpriced"]>;
export type UsageCostSource = typeof UsageCostSource.Type;
/** Sum uncached input, cache reads, and cache writes for input totals; reasoning is already included in output. */
export declare const UsageTokenTotals: Schema.Struct<{
    readonly uncachedInputTokens: Schema.Int;
    readonly cachedInputTokens: Schema.Int;
    readonly cacheCreationTokens: Schema.Int;
    readonly outputTokens: Schema.Int;
    readonly reasoningTokens: Schema.Int;
}>;
export type UsageTokenTotals = typeof UsageTokenTotals.Type;
export declare const UsageCategoryCost: Schema.Struct<{
    readonly input: Schema.Number;
    readonly cacheRead: Schema.Number;
    readonly cacheWrite: Schema.Number;
    readonly output: Schema.Number;
}>;
export type UsageCategoryCost = typeof UsageCategoryCost.Type;
export declare const UsageBucket: Schema.Struct<{
    readonly day: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "UsageDay">;
    readonly hourStart: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly provider: Schema.Literals<readonly ["claude", "codex", "grok", "cursor", "opencode", "antigravity", "pi", "muse"]>;
    readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sourcePath: Schema.optional<Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>>;
    readonly totals: Schema.Struct<{
        readonly uncachedInputTokens: Schema.Int;
        readonly cachedInputTokens: Schema.Int;
        readonly cacheCreationTokens: Schema.Int;
        readonly outputTokens: Schema.Int;
        readonly reasoningTokens: Schema.Int;
    }>;
    readonly costUsd: Schema.Number;
    readonly cacheSavingsUsd: Schema.Number;
    readonly categoryCostUsd: Schema.optional<Schema.Struct<{
        readonly input: Schema.Number;
        readonly cacheRead: Schema.Number;
        readonly cacheWrite: Schema.Number;
        readonly output: Schema.Number;
    }>>;
    readonly fastCostUsd: Schema.optional<Schema.Number>;
    readonly ultrafastCostUsd: Schema.optional<Schema.Number>;
    readonly speedPremiumUsd: Schema.optional<Schema.Number>;
    readonly costSource: Schema.Literals<readonly ["providerReported", "modelPriced", "unpriced"]>;
    readonly records: Schema.Int;
    readonly unpricedRecords: Schema.Int;
    /** Absent from older servers; merges then estimate it from the unpriced record share. */
    readonly unpricedTokens: Schema.optional<Schema.Int>;
    readonly sessions: Schema.Int;
}>;
export type UsageBucket = typeof UsageBucket.Type;
export declare const UsageSourceFingerprint: Schema.Struct<{
    readonly hostId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly provider: Schema.Literals<readonly ["claude", "codex", "grok", "cursor", "opencode", "antigravity", "pi", "muse"]>;
    readonly resolvedHomePath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    /** Transcript directory device:inode distinguishes machines sharing a hostname and home path. */
    readonly volumeId: Schema.String;
    /**
     * Opaque identity of a directory that the Windows server of a desktop install
     * reads natively and its managed WSL server reads through a drvfs mount. Path
     * and `volumeId` differ between the two sides, so clients treat sources with
     * an equal value as one directory in addition to the fields above.
     */
    readonly physicalSourceId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type UsageSourceFingerprint = typeof UsageSourceFingerprint.Type;
export declare const UsageSourceStatus: Schema.Literals<readonly ["ok", "missing", "partial", "failed"]>;
export type UsageSourceStatus = typeof UsageSourceStatus.Type;
export declare const UsageSource: Schema.Struct<{
    readonly fingerprint: Schema.Struct<{
        readonly hostId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly provider: Schema.Literals<readonly ["claude", "codex", "grok", "cursor", "opencode", "antigravity", "pi", "muse"]>;
        readonly resolvedHomePath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
        /** Transcript directory device:inode distinguishes machines sharing a hostname and home path. */
        readonly volumeId: Schema.String;
        /**
         * Opaque identity of a directory that the Windows server of a desktop install
         * reads natively and its managed WSL server reads through a drvfs mount. Path
         * and `volumeId` differ between the two sides, so clients treat sources with
         * an equal value as one directory in addition to the fields above.
         */
        readonly physicalSourceId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    readonly status: Schema.Literals<readonly ["ok", "missing", "partial", "failed"]>;
    readonly scannedFiles: Schema.Int;
    readonly skippedFiles: Schema.Int;
    readonly malformedRecords: Schema.Int;
    /** Total this count; bucket counts double-count sessions spanning days or models. */
    readonly distinctSessions: Schema.Int;
    readonly message: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Cached response during refresh; repeat with awaitRefresh for fresh data. */
    readonly refreshing: Schema.optionalKey<Schema.Literal<true>>;
}>;
export type UsageSource = typeof UsageSource.Type;
export declare const UsagePricingStatus: Schema.Literals<readonly ["fresh", "cached", "unavailable"]>;
export type UsagePricingStatus = typeof UsagePricingStatus.Type;
export declare const UsagePricing: Schema.Struct<{
    readonly status: Schema.Literals<readonly ["fresh", "cached", "unavailable"]>;
    readonly source: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly fetchedAt: Schema.NullOr<Schema.String>;
    readonly knownModels: Schema.Int;
}>;
export type UsagePricing = typeof UsagePricing.Type;
/**
 * Matches a provider's original model ID, before usage model aliases apply. Omit provider to
 * match any; a string provider lets older clients carry selectors for providers they lack.
 */
export declare const UsageModelSelector: Schema.Struct<{
    readonly provider: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type UsageModelSelector = typeof UsageModelSelector.Type;
/** Keeps records matching `include` (all when omitted) and not matching `exclude`. */
export declare const UsageModelFilter: Schema.Struct<{
    readonly include: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly provider: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>>;
    readonly exclude: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly provider: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>>;
}>;
export type UsageModelFilter = typeof UsageModelFilter.Type;
export declare const UsageSummaryInput: Schema.Struct<{
    readonly sinceDay: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "UsageDay">;
    readonly untilDay: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "UsageDay">;
    /** IANA bucketing zone; offsets fail across DST boundaries. */
    readonly timeZone: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly resolution: Schema.optional<Schema.Literals<readonly ["day", "hour"]>>;
    readonly sinceTime: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly untilTime: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly awaitRefresh: Schema.optional<Schema.Boolean>;
    /** Accept an immediate answer from the last scan; its sources are marked refreshing. */
    readonly provisional: Schema.optional<Schema.Boolean>;
    /** Reuse a completed scan covering this window when it finished within this many milliseconds. */
    readonly maxStaleMs: Schema.optional<Schema.Int>;
    readonly modelFilter: Schema.optional<Schema.Struct<{
        readonly include: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly provider: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
        readonly exclude: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly provider: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
    }>>;
    /** Revision from a previous summary; when matched, the server omits `buckets` and sets `notModified`. */
    readonly ifRevision: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type UsageSummaryInput = typeof UsageSummaryInput.Type;
/** An enabled provider whose usage files T3 has not been allowed to read yet. Nothing was read. */
export declare const UsageAccessRequest: Schema.Struct<{
    readonly instanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly provider: Schema.Literals<readonly ["claude", "codex", "grok", "cursor", "opencode", "antigravity", "pi", "muse"]>;
    /** Folders a grant would let T3 read; empty when finding them would itself read the provider. */
    readonly paths: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type UsageAccessRequest = typeof UsageAccessRequest.Type;
export declare const UsageSummary: Schema.Struct<{
    readonly contractVersion: Schema.Number;
    readonly readAt: Schema.String;
    readonly timeZone: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sinceDay: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "UsageDay">;
    readonly untilDay: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "UsageDay">;
    readonly buckets: ForwardCompatibleArray<Schema.Struct<{
        readonly day: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "UsageDay">;
        readonly hourStart: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly provider: Schema.Literals<readonly ["claude", "codex", "grok", "cursor", "opencode", "antigravity", "pi", "muse"]>;
        readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly sourcePath: Schema.optional<Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>>;
        readonly totals: Schema.Struct<{
            readonly uncachedInputTokens: Schema.Int;
            readonly cachedInputTokens: Schema.Int;
            readonly cacheCreationTokens: Schema.Int;
            readonly outputTokens: Schema.Int;
            readonly reasoningTokens: Schema.Int;
        }>;
        readonly costUsd: Schema.Number;
        readonly cacheSavingsUsd: Schema.Number;
        readonly categoryCostUsd: Schema.optional<Schema.Struct<{
            readonly input: Schema.Number;
            readonly cacheRead: Schema.Number;
            readonly cacheWrite: Schema.Number;
            readonly output: Schema.Number;
        }>>;
        readonly fastCostUsd: Schema.optional<Schema.Number>;
        readonly ultrafastCostUsd: Schema.optional<Schema.Number>;
        readonly speedPremiumUsd: Schema.optional<Schema.Number>;
        readonly costSource: Schema.Literals<readonly ["providerReported", "modelPriced", "unpriced"]>;
        readonly records: Schema.Int;
        readonly unpricedRecords: Schema.Int;
        /** Absent from older servers; merges then estimate it from the unpriced record share. */
        readonly unpricedTokens: Schema.optional<Schema.Int>;
        readonly sessions: Schema.Int;
    }>>;
    readonly sources: ForwardCompatibleArray<Schema.Struct<{
        readonly fingerprint: Schema.Struct<{
            readonly hostId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly provider: Schema.Literals<readonly ["claude", "codex", "grok", "cursor", "opencode", "antigravity", "pi", "muse"]>;
            readonly resolvedHomePath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
            /** Transcript directory device:inode distinguishes machines sharing a hostname and home path. */
            readonly volumeId: Schema.String;
            /**
             * Opaque identity of a directory that the Windows server of a desktop install
             * reads natively and its managed WSL server reads through a drvfs mount. Path
             * and `volumeId` differ between the two sides, so clients treat sources with
             * an equal value as one directory in addition to the fields above.
             */
            readonly physicalSourceId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>;
        readonly status: Schema.Literals<readonly ["ok", "missing", "partial", "failed"]>;
        readonly scannedFiles: Schema.Int;
        readonly skippedFiles: Schema.Int;
        readonly malformedRecords: Schema.Int;
        /** Total this count; bucket counts double-count sessions spanning days or models. */
        readonly distinctSessions: Schema.Int;
        readonly message: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** Cached response during refresh; repeat with awaitRefresh for fresh data. */
        readonly refreshing: Schema.optionalKey<Schema.Literal<true>>;
    }>>;
    readonly pricing: Schema.Struct<{
        readonly status: Schema.Literals<readonly ["fresh", "cached", "unavailable"]>;
        readonly source: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly fetchedAt: Schema.NullOr<Schema.String>;
        readonly knownModels: Schema.Int;
    }>;
    readonly scanDurationMs: Schema.Int;
    /** The filter the server applied; absent means unfiltered, including servers that predate filters. */
    readonly modelFilter: Schema.optional<Schema.Struct<{
        readonly include: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly provider: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
        readonly exclude: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly provider: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly model: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>>;
    }>>;
    /** Absent from servers that read every provider without asking. */
    readonly accessRequests: Schema.optional<ForwardCompatibleArray<Schema.Struct<{
        readonly instanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
        readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
        readonly provider: Schema.Literals<readonly ["claude", "codex", "grok", "cursor", "opencode", "antigravity", "pi", "muse"]>;
        /** Folders a grant would let T3 read; empty when finding them would itself read the provider. */
        readonly paths: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>>;
    /** Content digest of this summary's bucket payload for conditional `ifRevision` re-reads. */
    readonly revision: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** True when `ifRevision` matched `revision`; `buckets` is empty and the caller reuses cached buckets. */
    readonly notModified: Schema.optional<Schema.Literal<true>>;
}>;
export type UsageSummary = typeof UsageSummary.Type;
declare const UsageReadError_base: Schema.Class<UsageReadError, Schema.TaggedStruct<"UsageReadError", {
    readonly reason: Schema.Literals<readonly ["scanFailed", "invalidWindow"]>;
    readonly detail: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class UsageReadError extends UsageReadError_base {
    get message(): string;
}
export {};
