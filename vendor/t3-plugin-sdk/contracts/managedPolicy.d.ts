import * as Schema from "effect/Schema";
import { ProviderDriverKind } from "./providerInstance.ts";
import { RuntimeMode } from "./providerPolicy.ts";
/**
 * One server setting an administrator manages, keyed in the policy by its dot path in the
 * encoded `ServerSettings` (for example `storageCleanup.logsAfterDays`). `locked: false`
 * replaces the built-in default; `locked: true` also stops users and agents from changing it.
 */
export declare const ManagedPolicySetting: Schema.Struct<{
    readonly value: Schema.Unknown;
    readonly locked: Schema.Boolean;
}>;
export type ManagedPolicySetting = typeof ManagedPolicySetting.Type;
/**
 * Fields an administrator pins on every instance of one driver, merged over the user's instance
 * when settings are read. `binaryPath` and `launchArgs` land in the driver's `config`, so a driver
 * without that config field rejects the policy. `locked: false` fills only what the user left empty.
 */
export declare const ManagedProviderInstance: Schema.Struct<{
    readonly locked: Schema.Boolean;
    readonly environment: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.String;
    }>>>;
    readonly binaryPath: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly launchArgs: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type ManagedProviderInstance = typeof ManagedProviderInstance.Type;
export declare const ManagedProviderLimits: Schema.Struct<{
    /** Only these drivers run; instances of any other driver show as unavailable. */
    readonly allowedDrivers: Schema.optionalKey<Schema.NonEmptyArray<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">>>;
    readonly instances: Schema.optionalKey<Schema.$Record<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">, Schema.Struct<{
        readonly locked: Schema.Boolean;
        readonly environment: Schema.optionalKey<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.String;
        }>>>;
        readonly binaryPath: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly launchArgs: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>>;
}>;
export type ManagedProviderLimits = typeof ManagedProviderLimits.Type;
/**
 * How T3 Code updates itself. `auto` is the default: it checks, and installs only when a user
 * asks. `off` never checks, for machines that get T3 Code through MDM.
 */
export declare const ManagedUpdatesMode: Schema.Literals<readonly ["auto", "off"]>;
export type ManagedUpdatesMode = typeof ManagedUpdatesMode.Type;
export declare const ManagedUpdatesPolicy: Schema.Struct<{
    readonly mode: Schema.Literals<readonly ["auto", "off"]>;
    /** A generic electron-updater feed the desktop app updates from instead of GitHub. */
    readonly feedUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** `false` makes the nightly channel unavailable. */
    readonly allowNightly: Schema.optionalKey<Schema.Boolean>;
}>;
export type ManagedUpdatesPolicy = typeof ManagedUpdatesPolicy.Type;
/** A kind of client the server may accept, mapped onto `ServerAuthPolicy`. */
export declare const ManagedPolicyClient: Schema.Literals<readonly ["desktop", "local-browser", "remote"]>;
export type ManagedPolicyClient = typeof ManagedPolicyClient.Type;
/**
 * Restrictions that are not settings: users cannot opt out of them anywhere. For the boolean
 * capabilities, omitted means allowed and only `false` restricts.
 */
