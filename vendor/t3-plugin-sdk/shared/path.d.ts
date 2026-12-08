export declare function isWindowsDrivePath(value: string): boolean;
export declare function isUncPath(value: string): boolean;
/**
 * Windows treats `/` and `\` alike, so any two leading separators name a UNC
 * or device path. Touching one makes Windows sign in to that host with the
 * user's NTLM credentials, so agent-authored paths must not reach one.
 */
export declare function isNetworkPath(value: string): boolean;
/** A `\\wsl.localhost\<distro>` or `\\wsl$\<distro>` share: a WSL distro's files seen from Windows over 9P. */
export declare function isWslSharePath(value: string): boolean;
export declare function isWindowsAbsolutePath(value: string): boolean;
export declare function isExplicitRelativePath(value: string): boolean;
export declare function normalizeProjectPathForDispatch(value: string): string;
export declare function normalizeProjectPathForComparison(value: string): string;
export declare function normalizeFileMetadataPath(value: string): string;
/** Folds accented Latin letters to ASCII ("tìm" -> "tim"); other scripts pass through. */
export declare function foldLatinDiacritics(text: string): string;
export declare function newProjectFolderName(name: string): string;
/** Browser URL parsers write `C:/foo` as `/C:/foo` for file URLs. */
export declare function stripSlashPrefixedWindowsDrive(path: string): string;
export declare function isPosixAbsolutePath(path: string): boolean;
export declare function fileBasename(path: string): string;
/** A path's last segment composed to NFC for display: macOS stores many names in NFD. */
export declare function fileDisplayName(path: string): string;
export declare function workspaceRelativeFilePath(path: string, workspaceRoot: string | null | undefined): string | null;
export declare function isAbsolutePath(value: string): boolean;
/** Both ~/ and ~\ home prefixes are expanded by the destination server. */
export declare function isHostPath(value: string): boolean;
/**
 * What a folder box holds after a change. A full path pasted into it replaces the box, even after
 * the text already there, because `~/'/a b'` would create that nested folder.
 */
export declare function resolvePastedPath(previous: string, next: string): string;
export declare function resolveWorkspaceFilePath(path: string, workspaceRoot: string): string;
