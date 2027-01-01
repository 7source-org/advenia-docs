export interface ContentsItem {
    id: string;
    title: string;
    items: Array<{ id: string; title: string }>;
}

interface HeadingLike {
    url: string;
    depth: number;
    title: string;
}

/** These sections are already in view or in a part that opens before the steps. */
const NOT_LISTED = new Set(["goal", "prerequisites", "permissions"]);

/** Sections and their parts, for the "In this guide" list. Questions and glossary terms have their own ways to browse. */
export function toContents(headings: readonly HeadingLike[], { withParts }: { withParts: boolean }): ContentsItem[] {
    const contents: ContentsItem[] = [];
    let section: ContentsItem | null = null;
    for (const { url, depth, title } of headings) {
        const id = url.replace(/^#/, "");
        if (depth === 2) {
            section = { id, title, items: [] };
            if (!NOT_LISTED.has(id)) contents.push(section);
        } else if (depth === 3 && withParts && section && section.id !== "faq") {
            section.items.push({ id, title });
        }
    }
    return contents;
}

const WORDS_PER_MINUTE = 200;

export function toReadingMinutes(passages: readonly string[]): number {
    const words = passages.join(" ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
