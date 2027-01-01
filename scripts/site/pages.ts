import { generateDocs } from "../../src/lib/docs/machine";
import { isDocsCorrectionIssueUrl, parseGitHubCorrectionUrl } from "../../src/lib/editorial/correction-link";
import { ROUTE_LOCALES, toLanguageTag } from "../../src/lib/i18n/config";
import { RELEASE_MANIFEST } from "../../src/lib/release/manifest";
import {
    assertCheck,
    fetchNoRedirect,
    verifyEntryPointRedirects,
    verifyPermanentRedirects,
    verifyPublicUrlReachable,
    verifySearchApiQueries,
    type HttpCheckContext,
} from "../../src/lib/verification/http-checks";
import {
    extractElementIds,
    extractHtmlMetadata,
    extractLinks,
    parseSitemapUrls,
    validatePublicHref,
} from "../../src/lib/verification/site-checks";
import { forEachInParallel } from "./pool";

const WORKERS = 8;

async function read(site: HttpCheckContext, path: string, status = 200): Promise<string> {
    const response = await fetchNoRedirect(site, path);
    assertCheck(response.status === status, `Expected ${status} on ${path}, got ${response.status}`);
    return response.text();
}

/** Every page of the sitemap, its metadata and sharing card, the Markdown copies, and all links between them. */
export async function verifyPages(site: HttpCheckContext): Promise<string> {
    assertCheck(/User-Agent:\s*\*/i.test(await read(site, "/robots.txt")), "robots.txt has no User-Agent rule");
    await read(site, "/fr/og", 404);
    const paths = parseSitemapUrls(await read(site, "/sitemap.xml")).map((url) => new URL(url).pathname);

    const pages = new Map<string, { html: string; ids: Set<string> }>();
    await forEachInParallel(paths, WORKERS, async (path) => {
        const html = await read(site, path);
        pages.set(path, { html, ids: extractElementIds(html) });
        await verifyMetadata(site, path, html);
        if (path.split("/")[2] === "docs" && path.split("/").length > 3) verifyCorrectionLink(path, html);
    });

    await verifyMarkdownCopies(site, paths);
    const publicLinks = verifyLinks(pages);
    await forEachInParallel(publicLinks, WORKERS, (href) => verifyPublicUrlReachable(href));
    await verifyRedirectsAndSearch(site);
    return `${paths.length} pages, ${publicLinks.size} public links`;
}

async function verifyMetadata(site: HttpCheckContext, path: string, html: string) {
    const locale = ROUTE_LOCALES.find((code) => path.split("/")[1] === code);
    assertCheck(locale, `Unexpected language in ${path}`);
    const meta = extractHtmlMetadata(html);
    assertCheck(meta.htmlLang === toLanguageTag(locale), `Wrong lang "${meta.htmlLang}" on ${path}`);
    for (const field of ["title", "description", "canonical", "ogTitle", "ogDescription", "ogImage"] as const) {
        assertCheck(meta[field], `Missing ${field} on ${path}`);
    }
    for (const language of ["en", "pt-BR", "es-419", "x-default"]) {
        assertCheck(meta.hreflang[language], `Missing hreflang="${language}" on ${path}`);
    }
    const card = new URL(meta.ogImage!);
    const image = await fetchNoRedirect(site, card.pathname + card.search);
    const type = image.headers.get("content-type");
    assertCheck(image.status === 200 && type === "image/png", `Sharing card of ${path} returned ${image.status} ${type}`);
    assertCheck((await image.arrayBuffer()).byteLength > 0, `Sharing card of ${path} is empty`);
}

function verifyCorrectionLink(path: string, html: string) {
    const link = extractLinks(html).find((href) => isDocsCorrectionIssueUrl(href));
    const correction = link && parseGitHubCorrectionUrl(link);
    assertCheck(correction && correction.pageUrl.endsWith(path), `Missing or wrong correction link on ${path}`);
}

async function verifyMarkdownCopies(site: HttpCheckContext, paths: string[]) {
    const sources = new Set<string>();
    await forEachInParallel(generateDocs(), WORKERS, async ([path, expected]) => {
        assertCheck((await read(site, `/${path}`)) === expected, `Old Markdown copy: ${path}`);
        const source = path.endsWith(".md") && expected.match(/^<([^>]+)> ·/m)?.[1];
        if (source) sources.add(new URL(source).pathname);
    });
    for (const path of paths.filter((path) => path.includes("/docs"))) assertCheck(sources.has(path), `No Markdown copy of ${path}`);
}

/** Fails on a link without a target and returns the links to other sites. */
function verifyLinks(pages: ReadonlyMap<string, { html: string; ids: Set<string> }>): Set<string> {
    const publicLinks = new Set<string>();
    const unpublished = RELEASE_MANIFEST.destinations
        .filter(({ status }) => status !== "verified")
        .flatMap(({ url, plannedUrl }) => [url, plannedUrl].filter((href) => href != null));

    for (const [path, { html }] of pages) {
        for (const href of extractLinks(html)) {
            if (/^(mailto|tel):/.test(href)) continue;
            if (/^https?:/.test(href)) {
                const result = validatePublicHref(href, unpublished);
                assertCheck(result.ok, `Public link on ${path}: ${result.ok ? "" : result.reason}`);
                // The form opens only for a person who is signed in on GitHub.
                if (!isDocsCorrectionIssueUrl(href)) publicLinks.add(href);
                continue;
            }
            const target = new URL(href, `http://site${path}`);
            if (/^\/(_next|brand|images)\/|\.\w+$/.test(target.pathname)) continue;
            const page = pages.get(target.pathname);
            assertCheck(page, `Broken link "${href}" on ${path}`);
            const id = decodeURIComponent(target.hash.slice(1));
            assertCheck(!id || page.ids.has(id), `Link "${href}" on ${path} has no target section`);
        }
    }
    return publicLinks;
}

async function verifyRedirectsAndSearch(site: HttpCheckContext) {
    await verifyPermanentRedirects(site);
    await verifyEntryPointRedirects(site);
    await verifySearchApiQueries(site, [
        { locale: "pt", query: "viajar", expectedUrlPrefix: "/pt/docs/membros/indisponibilidade" },
        { locale: "pt", query: "trocar minha escala", expectedUrlPrefix: "/pt/docs/membros/troca-de-escala" },
        { locale: "pt", query: "instalaçãp", expectedUrlPrefix: "/pt/docs/instalacao" },
        { locale: "pt", query: "assistente", expectedUrlPrefix: "/pt/docs/membros/assistente" },
        { locale: "en", query: "travel", expectedUrlPrefix: "/en/docs/members/unavailability" },
        { locale: "en", query: "swap my shift", expectedUrlPrefix: "/en/docs/members/swap-schedule" },
        { locale: "en", query: "installaton", expectedUrlPrefix: "/en/docs/installation" },
        { locale: "en", query: "assistant", expectedUrlPrefix: "/en/docs/members/assistant" },
        { locale: "es", query: "viajar", expectedUrlPrefix: "/es/docs/miembros/indisponibilidad" },
        { locale: "es", query: "cambiar mi turno", expectedUrlPrefix: "/es/docs/miembros/intercambio-de-turno" },
        { locale: "es", query: "instalacion", expectedUrlPrefix: "/es/docs/instalacion" },
        { locale: "es", query: "asistente", expectedUrlPrefix: "/es/docs/miembros/asistente" },
    ]);
}
