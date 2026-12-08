import * as Effect from "effect/Effect";
import * as Context from "effect/Context";
import * as Schema from "effect/Schema";
declare const NetError_base: Schema.Class<NetError, Schema.TaggedStruct<"NetError", {
    readonly message: Schema.String;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class NetError extends NetError_base {
}
export interface NetServiceShape {
    readonly canListenOnHost: (port: number, host: string) => Effect.Effect<boolean>;
    readonly isPortAvailableOnLoopback: (port: number) => Effect.Effect<boolean>;
    readonly hasListenerOnHost: (port: number, host: string) => Effect.Effect<boolean>;
    readonly reserveLoopbackPort: (host?: string) => Effect.Effect<number, NetError>;
    readonly findAvailablePort: (preferred: number) => Effect.Effect<number, NetError>;
}
declare const NetService_base: Context.ServiceClass<NetService, "@t3tools/shared/Net/NetService", NetServiceShape>;
export declare class NetService extends NetService_base {
}
/** @public */
export declare const make: () => {
    canListenOnHost: (port: number, host: string) => Effect.Effect<boolean>;
    isPortAvailableOnLoopback: (port: number) => Effect.Effect<boolean, never, never>;
    hasListenerOnHost: (port: number, host: string) => Effect.Effect<boolean>;
    reserveLoopbackPort: (host?: string) => Effect.Effect<number, NetError>;
    findAvailablePort: (preferred: number) => Effect.Effect<number, NetError, never>;
};
export declare const layer: import("effect/Layer").Layer<NetService, never, never>;
export {};
