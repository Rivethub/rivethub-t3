import * as Schema from "effect/Schema";
/**
 * T3 Connect host requests: a machine without an account token asks to join an
 * account, and a signed-in device approves or rejects it. `linked` means the host
 * claimed the approval once. It never authorizes another link. Terminal states
 * never change again.
 */
export declare const RelayHostRequestStatus: Schema.Literals<readonly ["pending", "approved", "linked", "rejected", "cancelled", "expired"]>;
export type RelayHostRequestStatus = typeof RelayHostRequestStatus.Type;
export declare const RelayHostRequestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export type RelayHostRequestId = typeof RelayHostRequestId.Type;
/** What the machine says about itself. Clients label it as reported, never as verified. */
export declare const RelayHostRequestReported: Schema.Struct<{
    readonly hostName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly platform: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly arch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly version: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type RelayHostRequestReported = typeof RelayHostRequestReported.Type;
/** What the relay saw from the request's network. Never the IP address. */
export declare const RelayHostRequestObserved: Schema.Struct<{
    readonly country: Schema.NullOr<Schema.String>;
    readonly city: Schema.NullOr<Schema.String>;
    readonly asOrganization: Schema.NullOr<Schema.String>;
}>;
export type RelayHostRequestObserved = typeof RelayHostRequestObserved.Type;
/** The account-side view of a request. Clients derive the verification code from these fields. */
export declare const RelayHostRequest: Schema.Struct<{
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly status: Schema.Literals<readonly ["pending", "approved", "linked", "rejected", "cancelled", "expired"]>;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly environmentPublicKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly hostKeyThumbprint: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly managedTunnelsEnabled: Schema.Boolean;
    readonly reported: Schema.Struct<{
        readonly hostName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly platform: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly arch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly version: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>;
    readonly observed: Schema.NullOr<Schema.Struct<{
        readonly country: Schema.NullOr<Schema.String>;
        readonly city: Schema.NullOr<Schema.String>;
        readonly asOrganization: Schema.NullOr<Schema.String>;
    }>>;
    readonly createdAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly lastSeenAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly expiresAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly decidedAt: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type RelayHostRequest = typeof RelayHostRequest.Type;
export declare const RelayListHostRequestsResponse: Schema.Struct<{
    readonly requests: Schema.$Array<Schema.Struct<{
        readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly status: Schema.Literals<readonly ["pending", "approved", "linked", "rejected", "cancelled", "expired"]>;
        readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
        readonly environmentPublicKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly hostKeyThumbprint: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly managedTunnelsEnabled: Schema.Boolean;
        readonly reported: Schema.Struct<{
            readonly hostName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly platform: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly arch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly version: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>;
        readonly observed: Schema.NullOr<Schema.Struct<{
            readonly country: Schema.NullOr<Schema.String>;
            readonly city: Schema.NullOr<Schema.String>;
            readonly asOrganization: Schema.NullOr<Schema.String>;
        }>>;
        readonly createdAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly lastSeenAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly expiresAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly decidedAt: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>;
}>;
export type RelayListHostRequestsResponse = typeof RelayListHostRequestsResponse.Type;
export declare const RelayHostRequestParams: Schema.Struct<{
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
/** Approving names the exact key the approver saw, so a different key can never ride along. */
export declare const RelayApproveHostRequestPayload: Schema.Struct<{
    readonly hostKeyThumbprint: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type RelayApproveHostRequestPayload = typeof RelayApproveHostRequestPayload.Type;
export declare const RelayHostRequestCreateProofPayload: Schema.Struct<{
    readonly action: Schema.Literal<"create">;
    readonly address: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly managedTunnelsEnabled: Schema.Boolean;
    readonly reported: Schema.Struct<{
        readonly hostName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly platform: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly arch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly version: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>;
    readonly iss: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly aud: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sub: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly jti: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly iat: Schema.Int;
    readonly exp: Schema.Int;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly environmentPublicKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type RelayHostRequestCreateProofPayload = typeof RelayHostRequestCreateProofPayload.Type;
export declare const RelayHostRequestActionProofPayload: Schema.Struct<{
    readonly action: Schema.Literals<readonly ["poll", "cancel"]>;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly iss: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly aud: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sub: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly jti: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly iat: Schema.Int;
    readonly exp: Schema.Int;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly environmentPublicKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type RelayHostRequestActionProofPayload = typeof RelayHostRequestActionProofPayload.Type;
export declare const RelayHostRequestProofRequest: Schema.Struct<{
    readonly proof: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type RelayHostRequestProofRequest = typeof RelayHostRequestProofRequest.Type;
/** The host-side view. It never names the account or address the request went to. */
export declare const RelayHostRequestHostView: Schema.Struct<{
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly status: Schema.Literals<readonly ["pending", "approved", "linked", "rejected", "cancelled", "expired"]>;
    readonly expiresAt: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** A link challenge for the approving account, present only while approved. */
    readonly challenge: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type RelayHostRequestHostView = typeof RelayHostRequestHostView.Type;
export declare const RelayHostRequestInvalidReason: Schema.Literals<readonly ["invalid_proof", "invalid_address", "key_mismatch"]>;
export type RelayHostRequestInvalidReason = typeof RelayHostRequestInvalidReason.Type;
declare const RelayHostRequestInvalidError_base: Schema.Class<RelayHostRequestInvalidError, Schema.TaggedStruct<"RelayHostRequestInvalidError", {
    readonly code: Schema.Literal<"host_request_invalid">;
    readonly reason: Schema.Literals<readonly ["invalid_proof", "invalid_address", "key_mismatch"]>;
    readonly traceId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, import("effect/Cause").YieldableError>;
export declare class RelayHostRequestInvalidError extends RelayHostRequestInvalidError_base {
    get message(): string;
}
declare const RelayHostRequestNotFoundError_base: Schema.Class<RelayHostRequestNotFoundError, Schema.TaggedStruct<"RelayHostRequestNotFoundError", {
    readonly code: Schema.Literal<"host_request_not_found">;
    readonly traceId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, import("effect/Cause").YieldableError>;
/** Same answer for a missing request and one addressed to someone else. */
export declare class RelayHostRequestNotFoundError extends RelayHostRequestNotFoundError_base {
    get message(): string;
}
declare const RelayHostRequestConflictError_base: Schema.Class<RelayHostRequestConflictError, Schema.TaggedStruct<"RelayHostRequestConflictError", {
    readonly code: Schema.Literal<"host_request_conflict">;
    readonly status: Schema.Literals<readonly ["pending", "approved", "linked", "rejected", "cancelled", "expired"]>;
    readonly traceId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, import("effect/Cause").YieldableError>;
/** The request already left the state this action needs; `status` is where it is now. */
export declare class RelayHostRequestConflictError extends RelayHostRequestConflictError_base {
    get message(): string;
}
declare const RelayHostRequestRateLimitedError_base: Schema.Class<RelayHostRequestRateLimitedError, Schema.TaggedStruct<"RelayHostRequestRateLimitedError", {
    readonly code: Schema.Literal<"host_request_rate_limited">;
    readonly traceId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, import("effect/Cause").YieldableError>;
export declare class RelayHostRequestRateLimitedError extends RelayHostRequestRateLimitedError_base {
    get message(): string;
}
export {};
