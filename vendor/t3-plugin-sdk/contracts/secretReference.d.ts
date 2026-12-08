import * as Schema from "effect/Schema";
export declare const SecretProviderSlug: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export declare const SecretProviderId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
export type SecretProviderId = typeof SecretProviderId.Type;
export declare const SecretReferencePath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
/** Points at a secret held by a configured secret provider; the secret itself is never stored. */
export declare const SecretReference: Schema.Struct<{
    readonly provider: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "SecretProviderId">;
    readonly reference: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type SecretReference = typeof SecretReference.Type;
