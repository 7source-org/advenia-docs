import { describe, expect, it } from "vitest";
import { getAnchorAliasesForPage, getPermanentRedirects, resolveAnchorAlias, resolvePermanentRedirect } from "./redirects";

describe("version-controlled permanent redirects and anchor aliases", () => {
    it("resolves historical localized Docs paths to their canonical permanent destinations", () => {
        const ptRedirect = resolvePermanentRedirect("/pt/docs/membros/minha-escala");
        expect(ptRedirect).toEqual({
            source: "/pt/docs/membros/minha-escala",
            destination: "/pt/docs/membros/consultar-escala",
            permanent: true,
            reason: expect.any(String),
        });

        expect(resolvePermanentRedirect("/pt/docs/membros/minha-escala/")?.destination).toBe("/pt/docs/membros/consultar-escala");
        expect(resolvePermanentRedirect("/en/docs/members/my-schedule")?.destination).toBe("/en/docs/members/view-schedule");
        expect(resolvePermanentRedirect("/es/docs/miembros/mi-escala")?.destination).toBe("/es/docs/miembros/consultar-escala");
    });

    it("keeps every registered redirect permanent and valid without cycles", () => {
        const redirects = getPermanentRedirects();
        expect(redirects.length).toBeGreaterThan(0);

        const sources = new Set<string>();
        for (const entry of redirects) {
            expect(entry.permanent).toBe(true);
            expect(entry.source.startsWith("/")).toBe(true);
            expect(entry.destination.startsWith("/")).toBe(true);
            expect(entry.source).not.toBe(entry.destination);
            expect(sources.has(entry.source)).toBe(false);
            sources.add(entry.source);
        }
    });

    it("maps historical fragment aliases and hidden testimonial anchors to canonical stable English IDs", () => {
        const memberAliases = getAnchorAliasesForPage("members-view-schedule");
        expect(resolveAnchorAlias("minha-escala-do-sabado", memberAliases)).toBe("sabbath-assignment");
        expect(resolveAnchorAlias("#minha-escala-do-sabado", memberAliases)).toBe("sabbath-assignment");
        expect(resolveAnchorAlias("sabbath-assignment", memberAliases)).toBeNull();

        const homeAliases = getAnchorAliasesForPage("home");
        expect(resolveAnchorAlias("testimonials", homeAliases)).toBe("getting-started");
        expect(resolveAnchorAlias("depoimentos", homeAliases)).toBe("getting-started");
        expect(resolveAnchorAlias("testimonios", homeAliases)).toBe("getting-started");
        expect(resolveAnchorAlias("faq", homeAliases)).toBe("questions");
    });
});
