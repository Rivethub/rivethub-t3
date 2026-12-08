import { ComposerContextId, type ComposerContextKind, type ComposerContextRecord, type EnvironmentId, type ScopedThreadRef, type ThreadContextRecord } from "@t3tools/contracts";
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
/** Completion stays out of Markdown code, as the web editor's code check does for its rich text. */
export declare function isInsideMarkdownCode(markdown: string, cursor: number): boolean;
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
/** Imports with fresh identities so a pasted record cannot overwrite an existing snapshot. */
export declare function reidentifyComposerContext(text: string, records: readonly ComposerContextRecord[], createId: () => string): {
    text: string;
    context: {
        version: 1;
        records: ({
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            version: 1;
            name: string;
            kind: "image";
            mimeType: string;
            sizeBytes: number;
            attachmentId: string;
            label: string;
            source?: {
                readonly kind: "snap-shot";
                readonly capturedAt: string;
                readonly appName: string;
                readonly windowTitle: string;
                readonly accessibleText?: string | undefined;
                readonly accessibility?: {
                    readonly format: "flat-text";
                    readonly text: string;
                    readonly truncated: boolean;
                } | {
                    readonly format: "element-tree";
                    readonly coordinateSpace: "captured-image";
                    readonly imageSize: {
                        readonly width: number;
                        readonly height: number;
                    };
                    readonly truncated: boolean;
                    readonly root: import("@t3tools/contracts").SnapShotAccessibilityNode;
                } | undefined;
                readonly appIdentifier?: string | undefined;
                readonly appIconDataUrl?: string | undefined;
            } | undefined;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            attachmentId: string;
            name: string;
            mimeType: string;
            sizeBytes: number;
            kind: "file";
            version: 1;
            label: string;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            kind: "terminal";
            terminalId: string;
            terminalLabel: string;
            lineStart: number;
            lineEnd: number;
            text: string;
            version: 1;
            label: string;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            pageUrl: string;
            pageTitle: string | null;
            tagName: string;
            selector: string | null;
            htmlPreview: string;
            componentName: string | null;
            source: {
                readonly functionName: string | null;
                readonly fileName: string | null;
                readonly lineNumber: number | null;
                readonly columnNumber: number | null;
            } | null;
            styles: string;
            kind: "element";
            version: 1;
            label: string;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            version: 1;
            comment: string;
            kind: "preview-annotation";
            label: string;
            pageUrl: string;
            pageTitle: string | null;
            annotationId: string;
            targetSummary: string;
            styleChanges: readonly string[];
            elements?: readonly {
                readonly pageUrl: string;
                readonly pageTitle: string | null;
                readonly tagName: string;
                readonly selector: string | null;
                readonly htmlPreview: string;
                readonly componentName: string | null;
                readonly source: {
                    readonly functionName: string | null;
                    readonly fileName: string | null;
                    readonly lineNumber: number | null;
                    readonly columnNumber: number | null;
                } | null;
                readonly styles: string;
            }[] | undefined;
            elementIds?: readonly string[] | undefined;
            regionCount?: number | undefined;
            strokeCount?: number | undefined;
            styleChangeDetails?: readonly {
                readonly targetId: string;
                readonly selector: string | null;
                readonly property: string;
                readonly previousValue: string;
                readonly value: string;
            }[] | undefined;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            version: 1;
            text: string;
            kind: "review-comment";
            label: string;
            sectionId: string;
            sectionTitle: string;
            filePath: string;
            startIndex: number;
            endIndex: number;
            rangeLabel: string;
            diff: string;
            fenceLanguage?: string | undefined;
            pullRequest?: {
                readonly number: number;
                readonly title: string;
                readonly url: string;
                readonly headBranch: string;
                readonly baseBranch: string;
                readonly state: "open" | "closed" | "merged";
                readonly isDraft: boolean;
            } | undefined;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            kind: "mention";
            path: string;
            version: 1;
            label: string;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            kind: "skill";
            name: string;
            version: 1;
            label: string;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            kind: "thread";
            environmentId: string & import("effect/Brand").Brand<"EnvironmentId">;
            threadId: string & import("effect/Brand").Brand<"ThreadId">;
            title: string;
            version: 1;
            label: string;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            kind: "environment";
            environmentId: string & import("effect/Brand").Brand<"EnvironmentId">;
            version: 1;
            label: string;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            version: 1;
            kind: "response";
            label: string;
            citation: {
                readonly version: 1;
                readonly environmentId: string & import("effect/Brand").Brand<"EnvironmentId">;
                readonly threadId: string & import("effect/Brand").Brand<"ThreadId">;
                readonly messageId: string & import("effect/Brand").Brand<"MessageId">;
                readonly text: string;
                readonly start: number;
                readonly end: number;
                readonly prefix: string;
                readonly suffix: string;
                readonly comment?: string | undefined;
            };
            itemId: string & import("effect/Brand").Brand<"TurnItemId">;
            subagents?: readonly {
                readonly threadId: string & import("effect/Brand").Brand<"ThreadId">;
                readonly title: string;
                readonly environmentId?: (string & import("effect/Brand").Brand<"EnvironmentId">) | undefined;
            }[] | undefined;
        } | {
            screenshotContextId?: (string & import("effect/Brand").Brand<"ComposerContextId">) | undefined;
            contextId: string & import("effect/Brand").Brand<"ComposerContextId">;
            kind: string;
            payload: unknown;
            version: 1;
            label: string;
        })[];
    };
};
