import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { frontmatter } from "fumadocs-core/content/md/frontmatter";
import { structure, type StructuredData } from "fumadocs-core/mdx-plugins/remark-structure";
import { createI18nSearchAPI, type AdvancedIndex } from "fumadocs-core/search/server";
import type * as PageTree from "fumadocs-core/page-tree";
import { loader, type MetaData, type PageData, type StaticSource } from "fumadocs-core/source";
import { isInternalDocPath, isPublicDocPage, parseCustomSlugs } from "@/lib/docs/filtering";
import { getTaskLabels, rankResults } from "./ranking";
import { i18n, type RouteLocale } from "@/lib/i18n/config";

export interface SearchIndexEntry extends AdvancedIndex {
    locale: RouteLocale;
    path: string;
    draft?: boolean;
}

export const DOCS_SEARCH_OPTIONS = {
    tolerance: 1,
} as const;

export function createDocsSearchAPI(entries: readonly SearchIndexEntry[]) {
    const publicIndexes: Array<AdvancedIndex & { locale: RouteLocale }> = entries
        .filter((entry) => !entry.draft && !isInternalDocPath(entry.path))
        .map(({ path: _path, draft: _draft, ...index }) => index);

    return createI18nSearchAPI("advanced", {
        i18n,
        indexes: publicIndexes,
        search: DOCS_SEARCH_OPTIONS,
    });
}

function collectBreadcrumbs(node: PageTree.Root | PageTree.Folder, parents: string[], out: Map<string, string[]>): Map<string, string[]> {
    const label = typeof node.name === "string" && node.name.length > 0 ? node.name : null;
    const nextParents = label ? [...parents, label] : parents;

    if ("type" in node && node.type === "folder" && node.index && !out.has(node.index.url)) {
        out.set(node.index.url, nextParents);
    }

    let current = nextParents;
    for (const child of node.children) {
        if (child.type === "separator") {
            const sepLabel = typeof child.name === "string" && child.name.length > 0 ? child.name : null;
            current = sepLabel ? [...nextParents, sepLabel] : nextParents;
        } else if (child.type === "folder") {
            collectBreadcrumbs(child, current, out);
        } else if (child.type === "page" && !out.has(child.url)) {
            out.set(child.url, current);
        }
    }

    return out;
}

interface SearchableSource {
    getPages: () => Array<{
        path: string;
        url: string;
        locale?: string;
        data: {
            pageId?: string;
            title: string;
            description?: string;
            draft?: boolean;
            structuredData: StructuredData | (() => Promise<StructuredData>);
        };
    }>;
    getPageTree: (locale?: string) => PageTree.Root;
}

const ALL_MATCHES = 2000;
const SHOWN_MATCHES = 60;

export function createDocsSearchFromSource(sourceInstance: SearchableSource) {
    const publicPages = sourceInstance.getPages().filter((page) => isPublicDocPage(page));
    const localeOf = (page: { locale?: string }) => (page.locale ?? i18n.defaultLanguage) as RouteLocale;
    const tasksByUrl = new Map(publicPages.map((page) => [page.url, getTaskLabels(page.data.pageId ?? "", localeOf(page))]));
    const referenceUrls = new Set(publicPages.filter((page) => page.data.pageId?.startsWith("reference-")).map((page) => page.url));

    const engine = createI18nSearchAPI("advanced", {
        i18n,
        search: DOCS_SEARCH_OPTIONS,
        async indexes() {
            const treesByLocale = new Map<string, Map<string, string[]>>();

            const getBreadcrumbs = (locale: string, url: string): string[] | undefined => {
                let map = treesByLocale.get(locale);
                if (!map) {
                    map = collectBreadcrumbs(sourceInstance.getPageTree(locale), [], new Map());
                    treesByLocale.set(locale, map);
                }
                return map.get(url);
            };

            return Promise.all(
                publicPages.map(async (page) => {
                    const locale = localeOf(page);
                    const structuredData =
                        typeof page.data.structuredData === "function" ? await page.data.structuredData() : page.data.structuredData;

                    return {
                        id: `${locale}:${page.url}`,
                        locale,
                        title: page.data.title,
                        description: page.data.description,
                        url: page.url,
                        breadcrumbs: getBreadcrumbs(locale, page.url),
                        structuredData: {
                            headings: structuredData.headings,
                            contents: [
                                ...(tasksByUrl.get(page.url) ?? []).map((content) => ({ heading: undefined, content })),
                                ...structuredData.contents,
                            ],
                        },
                    };
                }),
            );
        },
    });

    // The engine cuts its list before the ranking, so ask for every match and cut afterwards.
    const search: typeof engine.search = async (query, options) => {
        const matches = await engine.search(query, { ...options, limit: ALL_MATCHES });
        return rankResults(query, matches, tasksByUrl, (url) => referenceUrls.has(url)).slice(0, options?.limit ?? SHOWN_MATCHES);
    };

    return {
        search,
        async GET(request: Request) {
            const { searchParams } = new URL(request.url);
            const query = searchParams.get("query")?.trim().slice(0, 200);
            return Response.json(query ? await search(query, { locale: searchParams.get("locale") ?? undefined }) : []);
        },
    };
}

interface DirectoryDocPageData extends PageData {
    pageId?: string;
    title: string;
    description?: string;
    slug?: string;
    draft?: boolean;
    structuredData: StructuredData;
}

type DirectorySource = StaticSource<{
    pageData: DirectoryDocPageData;
    metaData: MetaData;
}>;

function walkContentFiles(dir: string, baseDir: string): DirectorySource["files"] {
    const files: DirectorySource["files"] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...walkContentFiles(fullPath, baseDir));
            continue;
        }

        const relPath = path.relative(baseDir, fullPath).split(path.sep).join("/");
        if (entry.name.endsWith(".mdx") || entry.name.endsWith(".md")) {
            const raw = readFileSync(fullPath, "utf8");
            const parsed = frontmatter(raw);
            const data = (parsed.data ?? {}) as Record<string, unknown>;
            files.push({
                type: "page",
                path: relPath,
                data: {
                    pageId: typeof data.pageId === "string" ? data.pageId : undefined,
                    title: typeof data.title === "string" ? data.title : relPath,
                    description: typeof data.description === "string" ? data.description : undefined,
                    slug: typeof data.slug === "string" ? data.slug : undefined,
                    draft: data.draft === true,
                    structuredData: structure(parsed.content),
                },
            });
        } else if (entry.name.endsWith(".json")) {
            files.push({
                type: "meta",
                path: relPath,
                data: JSON.parse(readFileSync(fullPath, "utf8")) as MetaData,
            });
        }
    }
    return files;
}

export async function createDocsSearchFromDirectory(contentDir: string) {
    const directorySource: DirectorySource = {
        files: walkContentFiles(contentDir, contentDir),
    };
    const dirSource = loader({
        baseUrl: "/docs",
        i18n,
        source: directorySource,
        slugs(file, next) {
            return parseCustomSlugs(file.data.slug) ?? next();
        },
    });

    return createDocsSearchFromSource(dirSource);
}
