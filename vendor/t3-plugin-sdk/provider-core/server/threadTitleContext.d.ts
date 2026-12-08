import type { ChatAttachment } from "@t3tools/contracts";
export type ThreadTitleMessage = {
    readonly role: "user" | "assistant" | "system" | "reasoning";
    readonly text: string;
    readonly attachments?: ReadonlyArray<ChatAttachment> | undefined;
};
export declare function limitTitleMessage(text: string, budget: number): string;
export declare function formatThreadTitleContext(messages: ReadonlyArray<ThreadTitleMessage>): {
    message: string;
    attachments: {
        readonly type: string;
        readonly id: string;
        readonly name: string;
        readonly mimeType: string;
        readonly sizeBytes: number;
    }[];
};
