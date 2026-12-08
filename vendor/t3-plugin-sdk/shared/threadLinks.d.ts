import { EnvironmentId, ThreadId, type ScopedThreadRef } from "@t3tools/contracts";
export declare const THREAD_LINK_PROTOCOL = "t3-thread";
/** A v1 link names no environment; the message's own, or a unique match, stands in. */
export interface ThreadLink {
    readonly environmentId: EnvironmentId | null;
    readonly threadId: ThreadId;
    readonly hosted?: boolean;
}
/** Opens the thread from anywhere: the hosted app offers the desktop app, the mobile app, or itself. */
export declare function hostedThreadLink(ref: ScopedThreadRef, origin?: string): string;
/**
 * The ids as written. Thread ids can hold percent escapes of their own, so they are not decoded,
 * except in a hosted link, which escapes them itself.
 */
export declare function parseThreadLinkHref(href: string): ThreadLink | null;
/** The threads a link can name, in its own environment or else the message's: as written, then decoded for custom-scheme links. */
export declare function threadLinkCandidates(link: ThreadLink, messageEnvironmentId: EnvironmentId): ReadonlyArray<ScopedThreadRef>;
/** A v1 link its message's environment lacks opens a unique match elsewhere; a v2 link never does. */
export declare function guessThreadLinkRef(link: ThreadLink, refs: ReadonlyArray<ScopedThreadRef>): ScopedThreadRef | null;
/** A written label as the text a Markdown renderer shows: escapes, entities and emphasis resolved. */
export declare function threadLinkLabelText(label: string): string;
/** Without a label, an autolink: clients show the thread's current title. */
export declare function formatThreadLink(ref: ThreadLink, label?: string): string;
/** What a person copies out of T3 Code: a Markdown link that opens the thread anywhere. */
export declare function formatHostedThreadLink(ref: ScopedThreadRef, label: string, origin?: string): string;
export declare function hasThreadLinks(markdown: string): boolean;
/** Every thread the markdown's links can name, so their titles are keyed reads. */
export declare function threadLinkRefs(markdown: string, messageEnvironmentId: EnvironmentId): ReadonlyArray<ScopedThreadRef>;
/** Rewrites each link outside code `replace` answers for. `label` is a Markdown link's own text. */
export declare function replaceThreadLinks(markdown: string, replace: (link: ThreadLink, label: string | undefined) => string | undefined): string;
