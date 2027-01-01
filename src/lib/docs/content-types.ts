import type { DocsSectionId } from "./navigation";

interface DocsTask {
    label: string;
    pageId: string;
}

interface DocsStart {
    icon: "tour" | "invitation" | "server";
    title: string;
    text: string;
    pageId: string;
}

interface DocsTaskGroup {
    section: DocsSectionId;
    title: string;
    tasks: DocsTask[];
}

export interface DocsContent {
    documentation: string;
    home: string;
    guides: string;
    groups: { use: string; build: string; consult: string };
    overview: string;
    menu: { open: string; close: string };
    search: {
        open: string;
        question: string;
        example: string;
        close: string;
        popular: string;
        loading: string;
        failed: string;
        /** `{query}` is what the reader typed. */
        empty: string;
        emptyLink: string;
    };
    hub: {
        title: string;
        lead: string;
        start: string;
        starts: DocsStart[];
        tasks: string;
        allGuides: string;
        consult: string;
        consultCards: Array<{ section: DocsSectionId; text: string }>;
    };
    taskGroups: DocsTaskGroup[];
    guide: {
        contents: string;
        /** `{minutes}` is a whole number. */
        readingTime: string;
        before: string;
        chooseRecipe: string;
        correctionQuestion: string;
        correctionAction: string;
        otherGuides: string;
        previous: string;
        next: string;
    };
    code: { copy: string; copied: string; failed: string; label: string; file: string; terminal: string };
    figure: { enlarge: string; whole: string; close: string; enlarged: string };
    glossary: { filter: string; example: string; empty: string; seeAlso: string };
}
