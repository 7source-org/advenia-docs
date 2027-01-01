import { parseArgs } from "node:util";
import {
    assertCheck,
    fetchNoRedirect,
    verifyEntryPointRedirects,
    verifyPermanentRedirects,
    verifySearchApiQueries,
    waitForSite,
    type HttpCheckContext,
} from "../src/lib/verification/http-checks";
import { extractHtmlMetadata, parseSitemapUrls } from "../src/lib/verification/site-checks";

const { values } = parseArgs({
    options: {
        "base-url": { type: "string", default: "https://advenia.7source.org" },
        "expect-preview": { type: "boolean", default: false },
        "bypass-secret": { type: "string" },
    },
});

const baseUrl = values["base-url"].replace(/\/+$/, "");
const expectPreview = values["expect-preview"];
const bypassSecret = values["bypass-secret"] ?? process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

const ctx: HttpCheckContext = {
    baseUrl,
    headers: bypassSecret ? { "x-vercel-protection-bypass": bypassSecret } : undefined,
};

async function runSmokeTests() {
    await waitForSite(ctx);

    const corePages: Array<{ path: string; expectedLang: string }> = [
        { path: "/en", expectedLang: "en" },
        { path: "/pt", expectedLang: "pt-BR" },
        { path: "/es", expectedLang: "es-419" },
        { path: "/en/docs", expectedLang: "en" },
        { path: "/pt/docs", expectedLang: "pt-BR" },
        { path: "/es/docs", expectedLang: "es-419" },
        { path: "/en/docs/installation", expectedLang: "en" },
        { path: "/pt/docs/instalacao", expectedLang: "pt-BR" },
        { path: "/es/docs/instalacion", expectedLang: "es-419" },
    ];

    for (const entry of corePages) {
        const res = await fetchNoRedirect(ctx, entry.path);
        assertCheck(res.status === 200, `Expected 200 on ${entry.path}, got ${res.status}`);
        const html = await res.text();
        const meta = extractHtmlMetadata(html);
        assertCheck(
            meta.htmlLang === entry.expectedLang,
            `Expected <html lang="${entry.expectedLang}"> on ${entry.path}, got "${meta.htmlLang}"`,
        );
        assertCheck(Boolean(meta.title), `Missing <title> on ${entry.path}`);
        assertCheck(Boolean(meta.canonical), `Missing canonical link on ${entry.path}`);

        if (expectPreview) {
            const xRobots = res.headers.get("x-robots-tag") ?? "";
            assertCheck(
                xRobots.toLowerCase().includes("noindex") || (meta.robots ?? "").toLowerCase().includes("noindex"),
                `Expected preview noindex protection on ${entry.path}`,
            );
        }
    }

    const iconRes = await fetchNoRedirect(ctx, "/icon.svg");
    assertCheck(iconRes.status === 200, `Expected 200 on /icon.svg, got ${iconRes.status}`);

    const robotsRes = await fetchNoRedirect(ctx, "/robots.txt");
    assertCheck(robotsRes.status === 200, `Expected 200 on /robots.txt, got ${robotsRes.status}`);
    const robotsTxt = await robotsRes.text();
    if (expectPreview) {
        assertCheck(/Disallow:\s*\//i.test(robotsTxt), `Expected preview robots.txt to disallow indexing:\n${robotsTxt}`);
    } else {
        assertCheck(/Sitemap:/i.test(robotsTxt), `Expected production robots.txt to advertise sitemap:\n${robotsTxt}`);
    }

    const sitemapRes = await fetchNoRedirect(ctx, "/sitemap.xml");
    assertCheck(sitemapRes.status === 200, `Expected 200 on /sitemap.xml, got ${sitemapRes.status}`);
    const sitemapUrls = parseSitemapUrls(await sitemapRes.text());
    assertCheck(sitemapUrls.length >= 6, `Expected sitemap.xml to contain localized routes, found ${sitemapUrls.length}`);

    await verifyEntryPointRedirects(ctx);
    const redirectCount = await verifyPermanentRedirects(ctx);
    await verifySearchApiQueries(ctx, [
        { locale: "en", query: "installation", expectedUrlPrefix: "/en/docs/installation" },
        { locale: "pt", query: "trocar minha escala", expectedUrlPrefix: "/pt/docs/membros/troca-de-escala" },
        { locale: "es", query: "instalacion", expectedUrlPrefix: "/es/docs/instalacion" },
    ]);

    console.log(
        `Smoke test passed for ${baseUrl} (${expectPreview ? "preview" : "production"}): ${corePages.length} core pages, ${redirectCount} permanent redirects, entry points, SEO endpoints, and 3-locale Docs search verified.`,
    );
}

runSmokeTests().catch((error) => {
    console.error("Smoke test failed:", error);
    process.exit(1);
});
