/**
 * Keeps paths percent-encoded to avoid double decoding. `localhost` and `localHostname` (the
 * machine the path lives on) are local authorities; any other becomes a UNC share.
 */
export declare function parseFileUrlHref(href: string, localHostname?: string): {
    readonly path: string;
    readonly hash: string;
} | null;
export interface FilePathPosition {
    readonly path: string;
    readonly line?: number;
    readonly column?: number;
    /** The last line of a range such as `:42-64`. Editors open at `line`. */
    readonly endLine?: number;
}
export declare function splitFilePathPosition(path: string, hash?: string): FilePathPosition;
export declare function formatFilePathPosition(position: FilePathPosition): string;
export declare function joinPath(base: string, next: string, separator: "/" | "\\"): string;
export declare function resolvePathLinkTarget(rawPath: string, cwd: string): string;
/**
 * Resolves a Markdown link's path against the folder it is read from. Links resolve like URLs, so
 * a relative target's `.` and `..` collapse textually. Absolute and `~` targets are returned as
 * written, and terminal paths use `resolvePathLinkTarget`: there a symlinked `link/..` must reach
 * the filesystem to name the file the author meant.
 */
export declare function resolveMarkdownLinkPath(path: string, baseDir: string): string;
export declare function buildFileLinkParentSuffixByPath(filePaths: ReadonlyArray<string>): Map<string, string>;
export declare function fileLinkLabel(file: FilePathPosition, parentSuffixByPath: ReadonlyMap<string, string>): string;
/**
 * Where a label made by `fileLinkLabel` holds the file's name and line numbers, in order. The
 * rest is the chip's own: the folder, the `L` before a line, and the column.
 */
export declare function fileLinkLabelParts(label: string): Array<{
    start: number;
    end: number;
}>;
