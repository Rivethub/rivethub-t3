import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import { SecretReference } from "./secretReference.ts";
/**
 * A credential setting: the literal, which is kept in the secret store and redacted for
 * clients, or the secret reference to read it from, which is not itself a secret and is
 * stored and shown as written. Typing a settings field with it is the whole declaration:
 * forms offer a secret provider for it and the server reads the secret for its consumer.
 */
export declare const SettingsSecretValue: Schema.Union<readonly [Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Struct<{
    readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
    readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>]>;
export type SettingsSecretValue = typeof SettingsSecretValue.Type;
export declare const isSecretReference: <I>(input: I) => input is I & {
    readonly provider: string & import("effect/Brand").Brand<"SecretProviderId">;
    readonly reference: string;
};
/** Whether a reference appears anywhere in `value`, such as a settings patch or an RPC payload. */
export declare function containsSecretReference(value: unknown): boolean;
/** The literal a credential setting holds, or `""` when it names a secret instead. */
export declare function settingsSecretLiteral(value: SettingsSecretValue | undefined): string;
declare const SettingsSecretUnresolvedError_base: Schema.Class<SettingsSecretUnresolvedError, Schema.TaggedStruct<"SettingsSecretUnresolvedError", {
    readonly provider: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class SettingsSecretUnresolvedError extends SettingsSecretUnresolvedError_base {
    get message(): string;
}
/**
 * The literal a credential setting holds once its secret is resolved. A reference still in place
 * could not be read, and fails instead of passing for a missing token, so callers that would fall
 * back to another credential cannot silently switch accounts.
 */
export declare const requireSettingsSecretLiteral: (value: SettingsSecretValue | undefined, secretProviders: Readonly<Record<string, {
    readonly label: string;
} | undefined>>) => Effect.Effect<string, SettingsSecretUnresolvedError>;
export declare function acceptsSecretReference(schema: Schema.Top): boolean;
/** Where a reference sits: a field, or one key of a record field. */
export interface SettingsSecretSlot {
    readonly field: string;
    readonly key: string | undefined;
}
interface SettingsSecretReference extends SettingsSecretSlot {
    readonly reference: SecretReference;
}
/** Each declared reference slot of `settings` that holds a reference, in field order. */
export declare function secretReferencesInSettings(schema: Schema.Top, settings: unknown): ReadonlyArray<SettingsSecretReference>;
/** `settings` with each slot set to its value, keeping the other keys of a record field. */
export declare function withSettingsSecrets<Settings extends Readonly<Record<string, unknown>>>(settings: Settings, slots: ReadonlyArray<SettingsSecretSlot & {
    readonly value: string;
}>): Settings;
export declare const SecretSourceCheckResult: Schema.Union<readonly [Schema.TaggedStruct<"Resolved", {}>, Schema.TaggedStruct<"Failed", {
    readonly detail: Schema.String;
}>]>;
export type SecretSourceCheckResult = typeof SecretSourceCheckResult.Type;
export {};
