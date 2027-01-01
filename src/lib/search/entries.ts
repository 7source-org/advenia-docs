import type { DocsSectionId } from "@/lib/docs/navigation";

interface SearchableSection {
    id: DocsSectionId;
    title: string;
    pages: Array<{ title: string; url: string }>;
}

interface SearchMatch {
    type: string;
    url: string;
    content: string;
}

export interface SearchEntry {
    url: string;
    title: string;
    /** Where the match is: the section, or the guide and its section. */
    place: string;
    section: DocsSectionId;
}

const MAX_ENTRIES = 9;
const MAX_HEADINGS_PER_PAGE = 2;

/** Turns the matches into a short list of guides, each followed by the headings that match. */
export function toSearchEntries(matches: readonly SearchMatch[], sections: readonly SearchableSection[]): SearchEntry[] {
    const pages = new Map(sections.flatMap((section) => section.pages.map((page) => [page.url, { title: page.title, section }] as const)));
    const entries: SearchEntry[] = [];
    let headings = 0;

    for (const match of matches) {
        if (entries.length === MAX_ENTRIES) break;
        const page = pages.get(match.url.split("#")[0]!);
        if (!page) continue;
        if (match.type === "page") {
            headings = 0;
            entries.push({ url: match.url, title: page.title, place: page.section.title, section: page.section.id });
        } else if (match.type === "heading" && headings < MAX_HEADINGS_PER_PAGE) {
            headings += 1;
            const title = match.content.replace(/[*_`]/g, "");
            entries.push({ url: match.url, title, place: `${page.title} · ${page.section.title}`, section: page.section.id });
        }
    }
    return entries;
}
