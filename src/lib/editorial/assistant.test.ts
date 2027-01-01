import { expect, it } from "vitest";
import { assistantCoverageErrors } from "./assistant";

it("requires the whole assistant journey even when all translations of one guide disappear together", () => {
    expect(assistantCoverageErrors(true, [])).toEqual(expect.arrayContaining([expect.stringContaining("troubleshooting-assistant")]));
});

it("flags assistant claims in public copy on a release without it while allowing the export wizard", () => {
    const page = {
        pageId: "export",
        filePath: "export.pt.mdx",
        locale: "pt" as const,
        title: "Assistente de exportação",
        description: "",
        body: "Converse com o assistente do Advenia.",
    };
    expect(assistantCoverageErrors(false, [page])).toHaveLength(1);
    expect(
        assistantCoverageErrors(false, [
            { ...page, body: "" },
            { ...page, draft: true },
        ]),
    ).toEqual([]);
});
