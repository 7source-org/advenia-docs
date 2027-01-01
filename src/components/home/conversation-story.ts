import type { Scene } from "@/components/motion/scene-clock";
import type { Conversation, Exchange } from "@/lib/home/types";

export const TYPING_INTERVAL = 24;

export interface ConversationMoment {
    exchange: number;
    phase: "typing" | "sent" | "thinking" | "answer";
    /** How many parts of the answer are visible. */
    pieces: number;
}

export type AnswerPiece = { kind: "text" | "done" | "note"; text: string };

export function answerPieces({ opening, outcomes, closing }: Exchange): AnswerPiece[] {
    return [
        ...(opening ? [{ kind: "text" as const, text: opening }] : []),
        ...outcomes,
        ...(closing ? [{ kind: "text" as const, text: closing }] : []),
    ];
}

/** Times one conversation. Long questions take longer to type and long answers stay longer to be read. */
export function planConversation({ exchanges }: Conversation): { scene: Scene; moments: ConversationMoment[] } {
    const marks: number[] = [];
    const moments: ConversationMoment[] = [];
    let time = 500;

    exchanges.forEach((item, exchange) => {
        const add = (at: number, phase: ConversationMoment["phase"], pieces = 0) => {
            marks.push(at);
            moments.push({ exchange, phase, pieces });
        };
        add(time, "typing");
        time += item.question.length * TYPING_INTERVAL + 350;
        add(time, "sent");
        time += 550;
        add(time, "thinking");
        time += 1100;
        answerPieces(item).forEach((_, index) => add(index === 0 ? time : time + 500 + (index - 1) * 600, "answer", index + 1));
        time += 2600 + item.outcomes.length * 650 + (item.closing?.length ?? 0) * 22;
    });

    return { scene: { marks, length: time + 3500 }, moments };
}
