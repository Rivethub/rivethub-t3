import * as Schema from "effect/Schema";
export declare const DesktopBrowserEvent: Schema.Union<readonly [Schema.Struct<{
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"attached">;
}>, Schema.Struct<{
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"detached">;
}>, Schema.Struct<{
    readonly message: Schema.String;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"cdp">;
}>, Schema.Struct<{
    readonly url: Schema.String;
    readonly code: Schema.Int;
    readonly description: Schema.String;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"loadFailed">;
}>, Schema.Struct<{
    readonly shown: Schema.Boolean;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"shown">;
}>]>;
export type DesktopBrowserEvent = typeof DesktopBrowserEvent.Type;
export declare const DesktopBrowserCommand: Schema.Union<readonly [Schema.Struct<{
    readonly message: Schema.String;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"cdp">;
}>, Schema.Struct<{
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"release">;
}>, Schema.Struct<{
    readonly phase: Schema.Literals<readonly ["move", "click"]>;
    readonly x: Schema.Finite;
    readonly y: Schema.Finite;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"pointer">;
}>, Schema.Struct<{
    readonly size: Schema.NullOr<Schema.Struct<{
        readonly width: Schema.Int;
        readonly height: Schema.Int;
    }>>;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tabId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literal<"viewerSize">;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"turn">;
    readonly threadId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly active: Schema.Boolean;
}>]>;
export type DesktopBrowserCommand = typeof DesktopBrowserCommand.Type;
