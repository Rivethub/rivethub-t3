import { type ComposerContextId, type ComposerContextKind, type ComposerContextRecord, type EnvironmentId, type ScopedThreadRef, type ThreadContextRecord } from "@t3tools/contracts";
export declare function toComposerContextId(producerId: string): ComposerContextId;
export declare function toKindScopedComposerContextId(kind: ComposerContextKind, producerId: string): ComposerContextId;
export declare function formatComposerContextHref(kind: ComposerContextKind, contextId: ComposerContextId): string;
export declare function parseComposerContextHref(href: string): {
    kind: ComposerContextKind;
    contextId: ComposerContextId;
} | null;
export declare function sanitizeComposerContextLabel(label: string, kind: ComposerContextKind): string;
/** One record per thread, so re-attaching a renamed thread reuses its chip. */
export declare function threadContextRecord(ref: ScopedThreadRef, title: string): ThreadContextRecord;
/**
 * Turns pasted thread links into thread chip references. A record the copy carried names its
 * chip, else the thread's title here, read by key, or the link's own label. `accept` gives the
 * chip's id, or none to keep the link as written. A v1 link names no machine, so it stays a link.
 */
export declare function threadLinkContextReferences(text: string, copied: ReadonlyArray<ComposerContextRecord>, title: (ref: ScopedThreadRef) => string | undefined, accept?: (record: ThreadContextRecord) => ComposerContextId | undefined): {
    readonly text: string;
    readonly records: ReadonlyArray<ThreadContextRecord>;
};
export declare function formatComposerContextReference(reference: {
    kind: ComposerContextKind;
    contextId: ComposerContextId;
    label: string;
}): string;
export interface ComposerContextReferenceOccurrence {
    kind: ComposerContextKind;
    contextId: ComposerContextId;
    label: string;
    image: boolean;
    source: string;
    start: number;
    end: number;
}
export declare function collectComposerContextReferences(text: string): ComposerContextReferenceOccurrence[];
export declare const ATTACHMENT_ONLY_BOOTSTRAP_PROMPT = "[User attached one or more files without additional text. Respond using the conversation context and the attached files.]";
/** Claude's ultrathink effort sends the prompt as `Ultrathink:\n<prompt>`. */
export declare function isAttachmentOnlyBootstrapPrompt(text: string): boolean;
export declare function stripAttachmentOnlyBootstrapPrompt(text: string): string;
export declare function restoreAttachmentOnlyBootstrapPrompt(text: string, hasAttachments: boolean): string;
export declare function isImageReferencesOnly(text: string): boolean;
export declare function replaceComposerContextReferences(text: string, replace: (occurrence: ComposerContextReferenceOccurrence) => string): string;
export declare function projectComposerContextForProvider(input: {
    text: string;
    records: ReadonlyArray<ComposerContextRecord>;
}): string;
/**
 * Readable form of a single-reference `projectComposerContextForProvider` output, as question
 * answers store it. Only an envelope right after its own marker is removed; typed XML stays.
 */
export declare function composerContextProviderTextForDisplay(text: string): string;
export declare function threadContextsOutsideEnvironment(input: {
    text: string;
    records: ReadonlyArray<ComposerContextRecord>;
    environmentId: EnvironmentId;
    linkedEnvironments: ReadonlyMap<EnvironmentId, string>;
}): ThreadContextRecord[];
export declare function remapComposerContextAttachments(context: import("@t3tools/contracts").OrchestrationMessageContext | undefined, before: ReadonlyArray<{
    readonly id?: string | undefined;
}>, after: ReadonlyArray<{
    readonly id: string;
}>): import("@t3tools/contracts").OrchestrationMessageContext | undefined;
