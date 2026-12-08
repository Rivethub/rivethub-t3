import * as Cause from "effect/Cause";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Schema from "effect/Schema";
import * as Scope from "effect/Scope";
import * as Stream from "effect/Stream";
import type * as Types from "effect/Types";
export interface PluginServiceDefinition {
    readonly key: string;
    readonly pluginId: string;
    readonly members: ReadonlyArray<string>;
    readonly bindings: number;
    readonly enabled: boolean;
    readonly lifecycle: boolean;
    readonly scopes: ReadonlyArray<string>;
}
export interface PluginServiceFactoryContext {
    readonly scope: string;
    readonly original: unknown;
    readonly services: {
        readonly get: (key: string) => unknown;
        readonly getBuiltin: (key: string) => unknown;
    };
    readonly Effect: typeof Effect;
    readonly Stream: typeof Stream;
    readonly Scope: typeof Scope;
}
export type PluginServiceFactory = (context: PluginServiceFactoryContext) => unknown;
export type PluginServiceWrapper = (args: ReadonlyArray<unknown>, next: () => unknown) => unknown;
export type PluginServiceContribution = {
    readonly kind: "register";
    readonly key: string;
    readonly scope?: string;
    readonly factory: PluginServiceFactory;
} | {
    readonly kind: "replace";
    readonly key: string;
    readonly scope?: string;
    readonly factory: PluginServiceFactory;
} | {
    readonly kind: "wrap";
    readonly key: string;
    readonly scope?: string;
    readonly member: string;
    readonly run: PluginServiceWrapper;
};
export interface PluginKernelShape {
    readonly registerBuiltin: <S, E, R>(pluginId: string, key: string, factory: Effect.Effect<S, E, R>, options?: {
        readonly lifecycle?: boolean;
        readonly internal?: boolean;
        readonly resourceOwner?: object;
    }) => Effect.Effect<S, E, R | Scope.Scope>;
    readonly list: (scope?: string) => ReadonlyArray<PluginServiceDefinition>;
    readonly get: (key: string, scope?: string) => unknown;
    readonly getBuiltin: (key: string, scope?: string) => unknown;
    /** Factories stage atomically across every environment binding, and also apply to future bindings. */
    readonly stage: (pluginId: string, contributions: ReadonlyArray<PluginServiceContribution>, retain?: Effect.Effect<Effect.Effect<void>>, namespace?: string) => Effect.Effect<Effect.Effect<void>, PluginKernelError>;
    readonly setEnabled: (pluginId: string, enabled: boolean, scope?: string) => Effect.Effect<void, PluginKernelError>;
}
declare const PluginKernelError_base: Schema.Class<PluginKernelError, Schema.TaggedStruct<"PluginKernelError", {
    readonly message: Schema.String;
}>, Cause.YieldableError>;
declare class PluginKernelError extends PluginKernelError_base {
}
declare const PluginKernel_base: Context.ServiceClass<PluginKernel, "@t3tools/shared/pluginKernel", PluginKernelShape>;
export declare class PluginKernel extends PluginKernel_base {
}
export declare const PluginBindingScope: Context.Reference<string>;
/** True for the error a disabled builtin's service throws when one of its members is used. */
export declare const isBuiltinDisabledError: (error: unknown, ...pluginIds: ReadonlyArray<string>) => boolean;
/** True when every failure in the cause is a disabled builtin's service being used. */
export declare const isBuiltinDisabledCause: (cause: Cause.Cause<unknown>, ...pluginIds: ReadonlyArray<string>) => boolean;
export declare const layerWithEnabled: (enabled: Readonly<Record<string, boolean>>) => Layer.Layer<PluginKernel, never, never>;
export declare const layer: Layer.Layer<PluginKernel, never, never>;
export declare const builtinService: <S, E, R>(pluginId: string, key: string, factory: Effect.Effect<S, E, R>, options?: {
    readonly lifecycle?: boolean;
} | undefined) => Effect.Effect<S, E, Scope.Scope | R>;
/** The original Context tag and factory define the public service contract. */
export declare function builtinServiceLayer(pluginId: string): typeof Layer.effect;
export declare function builtinServiceLayer<I, S, E, R>(pluginId: string, service: Context.Key<I, S>, factory: Effect.Effect<Types.NoInfer<S>, E, R>): Layer.Layer<I, E, Exclude<R, Scope.Scope>>;
export declare function builtinSucceedLayer(pluginId: string): typeof Layer.succeed;
export declare function builtinSucceedLayer<I, S>(pluginId: string, service: Context.Key<I, S>, value: Types.NoInfer<S>): Layer.Layer<I>;
export declare const builtinSyncLayer: (pluginId: string) => typeof Layer.sync;
/** Disposing the factory's scope stops the startup worker, with no fabricated public Context tag. */
export declare const builtinLifecycleLayer: <A, E, R>(pluginId: string, key: string, startup: Effect.Effect<A, E, R>) => Layer.Layer<never, E, Exclude<R, Scope.Scope>>;
/** Multi-service source factories still register each actual Context key separately. */
export declare const builtinContextLayer: <A, E, R>(pluginId: string, factory: Effect.Effect<Context.Context<A>, E, R>, outputKeys?: readonly string[]) => Layer.Layer<A, E, Exclude<R, Scope.Scope>>;
export {};
