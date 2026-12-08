import * as Schema from "effect/Schema";
/**
 * A link from this environment to another one (the peer). This environment
 * signed in to the peer's `/mcp` as an outside agent, with a pairing code from
 * the peer, so its agents can work there. The peer enforces the access chosen
 * at linking, and revokes the link from its own Connections.
 */
export declare const PeerLink: Schema.Struct<{
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly label: Schema.String;
    /** Addresses the peer was linked at, tried in order. */
    readonly urls: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly access: Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>;
    readonly linkedAt: Schema.DateTimeUtc;
    readonly expiresAt: Schema.DateTimeUtc;
    readonly lastReachedAt: Schema.NullOr<Schema.DateTimeUtc>;
    readonly lastError: Schema.NullOr<Schema.String>;
}>;
export type PeerLink = typeof PeerLink.Type;
/** Whether a link can be used now, as worked out when it is listed. */
export declare const PeerLinkStatus: Schema.Literals<readonly ["reachable", "unreachable", "expired"]>;
export type PeerLinkStatus = typeof PeerLinkStatus.Type;
export declare const PeerLinkSummary: Schema.Struct<{
    readonly status: Schema.Literals<readonly ["reachable", "unreachable", "expired"]>;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly label: Schema.String;
    /** Addresses the peer was linked at, tried in order. */
    readonly urls: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly access: Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>;
    readonly linkedAt: Schema.DateTimeUtc;
    readonly expiresAt: Schema.DateTimeUtc;
    readonly lastReachedAt: Schema.NullOr<Schema.DateTimeUtc>;
    readonly lastError: Schema.NullOr<Schema.String>;
}>;
export type PeerLinkSummary = typeof PeerLinkSummary.Type;
/**
 * A link's name only, for a client that may read threads here but not manage access: enough to
 * name and open a linked environment's threads, without its addresses, access or health.
 */
