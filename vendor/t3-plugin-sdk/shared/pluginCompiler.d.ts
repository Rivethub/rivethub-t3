import type { PluginManifest } from "@t3tools/contracts";
type PluginEntries = NonNullable<PluginManifest["entries"]>;
type CompilationTarget = "web" | "server";
export interface CompilePluginEntriesInput {
    readonly directory: string;
    readonly entries: PluginEntries;
    readonly signal?: AbortSignal;
    /** Symbol.for keys registered by the host before importing a generation. */
    readonly hostRuntimeKeys: Readonly<Record<CompilationTarget, string>>;
    /** Export names from the actual host namespaces, never plugin-owned dependencies. */
    readonly hostModules: Readonly<Record<CompilationTarget, Readonly<Record<string, ReadonlyArray<string>>>>>;
}
export interface CompilePluginEntriesResult {
    readonly entries: PluginEntries;
    /** Stable surface labels let approval fingerprints include generated executable bytes. */
    readonly compiledFiles: ReadonlyArray<{
        readonly surface: CompilationTarget;
        readonly bytes: Uint8Array;
    }>;
}
/** Bundles captured entry graphs without consulting host node_modules or executing plugin code. */
export declare function compilePluginEntries(input: CompilePluginEntriesInput): Promise<CompilePluginEntriesResult>;
export {};
