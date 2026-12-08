import * as Schema from "effect/Schema";
/** Review metadata comes from the host's curated catalog, never from a plugin manifest. */
export declare const PluginRegistryEntry: Schema.Struct<{
    readonly manifest: Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly apiVersion: Schema.Literal<1>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly version: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optionalKey<Schema.String>;
        readonly iconUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly sourceUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly entries: Schema.optionalKey<Schema.Struct<{
            readonly web: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly server: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly mobile: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly desktop: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>;
        readonly permissions: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    }>;
    readonly sourceDirectory: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sha256: Schema.String;
    readonly publisher: Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>;
    readonly review: Schema.Struct<{
        readonly reviewer: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly reviewedAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly summary: Schema.optionalKey<Schema.String>;
    }>;
}>;
export type PluginRegistryEntry = typeof PluginRegistryEntry.Type;
export declare const PluginRegistrySnapshot: Schema.Struct<{
    readonly entries: Schema.$Array<Schema.Struct<{
        readonly manifest: Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly apiVersion: Schema.Literal<1>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly version: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly description: Schema.optionalKey<Schema.String>;
            readonly iconUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly sourceUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly entries: Schema.optionalKey<Schema.Struct<{
                readonly web: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly server: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly mobile: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly desktop: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>>;
            readonly permissions: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        }>;
        readonly sourceDirectory: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly sha256: Schema.String;
        readonly publisher: Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>;
        readonly review: Schema.Struct<{
            readonly reviewer: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly reviewedAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly summary: Schema.optionalKey<Schema.String>;
        }>;
    }>>;
}>;
export type PluginRegistrySnapshot = typeof PluginRegistrySnapshot.Type;
export declare const PluginRegistryListInput: Schema.Struct<{
    readonly query: Schema.optionalKey<Schema.String>;
}>;
export type PluginRegistryListInput = typeof PluginRegistryListInput.Type;
export declare const PluginRegistryInstallInput: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type PluginRegistryInstallInput = typeof PluginRegistryInstallInput.Type;
export declare const PluginRegistryInstallResult: Schema.Struct<{
    readonly manifest: Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly apiVersion: Schema.Literal<1>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly version: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly description: Schema.optionalKey<Schema.String>;
        readonly iconUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly sourceUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly entries: Schema.optionalKey<Schema.Struct<{
            readonly web: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly server: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly mobile: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly desktop: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>;
        readonly permissions: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    }>;
    readonly directory: Schema.String;
    readonly enabled: Schema.Literal<false>;
}>;
export type PluginRegistryInstallResult = typeof PluginRegistryInstallResult.Type;
declare const PluginRegistryError_base: Schema.Class<PluginRegistryError, Schema.TaggedStruct<"PluginRegistryError", {
    readonly operation: Schema.Literals<readonly ["read", "fingerprint", "install"]>;
    readonly detail: Schema.String;
    readonly id: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly cause: Schema.optionalKey<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class PluginRegistryError extends PluginRegistryError_base {
    get message(): string;
}
export {};
