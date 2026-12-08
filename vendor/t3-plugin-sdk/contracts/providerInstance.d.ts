import * as Schema from "effect/Schema";
export declare const ProviderDriverKind: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
export type ProviderDriverKind = typeof ProviderDriverKind.Type;
export declare const isProviderDriverKind: <I>(input: I) => input is I & string & import("effect/Brand").Brand<"ProviderDriverKind">;
export declare const ProviderInstanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
export type ProviderInstanceId = typeof ProviderInstanceId.Type;
export declare const ProviderInstanceEnvironmentVariableName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export type ProviderInstanceEnvironmentVariableName = typeof ProviderInstanceEnvironmentVariableName.Type;
export declare const ProviderInstanceEnvironmentVariable: Schema.decodeTo<Schema.toType<Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly value: Schema.Union<readonly [Schema.String, Schema.Struct<{
        readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
        readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>]>;
    readonly sensitive: Schema.Boolean;
    readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
}>>, Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly value: Schema.withDecodingDefault<Schema.String, never>;
    readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
    readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
    readonly secret: Schema.optionalKey<Schema.Struct<{
        readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
        readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>;
}>, never, never>;
export type ProviderInstanceEnvironmentVariable = typeof ProviderInstanceEnvironmentVariable.Type;
export declare const ProviderInstanceEnvironment: Schema.$Array<Schema.decodeTo<Schema.toType<Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly value: Schema.Union<readonly [Schema.String, Schema.Struct<{
        readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
        readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>]>;
    readonly sensitive: Schema.Boolean;
    readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
}>>, Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly value: Schema.withDecodingDefault<Schema.String, never>;
    readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
    readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
    readonly secret: Schema.optionalKey<Schema.Struct<{
        readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
        readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>;
}>, never, never>>;
export type ProviderInstanceEnvironment = typeof ProviderInstanceEnvironment.Type;
/** What drivers receive: every secret reference has been read into a plain value. */
export type ResolvedProviderInstanceEnvironment = ReadonlyArray<Omit<ProviderInstanceEnvironmentVariable, "value"> & {
    readonly value: string;
}>;
/** Whether T3 may read this provider's local usage files and sign-in. Unset means not asked yet. */
export declare const ProviderUsageAccess: Schema.Literals<readonly ["allowed", "denied"]>;
export type ProviderUsageAccess = typeof ProviderUsageAccess.Type;
/** Drivers decode their own config; unknown-driver envelopes round-trip verbatim across versions. */
export declare const ProviderInstanceConfig: Schema.Struct<{
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly displayName: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly accentColor: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly environment: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.toType<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.Union<readonly [Schema.String, Schema.Struct<{
            readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
            readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>]>;
        readonly sensitive: Schema.Boolean;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
    }>>, Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.withDecodingDefault<Schema.String, never>;
        readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        readonly secret: Schema.optionalKey<Schema.Struct<{
            readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
            readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>, never, never>>>;
    readonly enabled: Schema.optionalKey<Schema.Boolean>;
    readonly usageAccess: Schema.optionalKey<Schema.Literals<readonly ["allowed", "denied"]>>;
    readonly config: Schema.optionalKey<Schema.Unknown>;
}>;
export type ProviderInstanceConfig = typeof ProviderInstanceConfig.Type;
/** The user's answer recorded on an instance; a default instance with no entry gets one. */
export declare const withProviderUsageAccess: (instance: ProviderInstanceConfig | undefined, driver: ProviderDriverKind, usageAccess: ProviderUsageAccess) => ProviderInstanceConfig;
export declare const ProviderInstanceMutation: Schema.Union<readonly [Schema.Struct<{
    readonly operation: Schema.Literal<"create">;
    readonly instanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
    readonly instance: Schema.Struct<{
        readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
        readonly displayName: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly accentColor: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly environment: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.toType<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.Union<readonly [Schema.String, Schema.Struct<{
                readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
                readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
            readonly sensitive: Schema.Boolean;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        }>>, Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly secret: Schema.optionalKey<Schema.Struct<{
                readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
                readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>, never, never>>>;
        readonly enabled: Schema.optionalKey<Schema.Boolean>;
        readonly usageAccess: Schema.optionalKey<Schema.Literals<readonly ["allowed", "denied"]>>;
        readonly config: Schema.optionalKey<Schema.Unknown>;
    }>;
}>, Schema.Struct<{
    readonly operation: Schema.Literal<"upsert">;
    readonly instanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
    readonly instance: Schema.Struct<{
        readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
        readonly displayName: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly accentColor: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly environment: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.toType<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.Union<readonly [Schema.String, Schema.Struct<{
                readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
                readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>]>;
            readonly sensitive: Schema.Boolean;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        }>>, Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly secret: Schema.optionalKey<Schema.Struct<{
                readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
                readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>, never, never>>>;
        readonly enabled: Schema.optionalKey<Schema.Boolean>;
        readonly usageAccess: Schema.optionalKey<Schema.Literals<readonly ["allowed", "denied"]>>;
        readonly config: Schema.optionalKey<Schema.Unknown>;
    }>;
}>, Schema.Struct<{
    readonly operation: Schema.Literal<"remove">;
    readonly instanceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">;
}>]>;
export type ProviderInstanceMutation = typeof ProviderInstanceMutation.Type;
export declare const ProviderInstanceConfigMap: Schema.$Record<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">, Schema.Struct<{
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    readonly displayName: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly accentColor: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly environment: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.toType<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.Union<readonly [Schema.String, Schema.Struct<{
            readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
            readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>]>;
        readonly sensitive: Schema.Boolean;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
    }>>, Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.withDecodingDefault<Schema.String, never>;
        readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        readonly secret: Schema.optionalKey<Schema.Struct<{
            readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
            readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>, never, never>>>;
    readonly enabled: Schema.optionalKey<Schema.Boolean>;
    readonly usageAccess: Schema.optionalKey<Schema.Literals<readonly ["allowed", "denied"]>>;
    readonly config: Schema.optionalKey<Schema.Unknown>;
}>>;
export type ProviderInstanceConfigMap = typeof ProviderInstanceConfigMap.Type;
/** Driver-kind ids keep stored selections routable without migration. */
export declare const defaultInstanceIdForDriver: (driver: ProviderDriverKind) => ProviderInstanceId;