export declare const ManagedPolicyLimits: Schema.Struct<{
    /** The broadest runtime mode any thread may be created in, switched to, or run turns in. */
    readonly maxRuntimeMode: Schema.optionalKey<Schema.Literals<readonly ["approval-required", "auto-accept-edits", "auto", "full-access"]>>;
    /** Clients the server accepts. Without `remote`, nothing off this machine can pair. */
    readonly clients: Schema.optionalKey<Schema.NonEmptyArray<Schema.Literals<readonly ["desktop", "local-browser", "remote"]>>>;
    /** `false` turns T3 Connect off and unlinks this machine. */
    readonly connect: Schema.optionalKey<Schema.Boolean>;
    readonly webhookTasks: Schema.optionalKey<Schema.Boolean>;
    /** Can only turn product analytics off, never force it on. */
    readonly telemetry: Schema.optionalKey<Schema.Boolean>;
    readonly browserCookieImport: Schema.optionalKey<Schema.Boolean>;
    /** `false` turns the preview tunnel off: no client reaches this machine's loopback ports. */
    readonly previewTunnel: Schema.optionalKey<Schema.Boolean>;
    /** `false` turns a project's `worktreeLayout` commands off: none runs, approved or not. */
    readonly worktreeLayoutCommands: Schema.optionalKey<Schema.Boolean>;
    readonly providers: Schema.optionalKey<Schema.Struct<{
        /** Only these drivers run; instances of any other driver show as unavailable. */
        readonly allowedDrivers: Schema.optionalKey<Schema.NonEmptyArray<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">>>;
        readonly instances: Schema.optionalKey<Schema.$Record<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">, Schema.Struct<{
            readonly locked: Schema.Boolean;
            readonly environment: Schema.optionalKey<Schema.$Array<Schema.Struct<{
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.String;
            }>>>;
            readonly binaryPath: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly launchArgs: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>>;
    }>>;
    readonly updates: Schema.optionalKey<Schema.Struct<{
        readonly mode: Schema.Literals<readonly ["auto", "off"]>;
        /** A generic electron-updater feed the desktop app updates from instead of GitHub. */
        readonly feedUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** `false` makes the nightly channel unavailable. */
        readonly allowNightly: Schema.optionalKey<Schema.Boolean>;
    }>>;
}>;
export type ManagedPolicyLimits = typeof ManagedPolicyLimits.Type;
/** The limits clients see: what the server enforces, which can be broader than the file says. */
export declare const ManagedPolicySummaryLimits: Schema.Struct<{
    readonly maxRuntimeMode: Schema.optionalKey<Schema.Literals<readonly ["approval-required", "auto-accept-edits", "auto", "full-access"]>>;
    readonly clients: Schema.optionalKey<Schema.NonEmptyArray<Schema.Literals<readonly ["desktop", "local-browser", "remote"]>>>;
    /** `false` also when `clients` leaves out `remote`, since Connect is remote access. */
    readonly connect: Schema.optionalKey<Schema.Boolean>;
    readonly webhookTasks: Schema.optionalKey<Schema.Boolean>;
    readonly telemetry: Schema.optionalKey<Schema.Boolean>;
    readonly browserCookieImport: Schema.optionalKey<Schema.Boolean>;
    readonly previewTunnel: Schema.optionalKey<Schema.Boolean>;
    readonly worktreeLayoutCommands: Schema.optionalKey<Schema.Boolean>;
    readonly providers: Schema.optionalKey<Schema.Struct<{
        /** Absent means every driver is allowed. */
        readonly allowedDrivers: Schema.optionalKey<Schema.NonEmptyArray<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">>>;
        /**
         * Per driver, the instance fields users cannot change, as dot paths into the instance
         * envelope: `config.binaryPath`, `config.launchArgs`, `environment.<NAME>`. A bare
         * `environment` means every variable, as under `maxRuntimeMode`, where each driver's
         * launch configuration belongs to the administrator.
         */
        readonly lockedInstanceFields: Schema.optionalKey<Schema.$Record<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">, Schema.$Array<Schema.String>>>;
    }>>;
    /** No `feedUrl`: it can carry a token, and only the desktop app, which reads the file, uses it. */
    readonly updates: Schema.optionalKey<Schema.Struct<{
        readonly mode: Schema.Literals<readonly ["auto", "off"]>;
        readonly allowNightly: Schema.optionalKey<Schema.Boolean>;
    }>>;
}>;
export type ManagedPolicySummaryLimits = typeof ManagedPolicySummaryLimits.Type;
/**
 * The machine-wide policy file an administrator deploys. Decoded with excess properties
 * rejected: a key this build does not know might be a restriction it cannot enforce, and
 * starting anyway would look managed without being managed.
 */
