import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
    buildGitHubCorrectionUrl,
    DOCS_CORRECTION_TEMPLATE,
    extractIssueTemplateFieldIds,
    isDocsCorrectionIssueUrl,
    parseGitHubCorrectionUrl,
} from "./correction-link";

describe("GitHub documentation correction link and issue form alignment", () => {
    it("prefills the structured GitHub issue form with permanent page ID, canonical URL, and active language tag", () => {
        const href = buildGitHubCorrectionUrl({
            pageId: "getting-started-join-church",
            pageUrl: "https://advenia.7source.org/pt/docs/primeiros-passos/entrar-em-uma-igreja",
            locale: "pt",
            pageTitle: "Entrar em uma igreja por convite",
            repoUrl: "https://github.com/7source-org/advenia-docs",
        });

        const parsed = parseGitHubCorrectionUrl(href);
        expect(parsed).toEqual({
            template: DOCS_CORRECTION_TEMPLATE,
            pageId: "getting-started-join-church",
            pageUrl: "https://advenia.7source.org/pt/docs/primeiros-passos/entrar-em-uma-igreja",
            language: "pt-BR",
            title: "[Docs][pt-BR] Entrar em uma igreja por convite",
        });
        expect(isDocsCorrectionIssueUrl(href, "https://github.com/7source-org/advenia-docs")).toBe(true);
    });

    it("keeps prefill query keys aligned with the checked-in GitHub issue form template", () => {
        const templatePath = path.resolve(process.cwd(), ".github/ISSUE_TEMPLATE", DOCS_CORRECTION_TEMPLATE);
        const yaml = readFileSync(templatePath, "utf8");
        const fieldIds = extractIssueTemplateFieldIds(yaml);

        expect(fieldIds).toContain("page_id");
        expect(fieldIds).toContain("page_url");
        expect(fieldIds).toContain("language");
        expect(fieldIds).toContain("correction_type");
        expect(fieldIds).toContain("quoted_passage");
        expect(fieldIds).toContain("proposed_replacement");
        expect(fieldIds).toContain("wording_scope");
    });

    it("rejects non-HTTPS repository URLs", () => {
        expect(() =>
            buildGitHubCorrectionUrl({
                pageId: "docs-home",
                pageUrl: "https://advenia.7source.org/en/docs",
                locale: "en",
                pageTitle: "Advenia Documentation",
                repoUrl: "http://github.com/7source-org/advenia-docs",
            }),
        ).toThrow(/HTTPS/i);
    });
});
