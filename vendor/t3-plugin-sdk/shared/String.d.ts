/** Trims a cut prefix, also dropping trailing Prepend characters that would join `next` (UAX #29 GB9b). */
export declare function trimCutPrefix(prefix: string, next: string): string;
export declare function truncate(text: string, maxLength?: number): string;
/** Moves a cut before `characters[end]` back so it does not split a grapheme cluster (UAX #29). */
export declare function graphemeCutIndex(characters: readonly string[], end: number): number;
