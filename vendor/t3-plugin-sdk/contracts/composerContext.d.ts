import * as Schema from "effect/Schema";
import { ForwardCompatibleArray } from "./baseSchemas.ts";
/** Image and file records reference `ChatAttachment` ids, never bytes. */
export declare const COMPOSER_CONTEXT_KINDS: readonly ["image", "file", "terminal", "element", "preview-annotation", "review-comment", "mention", "skill", "thread", "environment", "response"];
export type KnownComposerContextKind = (typeof COMPOSER_CONTEXT_KINDS)[number];
export declare const COMPOSER_CONTEXT_LABEL_MAX_CHARS = 200;
export declare const COMPOSER_CONTEXT_TERMINAL_TEXT_MAX_CHARS = 64000;
export declare const COMPOSER_CONTEXT_ELEMENT_STYLES_MAX_CHARS = 8000;
export declare const COMPOSER_CONTEXT_REVIEW_TEXT_MAX_CHARS = 16000;
export declare const COMPOSER_CONTEXT_REVIEW_DIFF_MAX_CHARS = 32000;
export declare const COMPOSER_CONTEXT_PREVIEW_COMMENT_MAX_CHARS = 8000;
export declare const COMPOSER_CONTEXT_PAGE_URL_MAX_CHARS = 2048;
export declare const COMPOSER_CONTEXT_PAGE_TITLE_MAX_CHARS = 2048;
export declare const COMPOSER_CONTEXT_SHORT_STRING_MAX_CHARS = 2048;
export declare const COMPOSER_CONTEXT_TAG_NAME_MAX_CHARS = 255;
export declare const COMPOSER_CONTEXT_PREVIEW_ELEMENTS_MAX = 50;
export declare const COMPOSER_CONTEXT_PREVIEW_STYLE_CHANGES_MAX = 200;
export declare const ComposerContextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
export type ComposerContextId = typeof ComposerContextId.Type;
export declare const ComposerContextReferenceId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextReferenceId">;
export type ComposerContextReferenceId = typeof ComposerContextReferenceId.Type;
export declare const ComposerContextKind: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export type ComposerContextKind = typeof ComposerContextKind.Type;
export declare const PullRequestContextMetadata: Schema.Struct<{
    readonly number: Schema.Int;
    readonly title: Schema.String;
    readonly url: Schema.String;
    readonly headBranch: Schema.String;
    readonly baseBranch: Schema.String;
    readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
    readonly isDraft: Schema.Boolean;
}>;
export type PullRequestContextMetadata = typeof PullRequestContextMetadata.Type;
export declare const ImageContextRecord: Schema.Struct<{
    readonly source: Schema.optional<Schema.Struct<{
        readonly kind: Schema.Literal<"snap-shot">;
        readonly capturedAt: Schema.String;
        readonly appName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly windowTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly accessibleText: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly accessibility: Schema.optional<Schema.Union<readonly [Schema.Struct<{
            readonly format: Schema.Literal<"flat-text">;
            readonly text: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly truncated: Schema.Boolean;
        }>, Schema.Struct<{
            readonly format: Schema.Literal<"element-tree">;
            readonly coordinateSpace: Schema.Literal<"captured-image">;
            readonly imageSize: Schema.Struct<{
                readonly width: Schema.Int;
                readonly height: Schema.Int;
            }>;
            readonly truncated: Schema.Boolean;
            readonly root: Schema.Codec<import("./chatAttachment.ts").SnapShotAccessibilityNode, import("./chatAttachment.ts").SnapShotAccessibilityNode, never, never>;
        }>]>>;
        readonly appIdentifier: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly appIconDataUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>;
    readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sizeBytes: Schema.Int;
    readonly kind: Schema.Literal<"image">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type ImageContextRecord = typeof ImageContextRecord.Type;
export declare const FileContextRecord: Schema.Struct<{
    readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sizeBytes: Schema.Int;
    readonly kind: Schema.Literal<"file">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type FileContextRecord = typeof FileContextRecord.Type;
export declare const TerminalContextRecord: Schema.Struct<{
    readonly kind: Schema.Literal<"terminal">;
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly terminalLabel: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly lineStart: Schema.Int;
    readonly lineEnd: Schema.Int;
    readonly text: Schema.String;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type TerminalContextRecord = typeof TerminalContextRecord.Type;
export declare const ElementContextSource: Schema.Struct<{
    readonly functionName: Schema.NullOr<Schema.String>;
    readonly fileName: Schema.NullOr<Schema.String>;
    readonly lineNumber: Schema.NullOr<Schema.Int>;
    readonly columnNumber: Schema.NullOr<Schema.Int>;
}>;
export type ElementContextSource = typeof ElementContextSource.Type;
export declare const ElementContextDetails: Schema.Struct<{
    readonly pageUrl: Schema.String;
    readonly pageTitle: Schema.NullOr<Schema.String>;
    readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly selector: Schema.NullOr<Schema.String>;
    readonly htmlPreview: Schema.String;
    readonly componentName: Schema.NullOr<Schema.String>;
    readonly source: Schema.NullOr<Schema.Struct<{
        readonly functionName: Schema.NullOr<Schema.String>;
        readonly fileName: Schema.NullOr<Schema.String>;
        readonly lineNumber: Schema.NullOr<Schema.Int>;
        readonly columnNumber: Schema.NullOr<Schema.Int>;
    }>>;
    readonly styles: Schema.String;
}>;
export type ElementContextDetails = typeof ElementContextDetails.Type;
export declare const ElementContextRecord: Schema.Struct<{
    readonly pageUrl: Schema.String;
    readonly pageTitle: Schema.NullOr<Schema.String>;
    readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly selector: Schema.NullOr<Schema.String>;
    readonly htmlPreview: Schema.String;
    readonly componentName: Schema.NullOr<Schema.String>;
    readonly source: Schema.NullOr<Schema.Struct<{
        readonly functionName: Schema.NullOr<Schema.String>;
        readonly fileName: Schema.NullOr<Schema.String>;
        readonly lineNumber: Schema.NullOr<Schema.Int>;
        readonly columnNumber: Schema.NullOr<Schema.Int>;
    }>>;
    readonly styles: Schema.String;
    readonly kind: Schema.Literal<"element">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type ElementContextRecord = typeof ElementContextRecord.Type;
export declare const PreviewAnnotationContextRecord: Schema.Struct<{
    readonly kind: Schema.Literal<"preview-annotation">;
    readonly annotationId: Schema.String;
    readonly pageUrl: Schema.String;
    readonly pageTitle: Schema.NullOr<Schema.String>;
    readonly comment: Schema.String;
    readonly targetSummary: Schema.String;
    readonly styleChanges: Schema.$Array<Schema.String>;
    readonly elements: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly pageUrl: Schema.String;
        readonly pageTitle: Schema.NullOr<Schema.String>;
        readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly selector: Schema.NullOr<Schema.String>;
        readonly htmlPreview: Schema.String;
        readonly componentName: Schema.NullOr<Schema.String>;
        readonly source: Schema.NullOr<Schema.Struct<{
            readonly functionName: Schema.NullOr<Schema.String>;
            readonly fileName: Schema.NullOr<Schema.String>;
            readonly lineNumber: Schema.NullOr<Schema.Int>;
            readonly columnNumber: Schema.NullOr<Schema.Int>;
        }>>;
        readonly styles: Schema.String;
    }>>>;
    readonly elementIds: Schema.optionalKey<Schema.$Array<Schema.String>>;
    readonly regionCount: Schema.optionalKey<Schema.Int>;
    readonly strokeCount: Schema.optionalKey<Schema.Int>;
    readonly styleChangeDetails: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly targetId: Schema.String;
        readonly selector: Schema.NullOr<Schema.String>;
        readonly property: Schema.String;
        readonly previousValue: Schema.String;
        readonly value: Schema.String;
    }>>>;
    readonly screenshotContextId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type PreviewAnnotationContextRecord = typeof PreviewAnnotationContextRecord.Type;
export declare const ReviewCommentContextRecord: Schema.Struct<{
    readonly kind: Schema.Literal<"review-comment">;
    readonly sectionId: Schema.NonEmptyString;
    readonly sectionTitle: Schema.String;
    readonly filePath: Schema.NonEmptyString;
    readonly startIndex: Schema.Int;
    readonly endIndex: Schema.Int;
    readonly rangeLabel: Schema.String;
    readonly text: Schema.String;
    readonly diff: Schema.String;
    readonly fenceLanguage: Schema.optionalKey<Schema.String>;
    readonly pullRequest: Schema.optionalKey<Schema.Struct<{
        readonly number: Schema.Int;
        readonly title: Schema.String;
        readonly url: Schema.String;
        readonly headBranch: Schema.String;
        readonly baseBranch: Schema.String;
        readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
        readonly isDraft: Schema.Boolean;
    }>>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type ReviewCommentContextRecord = typeof ReviewCommentContextRecord.Type;
export declare const MentionContextRecord: Schema.Struct<{
    readonly kind: Schema.Literal<"mention">;
    readonly path: Schema.NonEmptyString;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type MentionContextRecord = typeof MentionContextRecord.Type;
export declare const SkillContextRecord: Schema.Struct<{
    readonly kind: Schema.Literal<"skill">;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type SkillContextRecord = typeof SkillContextRecord.Type;
export declare const ThreadContextRecord: Schema.Struct<{
    readonly kind: Schema.Literal<"thread">;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly title: Schema.String;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type ThreadContextRecord = typeof ThreadContextRecord.Type;
/**
 * One of the user's machines (a T3 Code environment), mentioned so the agent
 * links it or works there. Only identity travels: the agent links it by id,
 * and the user's client supplies its addresses.
 */
export declare const EnvironmentContextRecord: Schema.Struct<{
    readonly kind: Schema.Literal<"environment">;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type EnvironmentContextRecord = typeof EnvironmentContextRecord.Type;
/**
 * An earlier assistant response the user is replying to. Only its identity and opening travel:
 * the agent rereads the rest by item id, so a reply costs the same however long the response is.
 */
export declare const ResponseContextRecord: Schema.Struct<{
    readonly kind: Schema.Literal<"response">;
    /** Where the response is and how it starts, as the reader saw it. */
    readonly citation: Schema.Struct<{
        readonly version: Schema.Literal<1>;
        readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
        readonly text: Schema.String;
        readonly comment: Schema.optional<Schema.String>;
        readonly start: Schema.Int;
        readonly end: Schema.Int;
        readonly prefix: Schema.String;
        readonly suffix: Schema.String;
    }>;
    readonly itemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
    /** The subagents whose results that response reported on. */
    readonly subagents: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly title: Schema.String;
        /** Set when the subagent's thread lives on a linked environment. */
        readonly environmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
    }>>>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type ResponseContextRecord = typeof ResponseContextRecord.Type;
/** Excludes known discriminators so malformed known records fail their own schema. */
export declare const UnknownContextRecord: Schema.Struct<{
    readonly kind: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly payload: Schema.Unknown;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>;
export type UnknownContextRecord = typeof UnknownContextRecord.Type;
export declare const KnownComposerContextRecord: Schema.Union<readonly [Schema.Struct<{
    readonly source: Schema.optional<Schema.Struct<{
        readonly kind: Schema.Literal<"snap-shot">;
        readonly capturedAt: Schema.String;
        readonly appName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly windowTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly accessibleText: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly accessibility: Schema.optional<Schema.Union<readonly [Schema.Struct<{
            readonly format: Schema.Literal<"flat-text">;
            readonly text: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly truncated: Schema.Boolean;
        }>, Schema.Struct<{
            readonly format: Schema.Literal<"element-tree">;
            readonly coordinateSpace: Schema.Literal<"captured-image">;
            readonly imageSize: Schema.Struct<{
                readonly width: Schema.Int;
                readonly height: Schema.Int;
            }>;
            readonly truncated: Schema.Boolean;
            readonly root: Schema.Codec<import("./chatAttachment.ts").SnapShotAccessibilityNode, import("./chatAttachment.ts").SnapShotAccessibilityNode, never, never>;
        }>]>>;
        readonly appIdentifier: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly appIconDataUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>;
    readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sizeBytes: Schema.Int;
    readonly kind: Schema.Literal<"image">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sizeBytes: Schema.Int;
    readonly kind: Schema.Literal<"file">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"terminal">;
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly terminalLabel: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly lineStart: Schema.Int;
    readonly lineEnd: Schema.Int;
    readonly text: Schema.String;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly pageUrl: Schema.String;
    readonly pageTitle: Schema.NullOr<Schema.String>;
    readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly selector: Schema.NullOr<Schema.String>;
    readonly htmlPreview: Schema.String;
    readonly componentName: Schema.NullOr<Schema.String>;
    readonly source: Schema.NullOr<Schema.Struct<{
        readonly functionName: Schema.NullOr<Schema.String>;
        readonly fileName: Schema.NullOr<Schema.String>;
        readonly lineNumber: Schema.NullOr<Schema.Int>;
        readonly columnNumber: Schema.NullOr<Schema.Int>;
    }>>;
    readonly styles: Schema.String;
    readonly kind: Schema.Literal<"element">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"preview-annotation">;
    readonly annotationId: Schema.String;
    readonly pageUrl: Schema.String;
    readonly pageTitle: Schema.NullOr<Schema.String>;
    readonly comment: Schema.String;
    readonly targetSummary: Schema.String;
    readonly styleChanges: Schema.$Array<Schema.String>;
    readonly elements: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly pageUrl: Schema.String;
        readonly pageTitle: Schema.NullOr<Schema.String>;
        readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly selector: Schema.NullOr<Schema.String>;
        readonly htmlPreview: Schema.String;
        readonly componentName: Schema.NullOr<Schema.String>;
        readonly source: Schema.NullOr<Schema.Struct<{
            readonly functionName: Schema.NullOr<Schema.String>;
            readonly fileName: Schema.NullOr<Schema.String>;
            readonly lineNumber: Schema.NullOr<Schema.Int>;
            readonly columnNumber: Schema.NullOr<Schema.Int>;
        }>>;
        readonly styles: Schema.String;
    }>>>;
    readonly elementIds: Schema.optionalKey<Schema.$Array<Schema.String>>;
    readonly regionCount: Schema.optionalKey<Schema.Int>;
    readonly strokeCount: Schema.optionalKey<Schema.Int>;
    readonly styleChangeDetails: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly targetId: Schema.String;
        readonly selector: Schema.NullOr<Schema.String>;
        readonly property: Schema.String;
        readonly previousValue: Schema.String;
        readonly value: Schema.String;
    }>>>;
    readonly screenshotContextId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"review-comment">;
    readonly sectionId: Schema.NonEmptyString;
    readonly sectionTitle: Schema.String;
    readonly filePath: Schema.NonEmptyString;
    readonly startIndex: Schema.Int;
    readonly endIndex: Schema.Int;
    readonly rangeLabel: Schema.String;
    readonly text: Schema.String;
    readonly diff: Schema.String;
    readonly fenceLanguage: Schema.optionalKey<Schema.String>;
    readonly pullRequest: Schema.optionalKey<Schema.Struct<{
        readonly number: Schema.Int;
        readonly title: Schema.String;
        readonly url: Schema.String;
        readonly headBranch: Schema.String;
        readonly baseBranch: Schema.String;
        readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
        readonly isDraft: Schema.Boolean;
    }>>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"mention">;
    readonly path: Schema.NonEmptyString;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"skill">;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"thread">;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly title: Schema.String;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"environment">;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"response">;
    /** Where the response is and how it starts, as the reader saw it. */
    readonly citation: Schema.Struct<{
        readonly version: Schema.Literal<1>;
        readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
        readonly text: Schema.String;
        readonly comment: Schema.optional<Schema.String>;
        readonly start: Schema.Int;
        readonly end: Schema.Int;
        readonly prefix: Schema.String;
        readonly suffix: Schema.String;
    }>;
    readonly itemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
    /** The subagents whose results that response reported on. */
    readonly subagents: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly title: Schema.String;
        /** Set when the subagent's thread lives on a linked environment. */
        readonly environmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
    }>>>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>]>;
export type KnownComposerContextRecord = typeof KnownComposerContextRecord.Type;
export declare const ComposerContextRecord: Schema.Union<readonly [Schema.Struct<{
    readonly source: Schema.optional<Schema.Struct<{
        readonly kind: Schema.Literal<"snap-shot">;
        readonly capturedAt: Schema.String;
        readonly appName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly windowTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly accessibleText: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly accessibility: Schema.optional<Schema.Union<readonly [Schema.Struct<{
            readonly format: Schema.Literal<"flat-text">;
            readonly text: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly truncated: Schema.Boolean;
        }>, Schema.Struct<{
            readonly format: Schema.Literal<"element-tree">;
            readonly coordinateSpace: Schema.Literal<"captured-image">;
            readonly imageSize: Schema.Struct<{
                readonly width: Schema.Int;
                readonly height: Schema.Int;
            }>;
            readonly truncated: Schema.Boolean;
            readonly root: Schema.Codec<import("./chatAttachment.ts").SnapShotAccessibilityNode, import("./chatAttachment.ts").SnapShotAccessibilityNode, never, never>;
        }>]>>;
        readonly appIdentifier: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly appIconDataUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>;
    readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sizeBytes: Schema.Int;
    readonly kind: Schema.Literal<"image">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sizeBytes: Schema.Int;
    readonly kind: Schema.Literal<"file">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"terminal">;
    readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly terminalLabel: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly lineStart: Schema.Int;
    readonly lineEnd: Schema.Int;
    readonly text: Schema.String;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly pageUrl: Schema.String;
    readonly pageTitle: Schema.NullOr<Schema.String>;
    readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly selector: Schema.NullOr<Schema.String>;
    readonly htmlPreview: Schema.String;
    readonly componentName: Schema.NullOr<Schema.String>;
    readonly source: Schema.NullOr<Schema.Struct<{
        readonly functionName: Schema.NullOr<Schema.String>;
        readonly fileName: Schema.NullOr<Schema.String>;
        readonly lineNumber: Schema.NullOr<Schema.Int>;
        readonly columnNumber: Schema.NullOr<Schema.Int>;
    }>>;
    readonly styles: Schema.String;
    readonly kind: Schema.Literal<"element">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"preview-annotation">;
    readonly annotationId: Schema.String;
    readonly pageUrl: Schema.String;
    readonly pageTitle: Schema.NullOr<Schema.String>;
    readonly comment: Schema.String;
    readonly targetSummary: Schema.String;
    readonly styleChanges: Schema.$Array<Schema.String>;
    readonly elements: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly pageUrl: Schema.String;
        readonly pageTitle: Schema.NullOr<Schema.String>;
        readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly selector: Schema.NullOr<Schema.String>;
        readonly htmlPreview: Schema.String;
        readonly componentName: Schema.NullOr<Schema.String>;
        readonly source: Schema.NullOr<Schema.Struct<{
            readonly functionName: Schema.NullOr<Schema.String>;
            readonly fileName: Schema.NullOr<Schema.String>;
            readonly lineNumber: Schema.NullOr<Schema.Int>;
            readonly columnNumber: Schema.NullOr<Schema.Int>;
        }>>;
        readonly styles: Schema.String;
    }>>>;
    readonly elementIds: Schema.optionalKey<Schema.$Array<Schema.String>>;
    readonly regionCount: Schema.optionalKey<Schema.Int>;
    readonly strokeCount: Schema.optionalKey<Schema.Int>;
    readonly styleChangeDetails: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly targetId: Schema.String;
        readonly selector: Schema.NullOr<Schema.String>;
        readonly property: Schema.String;
        readonly previousValue: Schema.String;
        readonly value: Schema.String;
    }>>>;
    readonly screenshotContextId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"review-comment">;
    readonly sectionId: Schema.NonEmptyString;
    readonly sectionTitle: Schema.String;
    readonly filePath: Schema.NonEmptyString;
    readonly startIndex: Schema.Int;
    readonly endIndex: Schema.Int;
    readonly rangeLabel: Schema.String;
    readonly text: Schema.String;
    readonly diff: Schema.String;
    readonly fenceLanguage: Schema.optionalKey<Schema.String>;
    readonly pullRequest: Schema.optionalKey<Schema.Struct<{
        readonly number: Schema.Int;
        readonly title: Schema.String;
        readonly url: Schema.String;
        readonly headBranch: Schema.String;
        readonly baseBranch: Schema.String;
        readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
        readonly isDraft: Schema.Boolean;
    }>>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"mention">;
    readonly path: Schema.NonEmptyString;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"skill">;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"thread">;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    readonly title: Schema.String;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"environment">;
    readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.Literal<"response">;
    /** Where the response is and how it starts, as the reader saw it. */
    readonly citation: Schema.Struct<{
        readonly version: Schema.Literal<1>;
        readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
        readonly text: Schema.String;
        readonly comment: Schema.optional<Schema.String>;
        readonly start: Schema.Int;
        readonly end: Schema.Int;
        readonly prefix: Schema.String;
        readonly suffix: Schema.String;
    }>;
    readonly itemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
    /** The subagents whose results that response reported on. */
    readonly subagents: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly title: Schema.String;
        /** Set when the subagent's thread lives on a linked environment. */
        readonly environmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
    }>>>;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>, Schema.Struct<{
    readonly kind: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly payload: Schema.Unknown;
    readonly version: Schema.Literal<1>;
    readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
    readonly label: Schema.String;
}>]>;
export type ComposerContextRecord = typeof ComposerContextRecord.Type;
export declare const COMPOSER_CONTEXT_MAX_RECORDS = 200;
/**
 * Marks a user message as a guest's, sent by the owner. The message `text` keeps the attributed
 * form the agent reads; clients show `text` here with `name` beside it. Only the server sets it.
 */
export declare const GuestMessageAttribution: Schema.Struct<{
    readonly guestMessageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestMessageId">;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly text: Schema.String;
    /** The link the guest used. Only that link's guest may load the message's files. */
    readonly shareId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestShareId">>;
}>;
export type GuestMessageAttribution = typeof GuestMessageAttribution.Type;
/** Structured context riding on a user message. Undecodable records are dropped, not fatal. */
export declare const OrchestrationMessageContext: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly guest: Schema.optional<Schema.Struct<{
        readonly guestMessageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestMessageId">;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly text: Schema.String;
        /** The link the guest used. Only that link's guest may load the message's files. */
        readonly shareId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "GuestShareId">>;
    }>>;
    readonly records: Schema.decodeTo<ForwardCompatibleArray<Schema.Union<readonly [Schema.Struct<{
        readonly source: Schema.optional<Schema.Struct<{
            readonly kind: Schema.Literal<"snap-shot">;
            readonly capturedAt: Schema.String;
            readonly appName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly windowTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly accessibleText: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly accessibility: Schema.optional<Schema.Union<readonly [Schema.Struct<{
                readonly format: Schema.Literal<"flat-text">;
                readonly text: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly truncated: Schema.Boolean;
            }>, Schema.Struct<{
                readonly format: Schema.Literal<"element-tree">;
                readonly coordinateSpace: Schema.Literal<"captured-image">;
                readonly imageSize: Schema.Struct<{
                    readonly width: Schema.Int;
                    readonly height: Schema.Int;
                }>;
                readonly truncated: Schema.Boolean;
                readonly root: Schema.Codec<import("./chatAttachment.ts").SnapShotAccessibilityNode, import("./chatAttachment.ts").SnapShotAccessibilityNode, never, never>;
            }>]>>;
            readonly appIdentifier: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly appIconDataUrl: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>;
        readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly sizeBytes: Schema.Int;
        readonly kind: Schema.Literal<"image">;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly attachmentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly mimeType: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly sizeBytes: Schema.Int;
        readonly kind: Schema.Literal<"file">;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"terminal">;
        readonly terminalId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly terminalLabel: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly lineStart: Schema.Int;
        readonly lineEnd: Schema.Int;
        readonly text: Schema.String;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly pageUrl: Schema.String;
        readonly pageTitle: Schema.NullOr<Schema.String>;
        readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly selector: Schema.NullOr<Schema.String>;
        readonly htmlPreview: Schema.String;
        readonly componentName: Schema.NullOr<Schema.String>;
        readonly source: Schema.NullOr<Schema.Struct<{
            readonly functionName: Schema.NullOr<Schema.String>;
            readonly fileName: Schema.NullOr<Schema.String>;
            readonly lineNumber: Schema.NullOr<Schema.Int>;
            readonly columnNumber: Schema.NullOr<Schema.Int>;
        }>>;
        readonly styles: Schema.String;
        readonly kind: Schema.Literal<"element">;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"preview-annotation">;
        readonly annotationId: Schema.String;
        readonly pageUrl: Schema.String;
        readonly pageTitle: Schema.NullOr<Schema.String>;
        readonly comment: Schema.String;
        readonly targetSummary: Schema.String;
        readonly styleChanges: Schema.$Array<Schema.String>;
        readonly elements: Schema.optionalKey<Schema.$Array<Schema.Struct<{
            readonly pageUrl: Schema.String;
            readonly pageTitle: Schema.NullOr<Schema.String>;
            readonly tagName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly selector: Schema.NullOr<Schema.String>;
            readonly htmlPreview: Schema.String;
            readonly componentName: Schema.NullOr<Schema.String>;
            readonly source: Schema.NullOr<Schema.Struct<{
                readonly functionName: Schema.NullOr<Schema.String>;
                readonly fileName: Schema.NullOr<Schema.String>;
                readonly lineNumber: Schema.NullOr<Schema.Int>;
                readonly columnNumber: Schema.NullOr<Schema.Int>;
            }>>;
            readonly styles: Schema.String;
        }>>>;
        readonly elementIds: Schema.optionalKey<Schema.$Array<Schema.String>>;
        readonly regionCount: Schema.optionalKey<Schema.Int>;
        readonly strokeCount: Schema.optionalKey<Schema.Int>;
        readonly styleChangeDetails: Schema.optionalKey<Schema.$Array<Schema.Struct<{
            readonly targetId: Schema.String;
            readonly selector: Schema.NullOr<Schema.String>;
            readonly property: Schema.String;
            readonly previousValue: Schema.String;
            readonly value: Schema.String;
        }>>>;
        readonly screenshotContextId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">>;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"review-comment">;
        readonly sectionId: Schema.NonEmptyString;
        readonly sectionTitle: Schema.String;
        readonly filePath: Schema.NonEmptyString;
        readonly startIndex: Schema.Int;
        readonly endIndex: Schema.Int;
        readonly rangeLabel: Schema.String;
        readonly text: Schema.String;
        readonly diff: Schema.String;
        readonly fenceLanguage: Schema.optionalKey<Schema.String>;
        readonly pullRequest: Schema.optionalKey<Schema.Struct<{
            readonly number: Schema.Int;
            readonly title: Schema.String;
            readonly url: Schema.String;
            readonly headBranch: Schema.String;
            readonly baseBranch: Schema.String;
            readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
            readonly isDraft: Schema.Boolean;
        }>>;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"mention">;
        readonly path: Schema.NonEmptyString;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"skill">;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"thread">;
        readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
        readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly title: Schema.String;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"environment">;
        readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.Literal<"response">;
        /** Where the response is and how it starts, as the reader saw it. */
        readonly citation: Schema.Struct<{
            readonly version: Schema.Literal<1>;
            readonly environmentId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">;
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly messageId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "MessageId">;
            readonly text: Schema.String;
            readonly comment: Schema.optional<Schema.String>;
            readonly start: Schema.Int;
            readonly end: Schema.Int;
            readonly prefix: Schema.String;
            readonly suffix: Schema.String;
        }>;
        readonly itemId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "TurnItemId">;
        /** The subagents whose results that response reported on. */
        readonly subagents: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
            readonly title: Schema.String;
            /** Set when the subagent's thread lives on a linked environment. */
            readonly environmentId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
        }>>>;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>, Schema.Struct<{
        readonly kind: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly payload: Schema.Unknown;
        readonly version: Schema.Literal<1>;
        readonly contextId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ComposerContextId">;
        readonly label: Schema.String;
    }>]>>, Schema.$Array<Schema.Unknown>, never, never>;
}>;
export type OrchestrationMessageContext = typeof OrchestrationMessageContext.Type;