export declare const ManagedPolicyDocument: Schema.Struct<{
    readonly schemaVersion: Schema.Literal<1>;
    /** Shown to users as "Managed by <organization>". */
    readonly organization: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly supportUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly settings: Schema.optionalKey<Schema.$Record<Schema.String, Schema.Struct<{
        readonly value: Schema.Unknown;
        readonly locked: Schema.Boolean;
    }>>>;
    readonly limits: Schema.optionalKey<Schema.Struct<{
        /** The broadest runtime mode any thread may be created in, switched to, or run turns in. */
        readonly maxRuntimeMode: Schema.optionalKey<Schema.Literals<readonly ["approval-required", "auto-accept-edits", "auto", "full-access"]>>;
        /** Clients the server accepts. Without `remote`, nothing off this machine can pair. */
        readonly clients: Schema.optionalKey<Schema.NonEmptyArray<Schema.Literals<readonly ["desktop", "local-browser", "remote"]>>>;
        /** `false` turns T3 Connect off and unlinks this machine. */
        readonly connect: Schema.optionalKey<Schema.Boolean>;
        readonly webhookTasks: Schema.optionalKey<Schema.Boolean>;
        /** Can only turn product analytics off, never force it on. */
        readonly telemetry: Schema.optionalKey<Schema.Boolean>;
        readonly browserCookieImport: Schema.optionalKey<Schema.Boolean>;
        /** `false` turns the preview tunnel off: no client reaches this machine's loopback ports. */
        readonly previewTunnel: Schema.optionalKey<Schema.Boolean>;
        /** `false` turns a project's `worktreeLayout` commands off: none runs, approved or not. */
        readonly worktreeLayoutCommands: Schema.optionalKey<Schema.Boolean>;
        readonly providers: Schema.optionalKey<Schema.Struct<{
            /** Only these drivers run; instances of any other driver show as unavailable. */
            readonly allowedDrivers: Schema.optionalKey<Schema.NonEmptyArray<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">>>;
            readonly instances: Schema.optionalKey<Schema.$Record<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">, Schema.Struct<{
                readonly locked: Schema.Boolean;
                readonly environment: Schema.optionalKey<Schema.$Array<Schema.Struct<{
                    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly value: Schema.String;
                }>>>;
                readonly binaryPath: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly launchArgs: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>>>;
        }>>;
        readonly updates: Schema.optionalKey<Schema.Struct<{
            readonly mode: Schema.Literals<readonly ["auto", "off"]>;
            /** A generic electron-updater feed the desktop app updates from instead of GitHub. */
            readonly feedUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /** `false` makes the nightly channel unavailable. */
            readonly allowNightly: Schema.optionalKey<Schema.Boolean>;
        }>>;
    }>>;
}>;
export type ManagedPolicyDocument = typeof ManagedPolicyDocument.Type;
/** What clients learn about the policy: enough to explain a locked control, no values. */
export declare const ManagedPolicySummary: Schema.Struct<{
    readonly organization: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly supportUrl: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Dot paths into `ServerSettings` that users cannot change. */
    readonly lockedSettings: Schema.$Array<Schema.String>;
    /** What the server enforces; a missing key means no limit. */
    readonly limits: Schema.optionalKey<Schema.Struct<{
        readonly maxRuntimeMode: Schema.optionalKey<Schema.Literals<readonly ["approval-required", "auto-accept-edits", "auto", "full-access"]>>;
        readonly clients: Schema.optionalKey<Schema.NonEmptyArray<Schema.Literals<readonly ["desktop", "local-browser", "remote"]>>>;
        /** `false` also when `clients` leaves out `remote`, since Connect is remote access. */
        readonly connect: Schema.optionalKey<Schema.Boolean>;
        readonly webhookTasks: Schema.optionalKey<Schema.Boolean>;
        readonly telemetry: Schema.optionalKey<Schema.Boolean>;
        readonly browserCookieImport: Schema.optionalKey<Schema.Boolean>;
        readonly previewTunnel: Schema.optionalKey<Schema.Boolean>;
        readonly worktreeLayoutCommands: Schema.optionalKey<Schema.Boolean>;
        readonly providers: Schema.optionalKey<Schema.Struct<{
            /** Absent means every driver is allowed. */
            readonly allowedDrivers: Schema.optionalKey<Schema.NonEmptyArray<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">>>;
            /**
             * Per driver, the instance fields users cannot change, as dot paths into the instance
             * envelope: `config.binaryPath`, `config.launchArgs`, `environment.<NAME>`. A bare
             * `environment` means every variable, as under `maxRuntimeMode`, where each driver's
             * launch configuration belongs to the administrator.
             */
            readonly lockedInstanceFields: Schema.optionalKey<Schema.$Record<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">, Schema.$Array<Schema.String>>>;
        }>>;
        /** No `feedUrl`: it can carry a token, and only the desktop app, which reads the file, uses it. */
        readonly updates: Schema.optionalKey<Schema.Struct<{
            readonly mode: Schema.Literals<readonly ["auto", "off"]>;
            readonly allowNightly: Schema.optionalKey<Schema.Boolean>;
        }>>;
    }>>;
}>;
export type ManagedPolicySummary = typeof ManagedPolicySummary.Type;
/** The message every surface shows when the policy stops an update. */
export declare function managedUpdatesMessage(organization: string): string;
/** The message when the policy allows only stable releases. */
export declare function managedNightlyDeniedMessage(organization: string): string;
/** Whether `path` is locked itself, sits inside a locked setting, or contains one. */
export declare function isManagedSettingPath(summary: Pick<ManagedPolicySummary, "lockedSettings"> | undefined, path: string): boolean;
/** The one shape users see when policy refuses something: "Example Corp's policy does not allow webhook tasks." */
export declare function managedPolicyDeniedMessage(organization: string, capability: string): string;
/** "Example Corp limits threads to Auto-accept edits." */
export declare function managedRuntimeModeCeilingMessage(organization: string, ceiling: RuntimeMode): string;
/** Why `mode` is unavailable on an environment with `summary`, or undefined when it is allowed. */
export declare function managedRuntimeModeDenial(summary: ManagedPolicySummary | undefined, mode: RuntimeMode): string | undefined;
/**
 * `mode` when the policy allows it, else the broadest of `modes` (narrowest first) that it does:
 * where a thread or task above the ceiling switches down to. Undefined when none is allowed.
 */
