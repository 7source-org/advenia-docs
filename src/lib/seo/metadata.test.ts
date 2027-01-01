import { describe, expect, it } from "vitest";
import {
    buildPageMetadata,
    buildRobotsConfig,
    buildSitemapEntries,
    DEFAULT_SITE_URL,
    isIndexableEnvironment,
    resolveSiteUrl,
} from "./metadata";
import type { PageRouteMap } from "@/lib/i18n/routing";

const sampleRouteMap: PageRouteMap = {
    home: {
        en: "/en",
        pt: "/pt",
        es: "/es",
    },
    installation: {
        en: "/en/docs/installation",
        pt: "/pt/docs/instalacao",
        es: "/es/docs/instalacion",
    },
};

describe("centralized localized metadata and SEO", () => {
    it("emits localized titles, descriptions, canonical URLs, hreflang alternates, icon, and OpenGraph/WhatsApp previews", () => {
        const meta = buildPageMetadata({
            locale: "pt",
            title: "Instalação",
            description: "Guia passo a passo para instalar e verificar uma Instalação do Advenia.",
            pathname: "/pt/docs/instalacao",
            alternatesByLocale: sampleRouteMap.installation,
            kind: "docs",
            siteUrl: DEFAULT_SITE_URL,
            indexable: true,
        });

        expect(meta.title).toBe("Instalação | Advenia");
        expect(meta.description).toBe("Guia passo a passo para instalar e verificar uma Instalação do Advenia.");
        expect(meta.alternates?.canonical).toBe("https://advenia.7source.org/pt/docs/instalacao");
        expect(meta.alternates?.languages).toEqual({
            en: "https://advenia.7source.org/en/docs/installation",
            "pt-BR": "https://advenia.7source.org/pt/docs/instalacao",
            "es-419": "https://advenia.7source.org/es/docs/instalacion",
            "x-default": "https://advenia.7source.org/en/docs/installation",
        });

        expect(meta.icons).toEqual({ icon: "/icon.svg" });
        expect(meta.openGraph).toMatchObject({
            title: "Instalação | Advenia",
            description: "Guia passo a passo para instalar e verificar uma Instalação do Advenia.",
            url: "https://advenia.7source.org/pt/docs/instalacao",
            siteName: "Advenia",
            locale: "pt_BR",
            type: "article",
        });

        const ogImages = Array.isArray(meta.openGraph?.images) ? meta.openGraph.images : [];
        expect(ogImages).toHaveLength(1);
        expect(ogImages[0]).toMatchObject({
            width: 1200,
            height: 630,
            type: "image/png",
        });
    });

    it("marks preview environments non-indexable in page metadata and robots.txt", () => {
        expect(isIndexableEnvironment({ VERCEL_ENV: "production" })).toBe(true);
        expect(isIndexableEnvironment({ VERCEL_ENV: "preview" })).toBe(false);
        expect(isIndexableEnvironment({ ALLOW_INDEXING: "false" })).toBe(false);

        const previewMeta = buildPageMetadata({
            locale: "en",
            title: "Advenia",
            description: "Open-source ministry scheduling.",
            pathname: "/en",
            alternatesByLocale: sampleRouteMap.home,
            kind: "home",
            siteUrl: DEFAULT_SITE_URL,
            indexable: false,
        });
        expect(previewMeta.robots).toEqual({
            index: false,
            follow: false,
            googleBot: {
                index: false,
                follow: false,
            },
        });

        expect(buildRobotsConfig({ indexable: false, siteUrl: DEFAULT_SITE_URL })).toEqual({
            rules: {
                userAgent: "*",
                disallow: "/",
            },
        });

        expect(buildRobotsConfig({ indexable: true, siteUrl: DEFAULT_SITE_URL })).toEqual({
            rules: {
                userAgent: "*",
                allow: "/",
            },
            sitemap: "https://advenia.7source.org/sitemap.xml",
        });
    });

    it("builds sitemap entries with localized hreflang alternates resolved from permanent page IDs", () => {
        const entries = buildSitemapEntries(sampleRouteMap, DEFAULT_SITE_URL);
        expect(entries).toHaveLength(6);

        const ptInstall = entries.find((entry) => entry.url === "https://advenia.7source.org/pt/docs/instalacao");
        expect(ptInstall).toBeDefined();
        expect(ptInstall?.alternates?.languages).toEqual({
            en: "https://advenia.7source.org/en/docs/installation",
            "pt-BR": "https://advenia.7source.org/pt/docs/instalacao",
            "es-419": "https://advenia.7source.org/es/docs/instalacion",
            "x-default": "https://advenia.7source.org/en/docs/installation",
        });
    });

    it("normalizes configured site URLs without trailing slashes", () => {
        expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://advenia.7source.org/" })).toBe("https://advenia.7source.org");
        expect(resolveSiteUrl({})).toBe("https://advenia.7source.org");
    });
});
