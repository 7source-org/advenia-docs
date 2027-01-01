import { expect, it } from "vitest";
import { toContents, toReadingMinutes } from "./contents";

const headings = [
    { url: "#goal", depth: 2, title: "Goal" },
    { url: "#inside-goal", depth: 3, title: "Inside" },
    { url: "#steps", depth: 2, title: "Steps" },
    { url: "#one", depth: 3, title: "1. One" },
    { url: "#detail", depth: 4, title: "Detail" },
    { url: "#faq", depth: 2, title: "Questions" },
    { url: "#free", depth: 3, title: "Is it free?" },
];

it("lists the sections after the goal, with their parts but without each question", () => {
    expect(toContents(headings, { withParts: true })).toEqual([
        { id: "steps", title: "Steps", items: [{ id: "one", title: "1. One" }] },
        { id: "faq", title: "Questions", items: [] },
    ]);
    expect(toContents(headings, { withParts: false })[0]?.items).toEqual([]);
});

it("never promises less than one minute", () => {
    expect(toReadingMinutes(["a few words"])).toBe(1);
    expect(toReadingMinutes(Array.from({ length: 600 }, () => "word"))).toBe(3);
});
