/** Canvas hosts render screenshots and open tabs on behalf of the server. */
import { Schema } from "effect";
export declare const CanvasListInput: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
}>;
export type CanvasListInput = typeof CanvasListInput.Type;
/** Leaves room for base64 and RPC metadata below the WebSocket message limit. */
export declare const CANVAS_UPLOAD_MAX_BYTES: number;
export declare const CanvasImportUploadInput: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly fileName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.optional<Schema.String>;
}>;
export type CanvasImportUploadInput = typeof CanvasImportUploadInput.Type;
export declare const CanvasImportPayload: Schema.Struct<{
    /** Extension picks the importer: `.pen`, `.fig`, or `.zip`. */
    readonly fileName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly bytesBase64: Schema.String;
}>;
export type CanvasImportPayload = typeof CanvasImportPayload.Type;
export declare const CanvasCreateInput: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    /** Defaults to the imported file's name, or "Untitled". */
    readonly name: Schema.optional<Schema.String>;
    readonly import: Schema.optional<Schema.Struct<{
        /** Extension picks the importer: `.pen`, `.fig`, or `.zip`. */
        readonly fileName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly bytesBase64: Schema.String;
    }>>;
}>;
export type CanvasCreateInput = typeof CanvasCreateInput.Type;
/** The new document's summary; subscribe for its contents. */
export declare const CanvasCreateResult: Schema.Struct<{
    /** Parts of an imported file that were skipped or approximated. */
    readonly warnings: Schema.$Array<Schema.String>;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly name: Schema.String;
    readonly revision: Schema.Int;
    readonly nodeCount: Schema.Int;
    readonly updatedAt: Schema.String;
}>;
export type CanvasCreateResult = typeof CanvasCreateResult.Type;
export declare const CanvasDocumentRefInput: Schema.Struct<{
    readonly documentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type CanvasDocumentRefInput = typeof CanvasDocumentRefInput.Type;
export declare const CanvasApplyOpsInput: Schema.Struct<{
    readonly documentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly ops: Schema.$Array<Schema.Union<readonly [Schema.Struct<{
        readonly op: Schema.Literal<"insert">;
        readonly node: Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly type: Schema.Literals<readonly ["frame", "group", "rect", "ellipse", "line", "path", "text", "image"]>;
            readonly name: Schema.optional<Schema.String>;
            readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly childIds: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
            readonly x: Schema.Number;
            readonly y: Schema.Number;
            readonly width: Schema.Number;
            readonly height: Schema.Number;
            readonly rotation: Schema.optional<Schema.Number>;
            readonly opacity: Schema.optional<Schema.Number>;
            readonly visible: Schema.optional<Schema.Boolean>;
            readonly locked: Schema.optional<Schema.Boolean>;
            readonly clipContent: Schema.optional<Schema.Boolean>;
            readonly blendMode: Schema.optional<Schema.String>;
            readonly fills: Schema.optional<Schema.$Array<Schema.Union<readonly [Schema.Struct<{
                readonly type: Schema.Literal<"solid">;
                readonly color: Schema.String;
            }>, Schema.Struct<{
                readonly type: Schema.Literal<"linear-gradient">;
                readonly angle: Schema.Number;
                readonly stops: Schema.$Array<Schema.Struct<{
                    readonly offset: Schema.Number;
                    readonly color: Schema.String;
                }>>;
            }>, Schema.Struct<{
                readonly type: Schema.Literal<"radial-gradient">;
                readonly stops: Schema.$Array<Schema.Struct<{
                    readonly offset: Schema.Number;
                    readonly color: Schema.String;
                }>>;
                readonly center: Schema.optional<Schema.Struct<{
                    readonly x: Schema.Number;
                    readonly y: Schema.Number;
                }>>;
                readonly size: Schema.optional<Schema.Struct<{
                    readonly width: Schema.Number;
                    readonly height: Schema.Number;
                }>>;
            }>, Schema.Struct<{
                readonly type: Schema.Literal<"image">;
                readonly assetId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly fit: Schema.Literals<readonly ["fill", "fit", "crop", "tile", "stretch"]>;
            }>, Schema.Struct<{
                readonly type: Schema.Literal<"shader">;
                readonly source: Schema.String;
                readonly uniforms: Schema.optional<Schema.$Record<Schema.String, Schema.Union<readonly [Schema.Number, Schema.String, Schema.$Array<Schema.Number>]>>>;
                readonly timeUniform: Schema.optional<Schema.String>;
                readonly resolutionUniform: Schema.optional<Schema.String>;
                readonly opacity: Schema.optional<Schema.Number>;
            }>]>>>;
            readonly strokes: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly color: Schema.String;
                readonly width: Schema.Number;
                readonly align: Schema.optional<Schema.Literals<readonly ["inside", "center", "outside"]>>;
                readonly dash: Schema.optional<Schema.$Array<Schema.Number>>;
            }>>>;
            readonly cornerRadius: Schema.optional<Schema.Union<readonly [Schema.Number, Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>]>>;
            readonly shadows: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly x: Schema.Number;
                readonly y: Schema.Number;
                readonly blur: Schema.Number;
                readonly spread: Schema.Number;
                readonly color: Schema.String;
                readonly inset: Schema.optional<Schema.Boolean>;
            }>>>;
            readonly layerBlur: Schema.optional<Schema.Number>;
            readonly backgroundBlur: Schema.optional<Schema.Number>;
            readonly layout: Schema.optional<Schema.Struct<{
                readonly direction: Schema.Literals<readonly ["row", "column"]>;
                readonly gap: Schema.optional<Schema.Number>;
                readonly padding: Schema.optional<Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>>;
                readonly align: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "stretch"]>>;
                readonly justify: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "space-between"]>>;
                readonly wrap: Schema.optional<Schema.Boolean>;
            }>>;
            readonly text: Schema.optional<Schema.Struct<{
                readonly content: Schema.String;
                readonly fontFamily: Schema.optional<Schema.String>;
                readonly fontSize: Schema.Number;
                readonly fontWeight: Schema.optional<Schema.Number>;
                readonly fontStyle: Schema.optional<Schema.Literals<readonly ["normal", "italic"]>>;
                readonly lineHeight: Schema.optional<Schema.Number>;
                readonly letterSpacing: Schema.optional<Schema.Number>;
                readonly align: Schema.optional<Schema.Literals<readonly ["left", "center", "right", "justify"]>>;
                readonly verticalAlign: Schema.optional<Schema.Literals<readonly ["top", "middle", "bottom"]>>;
                readonly color: Schema.String;
                readonly sizing: Schema.optional<Schema.Literals<readonly ["auto-width", "auto-height", "fixed"]>>;
            }>>;
            readonly path: Schema.optional<Schema.String>;
            readonly animations: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly property: Schema.Literals<readonly ["x", "y", "width", "height", "rotation", "opacity", "scale", "cornerRadius", "fill"]>;
                readonly keyframes: Schema.$Array<Schema.Struct<{
                    readonly offset: Schema.Number;
                    readonly value: Schema.Union<readonly [Schema.Number, Schema.String]>;
                    readonly easing: Schema.optional<Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>>;
                }>>;
                readonly durationMs: Schema.Number;
                readonly delayMs: Schema.optional<Schema.Number>;
                readonly loop: Schema.optional<Schema.Union<readonly [Schema.Boolean, Schema.Number]>>;
                readonly alternate: Schema.optional<Schema.Boolean>;
                readonly trigger: Schema.optional<Schema.Literals<readonly ["load", "hover", "press"]>>;
            }>>>;
            readonly className: Schema.optional<Schema.String>;
        }>;
        readonly index: Schema.optional<Schema.Int>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"update">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly patch: Schema.$Record<Schema.String, Schema.Unknown>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"delete">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"move">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly index: Schema.optional<Schema.Int>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"put-asset">;
        readonly asset: Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly mimeType: Schema.String;
            readonly url: Schema.String;
            readonly width: Schema.optional<Schema.Number>;
            readonly height: Schema.optional<Schema.Number>;
        }>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"rename">;
        readonly name: Schema.String;
    }>]>>;
    /** Echoed on the resulting `ops` event so the sender can skip its own batch. */
    readonly clientBatchId: Schema.optional<Schema.String>;
    /** When set, the batch is rejected unless the document is at this revision. */
    readonly baseRevision: Schema.optional<Schema.Int>;
}>;
export type CanvasApplyOpsInput = typeof CanvasApplyOpsInput.Type;
export declare const CanvasApplyOpsResult: Schema.Struct<{
    readonly revision: Schema.Int;
}>;
export type CanvasApplyOpsResult = typeof CanvasApplyOpsResult.Type;
export declare const CanvasHostRegistration: Schema.Struct<{
    /** Stable per client window; a reconnect with the same id replaces the old host. */
    readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type CanvasHostRegistration = typeof CanvasHostRegistration.Type;
export declare const CanvasHostUpdate: Schema.Struct<{
    readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly connectionId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** Whether this client window has focus; focused hosts win routing ties. */
    readonly focused: Schema.Boolean;
    /** Documents with a live engine that can answer screenshot requests. */
    readonly mountedDocumentIds: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Threads currently shown by this client, used to route `open` requests. */
    readonly threadIds: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
}>;
export type CanvasHostUpdate = typeof CanvasHostUpdate.Type;
export declare const CanvasHostRequest: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"screenshot">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly documentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** Omit for the whole document. */
    readonly nodeId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Device-pixel scale for the PNG. */
    readonly scale: Schema.Number;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"open">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    /** Omit to open the canvas tab on the thread's current document. */
    readonly documentId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>]>;
