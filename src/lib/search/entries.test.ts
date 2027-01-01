import { expect, it } from "vitest";
import { toSearchEntries } from "./entries";

const sections = [
    {
        id: "members" as const,
        title: "Members",
        pages: [
            { title: "Swap a date", url: "/swap" },
            { title: "Password", url: "/password" },
        ],
    },
];

it("lists guides with at most two headings each and says where each one is", () => {
    const entries = toSearchEntries(
        [
            { type: "page", url: "/swap", content: "Swap a date" },
            { type: "text", url: "/swap#a", content: "A long sentence" },
            { type: "heading", url: "/swap#a", content: "When to **swap**" },
            { type: "heading", url: "/swap#b", content: "Second" },
            { type: "heading", url: "/swap#c", content: "Third" },
            { type: "page", url: "/unknown", content: "Not in the sidebar" },
            { type: "page", url: "/password", content: "Password" },
        ],
        sections,
    );
    expect(entries.map(({ title, place }) => [title, place])).toEqual([
        ["Swap a date", "Members"],
        ["When to swap", "Swap a date · Members"],
        ["Second", "Swap a date · Members"],
        ["Password", "Members"],
    ]);
});
