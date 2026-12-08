import * as Schema from "effect/Schema";
/** Tags match by exact spelling and case after trimming. */
export declare const ThreadTag: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export type ThreadTag = typeof ThreadTag.Type;
/** Tags read back from storage or a peer. Lenient so a later tag rule never fails a whole thread. */
export declare const StoredThreadTags: Schema.middlewareDecoding<Schema.$Array<Schema.String>, never>;
