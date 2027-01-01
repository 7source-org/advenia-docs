import { extractScreenshotIds, type EditorialPageDocument } from "./parity";

const assistantPages = {
    "instance-administrators-assistant": "instance-admin-ai",
    "church-administrators-assistant": "church-admin-assistant",
    "members-assistant": "member-assistant",
    "troubleshooting-assistant": null,
    "reference-assistant": null,
};

// The Church export wizard also uses “assistente” and “asistente”.
export function mentionsAssistant(copy: string): boolean {
    return /\b(?:assistant|chatbot|assistente(?! de exportação| em 3 etapas)|asistente(?! de exportación| en 3 pasos))\b/i.test(copy);
}

// Parity checks translations of existing pages. Also catch a whole missing guide or screenshot.
export function assistantCoverageErrors(shipped: boolean, pages: readonly EditorialPageDocument[]): string[] {
    const errors: string[] = [];
    const published = pages.filter((page) => !page.draft);
    if (!shipped) {
        return published
            .filter((page) => page.pageId in assistantPages || mentionsAssistant([page.title, page.description, page.body].join("\n")))
            .map((page) => `${page.filePath}: review assistant availability against the pinned release.`);
    }
    for (const [id, screen] of Object.entries(assistantPages)) {
        const page = published.find((item) => item.pageId === id && item.locale === "en");
        if (!page) errors.push(`Missing assistant page ${id}.`);
        if (page && screen && !extractScreenshotIds(page.body).includes(screen)) errors.push(`Missing ${screen} in ${id}.`);
    }
    return errors;
}
