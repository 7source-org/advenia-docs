import { describe, expect, it } from "vitest";
import { extractElementIds, extractHtmlMetadata, extractLinks, parseSitemapUrls, validatePublicHref } from "./site-checks";

describe("site verification HTML, sitemap, and public link checks", () => {
    it("extracts links, element IDs, language, canonical, hreflang, and OpenGraph metadata from HTML", () => {
        const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <title>Instalação | Advenia</title>
    <meta name="description" content="Guia de instalação do Advenia."/>
    <link rel="canonical" href="https://advenia.7source.org/pt/docs/instalacao"/>
    <link rel="alternate" hrefLang="en" href="https://advenia.7source.org/en/docs/installation"/>
    <link rel="alternate" hrefLang="pt-BR" href="https://advenia.7source.org/pt/docs/instalacao"/>
    <link rel="alternate" hrefLang="es-419" href="https://advenia.7source.org/es/docs/instalacion"/>
    <link rel="alternate" hrefLang="x-default" href="https://advenia.7source.org/en/docs/installation"/>
    <meta property="og:title" content="Instalação | Advenia"/>
    <meta property="og:description" content="Guia de instalação do Advenia."/>
    <meta property="og:image" content="https://advenia.7source.org/pt/og?title=Instala%C3%A7%C3%A3o"/>
</head>
<body>
    <h2 id="prerequisites">Pré-requisitos</h2>
    <a href="/pt/docs/membros/consultar-escala#sabbath-assignment">Consultar escala</a>
    <a href="#prerequisites">Topo</a>
    <a href="https://7source.org">7Source</a>
</body>
</html>`;

        const meta = extractHtmlMetadata(html);
        expect(meta.htmlLang).toBe("pt-BR");
        expect(meta.title).toBe("Instalação | Advenia");
        expect(meta.description).toBe("Guia de instalação do Advenia.");
        expect(meta.canonical).toBe("https://advenia.7source.org/pt/docs/instalacao");
        expect(meta.hreflang).toEqual({
            en: "https://advenia.7source.org/en/docs/installation",
            "pt-BR": "https://advenia.7source.org/pt/docs/instalacao",
            "es-419": "https://advenia.7source.org/es/docs/instalacion",
            "x-default": "https://advenia.7source.org/en/docs/installation",
        });
        expect(meta.ogTitle).toBe("Instalação | Advenia");
        expect(meta.ogDescription).toBe("Guia de instalação do Advenia.");
        expect(meta.ogImage).toBe("https://advenia.7source.org/pt/og?title=Instala%C3%A7%C3%A3o");

        expect(extractElementIds(html).has("prerequisites")).toBe(true);
        expect(extractLinks(html)).toEqual([
            "/pt/docs/membros/consultar-escala#sabbath-assignment",
            "#prerequisites",
            "https://7source.org",
        ]);
    });

    it("parses sitemap XML locations", () => {
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://advenia.7source.org/en</loc></url>
  <url><loc>https://advenia.7source.org/pt/docs/instalacao</loc></url>
</urlset>`;

        expect(parseSitemapUrls(xml)).toEqual(["https://advenia.7source.org/en", "https://advenia.7source.org/pt/docs/instalacao"]);
    });

    it("rejects unverified release-blocked destinations and placeholder domains in public links", () => {
        expect(validatePublicHref("https://advenia.7source.org/en/docs", [])).toEqual({ ok: true });
        expect(validatePublicHref("https://example.com/fake", [])).toEqual({
            ok: false,
            reason: expect.stringContaining("placeholder"),
        });
        expect(validatePublicHref("https://github.com/7source-org/advenia", ["https://github.com/7source-org/advenia"])).toEqual({
            ok: false,
            reason: expect.stringContaining("unverified"),
        });
    });
});