export type CanvasHostRequest = typeof CanvasHostRequest.Type;
export declare const CanvasHostStreamEvent: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"connected">;
    readonly connectionId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"request">;
    readonly request: Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"screenshot">;
        readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly documentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** Omit for the whole document. */
        readonly nodeId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** Device-pixel scale for the PNG. */
        readonly scale: Schema.Number;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"open">;
        readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        /** Omit to open the canvas tab on the thread's current document. */
        readonly documentId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>]>;
}>]>;
export type CanvasHostStreamEvent = typeof CanvasHostStreamEvent.Type;
export declare const CanvasHostScreenshot: Schema.Struct<{
    readonly pngBase64: Schema.String;
    readonly width: Schema.Int;
    readonly height: Schema.Int;
}>;
export type CanvasHostScreenshot = typeof CanvasHostScreenshot.Type;
export declare const CanvasHostResponse: Schema.Struct<{
    readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly connectionId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly ok: Schema.Boolean;
    /** Required for a successful `screenshot` request. */
    readonly screenshot: Schema.optional<Schema.Struct<{
        readonly pngBase64: Schema.String;
        readonly width: Schema.Int;
        readonly height: Schema.Int;
    }>>;
    /** Short human-readable reason when `ok` is false. */
    readonly error: Schema.optional<Schema.String>;
}>;
export type CanvasHostResponse = typeof CanvasHostResponse.Type;
declare const CanvasProjectNotFoundError_base: Schema.Class<CanvasProjectNotFoundError, Schema.TaggedStruct<"CanvasProjectNotFoundError", {
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasProjectNotFoundError extends CanvasProjectNotFoundError_base {
    get message(): string;
}
declare const CanvasDocumentNotFoundError_base: Schema.Class<CanvasDocumentNotFoundError, Schema.TaggedStruct<"CanvasDocumentNotFoundError", {
    readonly documentId: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasDocumentNotFoundError extends CanvasDocumentNotFoundError_base {
    get message(): string;
}
declare const CanvasNodeNotFoundError_base: Schema.Class<CanvasNodeNotFoundError, Schema.TaggedStruct<"CanvasNodeNotFoundError", {
    readonly documentId: Schema.String;
    readonly nodeId: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasNodeNotFoundError extends CanvasNodeNotFoundError_base {
    get message(): string;
}
declare const CanvasOpRejectedError_base: Schema.Class<CanvasOpRejectedError, Schema.TaggedStruct<"CanvasOpRejectedError", {
    readonly documentId: Schema.String;
    readonly reason: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasOpRejectedError extends CanvasOpRejectedError_base {
    get message(): string;
}
declare const CanvasRevisionConflictError_base: Schema.Class<CanvasRevisionConflictError, Schema.TaggedStruct<"CanvasRevisionConflictError", {
    readonly documentId: Schema.String;
    readonly baseRevision: Schema.Int;
    readonly revision: Schema.Int;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasRevisionConflictError extends CanvasRevisionConflictError_base {
    get message(): string;
}
declare const CanvasImportError_base: Schema.Class<CanvasImportError, Schema.TaggedStruct<"CanvasImportError", {
    readonly fileName: Schema.String;
    readonly reason: Schema.String;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasImportError extends CanvasImportError_base {
    get message(): string;
}
declare const CanvasStorageError_base: Schema.Class<CanvasStorageError, Schema.TaggedStruct<"CanvasStorageError", {
    readonly operation: Schema.Literals<readonly ["read", "write", "delete", "list"]>;
    readonly documentId: Schema.optional<Schema.String>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasStorageError extends CanvasStorageError_base {
    get message(): string;
}
declare const CanvasHostUnavailableError_base: Schema.Class<CanvasHostUnavailableError, Schema.TaggedStruct<"CanvasHostUnavailableError", {
    readonly reason: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasHostUnavailableError extends CanvasHostUnavailableError_base {
    get message(): string;
}
declare const CanvasHostRequestFailedError_base: Schema.Class<CanvasHostRequestFailedError, Schema.TaggedStruct<"CanvasHostRequestFailedError", {
    readonly requestType: Schema.String;
    readonly reason: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class CanvasHostRequestFailedError extends CanvasHostRequestFailedError_base {
    get message(): string;
}
export declare const CanvasError: Schema.Union<readonly [typeof CanvasProjectNotFoundError, typeof CanvasDocumentNotFoundError, typeof CanvasNodeNotFoundError, typeof CanvasOpRejectedError, typeof CanvasRevisionConflictError, typeof CanvasImportError, typeof CanvasStorageError, typeof CanvasHostUnavailableError, typeof CanvasHostRequestFailedError]>;
export type CanvasError = typeof CanvasError.Type;
export {};
