import type { mediaKindFromPath } from "./mediaPreview.ts";
import { type FilePathPosition } from "./fileLinks.ts";
/**
 * An inline code span that is a file path, matched whole. Native renderers link such spans;
 * the source also compiles as an ICU pattern, so iOS's parser can match it itself.
 * Folder and file names take the shared parser's routing punctuation (`(group)/[id]/+page.svelte`).
 */
export declare const INLINE_CODE_FILE_LINK_REGEX: RegExp;
export declare function inlineCodeFilePathCandidate(codeText: string): string | null;
export declare function safeDecodeURIComponent(value: string): string;
export declare function encodeMarkdownLinkBoundaryWhitespace(url: string, strayPercent: boolean): string;
export declare function normalizeMarkdownLinkDestination(value: string): string;
export declare function splitMarkdownLinkSearchAndHash(value: string): {
    readonly path: string;
    readonly hash: string;
};
/**
 * The decoded path a markdown destination names on the host, before any workspace resolution, or
 * null for a `file:` URL that does not parse. Clients and the guest media route both read it here.
 */
export declare function markdownDestinationHostPath(source: string): string | null;
export type MarkdownImageSource = {
    readonly _tag: "Direct";
    readonly uri: string;
} | {
    readonly _tag: "WorkspaceFile";
    readonly path: string;
    readonly relative?: true;
} | {
    readonly _tag: "Blocked";
};
/**
 * Filesystem paths belong to the environment host and must never reach a
 * browser or native image component without first becoming a signed asset URL.
 */
export declare function classifyMarkdownImageSource(value: string | null | undefined, workspaceRoot?: string | null): MarkdownImageSource;
export declare function shouldRenderMarkdownImageAsFileLink(source: MarkdownImageSource, mediaKind: ReturnType<typeof mediaKindFromPath>): boolean;
export declare function isMarkdownFileLinkLabel(label: string, href: string): boolean;
export declare function isRelativeFilePath(path: string): boolean;
export declare function parseMarkdownSandboxFileLink(href: string): FilePathPosition | null;
export declare function parseMarkdownFileLink(href: string): FilePathPosition | null;
export declare function extractInlineCodeSpans(text: string): string[];
export declare function markdownLinkDestinationScanner(markdown: string): (start: number) => {
    hrefStart: number;
    hrefEnd: number;
    end: number;
} | null;
export declare function extractMarkdownLinkHrefs(text: string): string[];
export declare function resolveMarkdownFileLinkTarget(href: string | undefined, cwd?: string, baseDir?: string | undefined): string | null;
/** Resolves the displayed position and the editor target, which opens at the start line. */
export declare function resolveMarkdownFileLink(href: string | undefined, cwd?: string, baseDir?: string | undefined): {
    sourcePath: string;
    targetPath: string;
    position: FilePathPosition;
} | null;
export declare function isWindowsDrivePathHref(href: string): boolean;
export declare const SCRIPT_PUNCTUATION: RegExp;
/** Where ASCII text runs into such a mark, or -1. Unicode before it may make the mark part of the text. */
export declare function scriptPunctuationAfterAscii(text: string): number;
export declare function absoluteFilePathMatches(text: string): Array<{
    index: number;
    path: string;
}>;
export declare const UNFINISHED_DRIVE_PATH: RegExp;