export declare function clampManagedRuntimeMode(summary: ManagedPolicySummary | undefined, mode: RuntimeMode, modes?: ReadonlyArray<RuntimeMode>): RuntimeMode | undefined;
declare const CAPABILITY_LABELS: {
    readonly remoteClients: "connecting from other devices";
    readonly connect: "T3 Connect";
    readonly webhookTasks: "webhook tasks";
    readonly browserCookieImport: "importing browser cookies";
    readonly previewTunnel: "opening this machine's local servers on other devices";
    readonly worktreeLayoutCommands: "project worktree layout commands";
};
/** Why a capability is unavailable on an environment with `summary`, or undefined when allowed. */
export declare function managedCapabilityDenial(summary: ManagedPolicySummary | undefined, capability: keyof typeof CAPABILITY_LABELS): string | undefined;
/** Whether the preview tunnel serves: the setting is on and no policy switches it off. */
export declare function allowsPreviewTunnel(config: {
    readonly settings: {
        readonly enablePreviewTunnel: boolean;
    };
    readonly managedPolicy?: ManagedPolicySummary | undefined;
}): boolean;
/** Whether the policy lets `driver` run; clients name it with their own provider label. */
export declare function isManagedDriverAllowed(summary: ManagedPolicySummary | undefined, driver: ProviderDriverKind): boolean;
/** Why updates are unavailable on an environment with `summary`, or undefined when allowed. */
export declare function managedUpdatesDenial(summary: ManagedPolicySummary | undefined): string | undefined;
export {};