export declare const PeerLinkName: Schema.Struct<{
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly label: Schema.String;
}>;
export type PeerLinkName = typeof PeerLinkName.Type;
export declare const PeerLinkCreateInput: Schema.Struct<{
    /** Where the peer answers: an https, Tailscale, LAN or loopback base URL. */
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** More addresses for the same peer, tried after `url`. */
    readonly alternateUrls: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** A pairing code from the peer (`t3 pair` there, or its Connections settings). */
    readonly pairingCode: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly access: Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>;
    /**
     * The environment the user means. Addresses that answer as another one are
     * skipped, and only those that answer as this one are kept.
     */
    readonly expectedEnvironmentId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
    /** What the user calls that environment, to name it when it cannot be reached. */
    readonly expectedLabel: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type PeerLinkCreateInput = typeof PeerLinkCreateInput.Type;
export declare const PeerLinkRemoveInput: Schema.Struct<{
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
}>;
export type PeerLinkRemoveInput = typeof PeerLinkRemoveInput.Type;
export declare const PeerLinkRemoveResult: Schema.Struct<{
    readonly removed: Schema.Boolean;
    readonly endedThere: Schema.optionalKey<Schema.Boolean>;
}>;
export type PeerLinkRemoveResult = typeof PeerLinkRemoveResult.Type;
declare const PeerLinkError_base: Schema.Class<PeerLinkError, Schema.TaggedStruct<"PeerLinkError", {
    readonly reason: Schema.Literals<readonly ["unreachable", "not_a_t3_environment", "incompatible", "self", "pairing_rejected", "expired", "unknown_link", "storage", "disabled"]>;
    readonly message: Schema.String;
    /** The environment that answered at the addresses of the one the user picked, when one did. */
    readonly answeredAs: Schema.optionalKey<Schema.String>;
    readonly cause: Schema.optionalKey<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
/** Why linking or calling a peer failed, in words a user can act on. */
export declare class PeerLinkError extends PeerLinkError_base {
}
/** What went wrong with one link, as a batch reports it per machine. */
export type PeerLinkFailureKind = "unreachable" | "code_refused" | "wrong_environment" | "other";
export declare const peerLinkFailureKind: (error: Pick<PeerLinkError, "reason" | "answeredAs">) => PeerLinkFailureKind;
export declare const PEER_LINK_THREAD_STREAM_ROUTE = "/api/links/thread/stream";
export declare const PEER_LINK_THREAD_HISTORY_ROUTE = "/api/links/thread/history";
export declare const PEER_LINK_THREAD_ITEM_ROUTE = "/api/links/thread/item";
/** A thread on a linked environment, as a client of this environment names it. */
export declare const PeerLinkThreadInput: Schema.Struct<{
    /** The linked environment the thread lives in. */
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
}>;
export type PeerLinkThreadInput = typeof PeerLinkThreadInput.Type;
export declare const PeerLinkSubscribeThreadInput: Schema.Struct<{
    /** Opt in to compact snapshots where local turn items appear once in `visibleTurnItems`. */
    readonly acceptCompactTurnItems: Schema.optional<Schema.Boolean>;
    /** Opt in to body deduplication within the initial bounded snapshot. */
    readonly acceptDedupedBodies: Schema.optional<Schema.Boolean>;
    /** The linked environment the thread lives in. */
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
}>;
export type PeerLinkSubscribeThreadInput = typeof PeerLinkSubscribeThreadInput.Type;
export declare const PeerLinkThreadHistoryInput: Schema.Struct<{
    /** The `historyCursor` of the snapshot or of the page before. */
    readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** The linked environment the thread lives in. */
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
}>;
export type PeerLinkThreadHistoryInput = typeof PeerLinkThreadHistoryInput.Type;
export declare const PeerLinkThreadItemInput: Schema.Struct<{
    readonly itemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
    /** Unused by the server; a client keys its cache on it, as for its own threads' items. */
    readonly revision: Schema.optional<Schema.String>;
    /** The linked environment the thread lives in. */
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
}>;
export type PeerLinkThreadItemInput = typeof PeerLinkThreadItemInput.Type;
declare const PeerLinkThreadReadError_base: Schema.Class<PeerLinkThreadReadError, Schema.TaggedStruct<"PeerLinkThreadReadError", {
    readonly reason: Schema.Literals<readonly ["disabled", "unknown_link", "expired", "rejected", "unreachable", "thread_not_found", "incompatible"]>;
    /** What this environment calls the linked one, when it still has the link. */
    readonly label: Schema.NullOr<Schema.String>;
    readonly message: Schema.String;
    /** The failure underneath, when the read got as far as the link or the linked environment. */
    readonly cause: Schema.optionalKey<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
/** Why a linked environment's thread could not be read, with the reason in words. */
export declare class PeerLinkThreadReadError extends PeerLinkThreadReadError_base {
}
/** A client of this environment asks to pair with one it links to, without typing a code. */
export declare const PeerLinkClientPairingInput: Schema.Struct<{
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
}>;
export type PeerLinkClientPairingInput = typeof PeerLinkClientPairingInput.Type;
/**
 * A client of this environment asks it for a pairing code from one it links to, to link another
 * environment there with: the linked one mints it, so the user fetches none.
 */
export declare const PeerLinkLinkPairingInput: Schema.Struct<{
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    /** The access the new link will have. */
    readonly access: Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>;
}>;
export type PeerLinkLinkPairingInput = typeof PeerLinkLinkPairingInput.Type;
/**
 * A one-time pairing credential from the linked environment, or why this link cannot get one, in
 * which case the user pairs there with a code of their own.
 */
export declare const PeerLinkClientPairingResult: Schema.Union<readonly [Schema.Struct<{
    readonly credential: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly expiresAt: Schema.DateTimeUtc;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly label: Schema.String;
    readonly urls: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly type: Schema.Literal<"credential">;
}>, Schema.Struct<{
    readonly reason: Schema.Literals<readonly ["link_access", "version", "refused", "unreachable"]>;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly label: Schema.String;
    readonly urls: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly type: Schema.Literal<"unsupported">;
}>]>;
export type PeerLinkClientPairingResult = typeof PeerLinkClientPairingResult.Type;
/** What a linking environment asks of the linked one, over the link, for one of its clients. */
export declare const PeerLinkClientPairingRequest: Schema.Struct<{
    /** The client's scopes on the linking environment. The credential never carries more. */
    readonly scopes: Schema.$Array<Schema.Literals<readonly ["orchestration:read", "orchestration:operate", "settings:write", "providers:manage", "environment:maintain", "preview:operate", "diagnostics:read", "terminal:read", "terminal:operate", "filesystem:read", "filesystem:write", "review:write", "source-control:write", "access:read", "access:write", "relay:read", "relay:write", "relay:configure"]>>;
    /** The client's name there, shown in Connections here. */
    readonly clientLabel: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /**
     * Set when the pairing is for a link from another environment, not for the client itself: the
     * credential is then a link pairing code at this access, and `scopes` is not used.
     */
    readonly link: Schema.optionalKey<Schema.Struct<{
        readonly access: Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>;
    }>>;
}>;
export type PeerLinkClientPairingRequest = typeof PeerLinkClientPairingRequest.Type;
export declare const PeerLinkClientPairingCredential: Schema.Struct<{
    readonly credential: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly expiresAt: Schema.DateTimeUtc;
}>;
export type PeerLinkClientPairingCredential = typeof PeerLinkClientPairingCredential.Type;
/**
 * The user's answer to an agent asking to link an environment. The pairing
 * code is used once to link and is never recorded; the thread learns only the
 * outcome and the access the user chose.
 */
export declare const PeerLinkRequestAnswerInput: Schema.Struct<{
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly turnItemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
    readonly answer: Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"link">;
        /** The machine the user picked, when they picked one rather than typing an address. */
        readonly environmentId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
        /** What the client calls that machine. */
        readonly label: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** The addresses the client knows for that machine, most preferred first. */
        readonly urls: Schema.NonEmptyArray<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly access: Schema.Literals<readonly ["read-only", "approval-required", "auto-accept-edits", "auto", "full-access"]>;
        readonly pairingCode: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"use-existing">;
        readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"decline">;
    }>]>;
}>;
export type PeerLinkRequestAnswerInput = typeof PeerLinkRequestAnswerInput.Type;
export declare const PeerLinkRequestFailureReason: Schema.Literals<("load_failed" | "not_found" | "already_answered" | "record_failed")[]>;
export type PeerLinkRequestFailureReason = typeof PeerLinkRequestFailureReason.Type;
declare const PeerLinkRequestError_base: Schema.Class<PeerLinkRequestError, Schema.TaggedStruct<"PeerLinkRequestError", {
    readonly reason: Schema.Literals<("load_failed" | "not_found" | "already_answered" | "record_failed")[]>;
    readonly cause: Schema.optionalKey<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
/**
 * Answering a link request failed before anything was linked. A link the
 * other environment refused is not this error: the card records it as failed.
 */
export declare class PeerLinkRequestError extends PeerLinkRequestError_base {
    get message(): string;
}
declare const ThreadHandoffError_base: Schema.Class<ThreadHandoffError, Schema.TaggedStruct<"ThreadHandoffError", {
    readonly reason: Schema.Literals<readonly ["not_found", "refused", "failed", "project_required"]>;
    readonly message: Schema.String;
    readonly cause: Schema.optionalKey<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
/**
 * Moving a thread to a linked environment failed or was refused. The message
 * says why and what to do; the move itself, when one started, records it too.
 */
export declare class ThreadHandoffError extends ThreadHandoffError_base {
}
export {};
