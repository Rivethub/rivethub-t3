import { AssistantCitation } from "@t3tools/contracts";
export declare function withAssistantCitationComment(citation: AssistantCitation, comment: string): AssistantCitation;
export declare function formatAssistantCitationHref(citation: AssistantCitation): string;
export declare function parseAssistantCitationHref(href: string): AssistantCitation | null;
export declare function assistantCitationLabel(citation: AssistantCitation): string;
export declare function serializeAssistantCitation(citation: AssistantCitation): string;
export declare function collectAssistantCitations(text: string): {
    citation: AssistantCitation;
    source: string;
    start: number;
    end: number;
}[];
export declare function assistantCitationsToPlainText(prompt: string): string;
export declare function expandAssistantCitationsForProvider(prompt: string): string;
export declare function renderAssistantCitationsAsText(prompt: string): string;
export type AssistantTextSelector = {
    readonly text: string;
    readonly start: number;
    readonly end: number;
    readonly prefix: string;
    readonly suffix: string;
};
export declare function splitsSurrogatePair(text: string, offset: number): boolean;
export declare function createAssistantTextSelector(text: string, rawStart: number, rawEnd: number): AssistantTextSelector | null;
/** Offsets use normalized UTF-16 units. Saved offsets may drift, so they cannot break context ties. */
export declare function findAssistantCitationText(text: string, selector: AssistantTextSelector): {
    start: number;
    end: number;
} | null;
