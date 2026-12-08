export declare const GENERIC_MIME_TYPES: Set<string>;
export declare function isSvgAttachment(attachment: {
    readonly name: string;
    readonly mimeType: string;
}): boolean;
export declare function imageMimeType(attachment: {
    readonly name: string;
    readonly mimeType: string;
}): string | null;
export declare function imageMimeTypeFromBytes(bytes: Uint8Array): string | null;
