import { describe, expect, it } from "vitest";
import { HOME_CONTENT } from "@/lib/home/content";
import { planConversation } from "./conversation-story";

const [conversation] = HOME_CONTENT.en.assistant.conversations;

describe("planConversation", () => {
    const { scene, moments } = planConversation(conversation);

    it("gives each mark one moment, in order", () => {
        expect(moments).toHaveLength(scene.marks.length);
        expect(scene.marks).toEqual([...scene.marks].sort((a, b) => a - b));
        expect(scene.length).toBeGreaterThan(scene.marks[scene.marks.length - 1]);
    });

    it("types the question, thinks, and then shows the answer piece by piece", () => {
        const phases = moments.filter(({ exchange }) => exchange === 0).map(({ phase, pieces }) => `${phase}:${pieces}`);
        expect(phases).toEqual(["typing:0", "sent:0", "thinking:0", "answer:1", "answer:2", "answer:3", "answer:4", "answer:5"]);
    });

    it("ends with every piece of the last answer", () => {
        const last = conversation.exchanges[conversation.exchanges.length - 1];
        expect(moments[moments.length - 1]).toEqual({
            exchange: conversation.exchanges.length - 1,
            phase: "answer",
            pieces: last.outcomes.length + 1,
        });
    });
});
