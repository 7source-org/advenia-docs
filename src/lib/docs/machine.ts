import { extractHeadingIds } from "@/lib/editorial/parity";
import manifest from "@/lib/openapi/openapi-manifest.json";
import { READ_ONLY_BANNER_COPY } from "@/lib/openapi/notice";
import { operationMarkdown } from "@/lib/openapi/markdown";
import { loadWorkspaceEditorialDocuments } from "@/lib/editorial/workspace";
import { ROUTE_LOCALES, toLanguageTag, type RouteLocale } from "@/lib/i18n/config";
import { RELEASE_MANIFEST } from "@/lib/release/manifest";
import { resolveSiteUrl } from "@/lib/seo/metadata";
import { getDocsCategories, getDocsStartingPaths } from "./navigation";
import { parseCustomSlugs } from "./filtering";

const release = RELEASE_MANIFEST.product.releaseLabel;

function renderBody(body: string, locale: RouteLocale, origin: string) {
    const cards = [...getDocsStartingPaths(locale), ...getDocsCategories(locale)];
    return body
        .trim()
        .replace(/\{\/\*.*?\*\/\}/g, "")
        .replace(/<DocsHub [^>]*\/>/, () => cards.map((c) => `- [${c.title}](${c.href}) — ${c.description}`).join("\n"))
        .replace(/<\/?Cards>/g, "")
        .replace(/^ *<Card\s+title="([^"]+)"\s+description="([^"]+)"\s+href="([^"]+)"\s*\/>/gm, "- [$1]($3) — $2")
        .replace(/<AnnotatedScreenshot\b[\s\S]*?\/>/g, (block) => {
            const notes = Array.from(
                block.matchAll(/(?:alt=|caption=|label:|description:)\s*"((?:\\.|[^"\\])*)"/g),
                (m) => JSON.parse('"' + m[1] + '"') as string,
            );
            return notes.join("\n\n");
        })
        .replace(/\]\(\//g, `](${origin}/`);
}

export function generateDocs() {
    const files = new Map<string, string>();
    const origin = resolveSiteUrl();
    const pages = loadWorkspaceEditorialDocuments("content/docs").filter((p) => !p.draft);
    for (const locale of ROUTE_LOCALES) {
        const header = `# Advenia · ${toLanguageTag(locale)} · ${release}\n`;
        const index = [header],
            full = [header];
        const localized = pages
            .filter((p) => p.locale === locale)
            .map((page) => {
                const slugs = parseCustomSlugs(page.slug);
                if (!slugs || page.release !== release) throw new Error(page.filePath);
                const section = page.filePath.slice("content/docs/".length).split("/").slice(0, -1)[0] ?? "";
                return { ...page, section, url: [origin, locale, "docs", ...slugs].join("/") };
            });
        const routes = new Map(localized.map((p) => [p.url, extractHeadingIds(p.body)]));
        const links = new Set<string>();
        if (routes.size !== localized.length) throw new Error("Duplicate Docs URL: " + locale);
        const sections = [{ id: "", title: localized.find((p) => p.pageId === "docs-home")!.title }, ...getDocsCategories(locale)];
        for (const section of sections) {
            index.push("## " + section.title);
            for (const page of localized.filter((p) => p.section === section.id)) {
                const { url } = page;
                const reference = /<ApiReference(?:Group\s+tag="([^"]+)"|Webhooks)\s+locale="(\w+)"\s*\/>/;
                const group = page.body.match(reference);
                if (group && group[2] !== locale) throw new Error(page.filePath);
                const operations = group ? operationMarkdown(group[1], locale) : [];
                const body = renderBody(page.body, locale, origin).replace(
                    reference,
                    () =>
                        READ_ONLY_BANNER_COPY[locale].note +
                        "\n\n" +
                        operations.map((op) => `- [${op.title}](${origin}/${locale}/markdown/${op.id}.md) — ${op.description}`).join("\n"),
                );
                if (/<(?:ApiReference|Card|DocsHub|AnnotatedScreenshot)/.test(body)) throw new Error("Unconverted MDX: " + page.filePath);
                for (const [, target] of body.matchAll(/\]\(([^)]+)\)/g)) {
                    if (target.startsWith(origin + "/")) links.add(target);
                }
                for (const item of [{ id: page.pageId, title: page.title, description: page.description, body }, ...operations]) {
                    const path = `${locale}/markdown/${item.id}.md`;
                    if (!/^[a-z0-9_-]+$/.test(item.id)) throw new Error(path);
                    if (files.has(path)) throw new Error("Duplicate " + path);
                    const markdown = `# ${item.title}\n\n${item.description}\n\n<${url}> · ${toLanguageTag(locale)} · ${release}\n\n${item.body}\n`;
                    files.set(path, markdown);
                    index.push(`- [${item.title}](${origin}/${path}) — ${item.description}`);
                    full.push(markdown);
                }
            }
            index.push("");
        }
        for (const target of links) {
            const [url, fragment] = target.split("#");
            const anchors = routes.get(url);
            if (anchors && (!fragment || anchors.includes(fragment))) continue;
            const markdown = files.get(url.slice(origin.length + 1));
            if (
                url.startsWith(origin + "/" + locale + "/markdown/") &&
                markdown &&
                (!fragment || extractHeadingIds(markdown).includes(fragment))
            )
                continue;
            throw new Error("Invalid Docs link: " + target);
        }
        const expectedCount = localized.length + manifest.operationCount + manifest.webhookCount;
        if (full.length !== expectedCount + 1 || localized.some((p) => !files.has(locale + "/markdown/" + p.pageId + ".md")))
            throw new Error("Incomplete Docs coverage: " + locale);
        files.set(locale + "/llms.txt", index.join("\n"));
        files.set(locale + "/llms-full.txt", full.join("\n"));
    }
    return files;
}

export function compareDocs(published: ReadonlyMap<string, string>) {
    const expected = generateDocs();
    return [...new Set([...expected.keys(), ...published.keys()])].filter((path) => published.get(path) !== expected.get(path));
}
