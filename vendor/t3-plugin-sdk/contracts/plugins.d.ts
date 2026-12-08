import * as Schema from "effect/Schema";
/** Plugin identities stay open so locally authored extensions need no core release. */
export declare const PluginId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export type PluginId = typeof PluginId.Type;
/** Entry files are relative to the plugin directory, never URLs or parent paths. */
export declare const PluginEntryPath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export declare const PluginManifest: Schema.Struct<{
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
    /** Host-granted capabilities; a declaration alone does not isolate code. */
    readonly permissions: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
}>;
export type PluginManifest = typeof PluginManifest.Type;
/** Client-wide services require an explicit permission beyond environment-scoped services. */
export declare const CLIENT_HOST_SERVICES_PERMISSION = "client:host-services";
export declare const PluginStatus: Schema.Struct<{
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
        /** Host-granted capabilities; a declaration alone does not isolate code. */
        readonly permissions: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    }>;
    readonly source: Schema.Literals<readonly ["builtin", "local", "registry"]>;
    readonly enabled: Schema.Boolean;
    readonly status: Schema.Literals<readonly ["active", "disabled", "error"]>;
    readonly revision: Schema.Int;
    readonly error: Schema.optionalKey<Schema.String>;
    /** Captured immutable plugin tree; device approvals bind to these bytes. */
    readonly contentSha256: Schema.optionalKey<Schema.String>;
    /** Local authoring directory eligible for explicit hot-reload approval. */
    readonly localDevelopmentDirectory: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Resolved by the environment host, relative to its authenticated origin. */
    readonly clientModuleUrl: Schema.optionalKey<Schema.String>;
    /** Immutable declarative native entry, fetched from the owning environment. */
    readonly mobileModuleUrl: Schema.optionalKey<Schema.String>;
}>;
export type PluginStatus = typeof PluginStatus.Type;
export declare const PluginSnapshot: Schema.Struct<{
    readonly revision: Schema.Int;
    readonly plugins: Schema.$Array<Schema.Struct<{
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
            /** Host-granted capabilities; a declaration alone does not isolate code. */
            readonly permissions: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        }>;
        readonly source: Schema.Literals<readonly ["builtin", "local", "registry"]>;
        readonly enabled: Schema.Boolean;
        readonly status: Schema.Literals<readonly ["active", "disabled", "error"]>;
        readonly revision: Schema.Int;
        readonly error: Schema.optionalKey<Schema.String>;
        /** Captured immutable plugin tree; device approvals bind to these bytes. */
        readonly contentSha256: Schema.optionalKey<Schema.String>;
        /** Local authoring directory eligible for explicit hot-reload approval. */
        readonly localDevelopmentDirectory: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** Resolved by the environment host, relative to its authenticated origin. */
        readonly clientModuleUrl: Schema.optionalKey<Schema.String>;
        /** Immutable declarative native entry, fetched from the owning environment. */
        readonly mobileModuleUrl: Schema.optionalKey<Schema.String>;
    }>>;
}>;
export type PluginSnapshot = typeof PluginSnapshot.Type;
export declare const PluginListInput: Schema.Struct<{
    readonly query: Schema.optionalKey<Schema.String>;
}>;
export type PluginListInput = typeof PluginListInput.Type;
export declare const PluginSearchInput: Schema.Struct<{
    readonly query: Schema.optionalKey<Schema.String>;
}>;
export type PluginSearchInput = PluginListInput;
export declare const PluginSetEnabledInput: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly enabled: Schema.Boolean;
}>;
export type PluginSetEnabledInput = typeof PluginSetEnabledInput.Type;
export declare const PluginReloadInput: Schema.Struct<{
    readonly id: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type PluginReloadInput = typeof PluginReloadInput.Type;
/** Extension-owned methods validate their own input and output inside this envelope. */
export declare const PluginInvokeInput: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly method: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly input: Schema.optionalKey<Schema.Unknown>;
}>;
export type PluginInvokeInput = typeof PluginInvokeInput.Type;
export declare const PluginInvokeResult: Schema.Struct<{
    readonly output: Schema.Unknown;
}>;
export type PluginInvokeResult = typeof PluginInvokeResult.Type;
export declare const PluginAuthoringTopic: Schema.Literals<readonly ["overview", "thread-panel", "composer-banner", "working-timer", "feature", "service", "provider"]>;
export declare const PluginAuthoringGuideInput: Schema.Struct<{
    readonly topic: Schema.optionalKey<Schema.Literals<readonly ["overview", "thread-panel", "composer-banner", "working-timer", "feature", "service", "provider"]>>;
    readonly id: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type PluginAuthoringGuideInput = typeof PluginAuthoringGuideInput.Type;
export declare const PluginAuthoringGuide: Schema.Struct<{
    readonly apiVersion: Schema.Literal<1>;
    readonly pluginDirectory: Schema.String;
    readonly workflow: Schema.$Array<Schema.String>;
    readonly rules: Schema.$Array<Schema.String>;
    readonly components: Schema.$Array<Schema.Struct<{
        readonly api: Schema.String;
        readonly purpose: Schema.String;
    }>>;
    readonly recipes: Schema.$Array<Schema.Struct<{
        readonly topic: Schema.Literals<readonly ["overview", "thread-panel", "composer-banner", "working-timer", "feature", "service", "provider"]>;
        readonly purpose: Schema.String;
        readonly permissions: Schema.$Array<Schema.String>;
        readonly notes: Schema.$Array<Schema.String>;
        readonly files: Schema.$Array<Schema.Struct<{
            readonly path: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly content: Schema.String;
        }>>;
    }>>;
    readonly services: Schema.$Array<Schema.Struct<{
        readonly key: Schema.String;
        readonly pluginId: Schema.String;
        readonly members: Schema.$Array<Schema.String>;
        readonly bindings: Schema.Int;
        readonly enabled: Schema.Boolean;
        readonly lifecycle: Schema.Boolean;
        readonly scopes: Schema.$Array<Schema.String>;
    }>>;
}>;
export type PluginAuthoringGuide = typeof PluginAuthoringGuide.Type;
declare const PluginError_base: Schema.Class<PluginError, Schema.TaggedStruct<"PluginError", {
    readonly message: Schema.String;
    readonly id: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>, import("effect/Cause").YieldableError>;
export declare class PluginError extends PluginError_base {
}
/** Bundled feature identities are shared across hosts; implementation stays in each client. */
export declare const BUILTIN_PLUGIN_MANIFESTS: readonly PluginManifest[];
export {};
