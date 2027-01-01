import { describe, expect, it } from "vitest";
import { DOCS_SECTION_IDS, getDocsCategories, getDocsStartingPaths, validateDocsMetaOrder } from "./navigation";

describe("Docs hub starting paths and ordered ten-section navigation", () => {
    it("exposes exactly ten sections in the approved cross-role order", () => {
        expect(DOCS_SECTION_IDS).toEqual([
            "getting-started",
            "members",
            "ministry-leaders",
            "church-administrators",
            "instance-administrators",
            "developers-integrations",
            "contributors",
            "reference",
            "troubleshooting",
            "glossary",
        ]);
    });

    it("provides three localized starting cards linking directly to adoption, joining, and installation", () => {
        const enPaths = getDocsStartingPaths("en");
        const ptPaths = getDocsStartingPaths("pt");
        const esPaths = getDocsStartingPaths("es");

        expect(enPaths.map((p) => p.id)).toEqual(["assess-adoption", "join-church", "install-advenia"]);
        expect(enPaths.map((p) => p.href)).toEqual([
            "/en/docs/getting-started/product-tour",
            "/en/docs/getting-started/join-a-church",
            "/en/docs/installation",
        ]);
        expect(ptPaths.map((p) => p.href)).toEqual([
            "/pt/docs/primeiros-passos/tour-do-produto",
            "/pt/docs/primeiros-passos/entrar-em-uma-igreja",
            "/pt/docs/instalacao",
        ]);
        expect(esPaths.map((p) => p.href)).toEqual([
            "/es/docs/primeros-pasos/recorrido-del-producto",
            "/es/docs/primeros-pasos/unirse-a-una-iglesia",
            "/es/docs/instalacion",
        ]);
    });

    it("exposes all ten localized categories matching the section order", () => {
        for (const locale of ["en", "pt", "es"] as const) {
            const categories = getDocsCategories(locale);
            expect(categories.map((c) => c.id)).toEqual([...DOCS_SECTION_IDS]);
            expect(categories.every((c) => c.href.startsWith(`/${locale}/docs/`))).toBe(true);
        }
    });

    it("rejects out-of-order or incomplete root meta.json page arrays", () => {
        expect(validateDocsMetaOrder(["index", ...DOCS_SECTION_IDS])).toEqual({ valid: true, errors: [] });

        const wrongOrder = validateDocsMetaOrder(["index", "members", "getting-started"]);
        expect(wrongOrder.valid).toBe(false);
        expect(wrongOrder.errors.length).toBeGreaterThan(0);
    });
});
