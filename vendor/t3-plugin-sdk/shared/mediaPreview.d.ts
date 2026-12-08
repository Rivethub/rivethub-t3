export declare function fileIconPathForMimeType(path: string, mimeType?: string): string;
export declare const WORKSPACE_IMAGE_PREVIEW_EXTENSIONS: readonly [".avif", ".bmp", ".gif", ".ico", ".heic", ".heif", ".jpeg", ".jpg", ".png", ".svg", ".tif", ".tiff", ".webp"];
export declare function audioMimeTypeFromExtension(extension: string): string | null;
/** Classifies a literal filesystem extension, without URL decoding or suffix removal. */
export declare function mediaMimeTypeFromExtension(extension: string): string | null;
/** Classifies an authored media path or URL. Filesystem validation uses the literal extension. */
export declare function mediaMimeType(path: string): string | null;
export declare function mediaKindFromPath(path: string): "image" | "video" | "audio" | null;
export declare function isWorkspaceImagePreviewPath(path: string): boolean;
/** The trimmed path a tool's viewed image previews from, when clients can load it. */
export declare function viewedImagePreviewPath(path: unknown): string | undefined;
export declare function isWorkspaceAudioPreviewPath(path: string): boolean;
