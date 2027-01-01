import { loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { z } from "zod";
import { isInternalDocPath, isPublicDocPage, parseCustomSlugs } from "@/lib/docs/filtering";
import { i18n, isRouteLocale, ROUTE_LOCALES, type RouteLocale } from "@/lib/i18n/config";
import type { PageRouteMap } from "@/lib/i18n/routing";

export { isInternalDocPath, isPublicDocPage, parseCustomSlugs };

const docsSchema = pageSchema.extend({
    pageId: z.string().min(1),
    slug: z.string().optional(),
    release: z.string().min(1),
    sourceHash: z.string().min(1).optional(),
    draft: z.boolean().optional(),
    anchorAliases: z
        .array(
            z.object({
                from: z.string().min(1),
                to: z.string().min(1),
            }),
        )
        .optional(),
});

const docs = defineDocs({
    dir: "content/docs",
    docs: {
        schema: docsSchema,
    },
});

export const source = loader({
    baseUrl: "/docs",
    i18n,
    source: docs.toFumadocsSource(),
    slugs(file, next) {
        const custom = parseCustomSlugs(file.data.slug);
        return custom ?? next();
    },
});

export function getPublicDocPages(locale?: RouteLocale) {
    const pages = locale ? source.getPages(locale) : source.getPages();
    return pages.filter((page) => isPublicDocPage(page));
}

export function getSiteRouteMap(): PageRouteMap {
    const routeMap: PageRouteMap = {
        home: {
            en: "/en",
            pt: "/pt",
            es: "/es",
        },
    };

    for (const locale of ROUTE_LOCALES) {
        for (const page of getPublicDocPages(locale)) {
            const pageId = page.data.pageId;
            if (!routeMap[pageId]) {
                routeMap[pageId] = {};
            }
            if (page.locale && isRouteLocale(page.locale)) {
                routeMap[pageId][page.locale] = page.url;
            }
        }
    }

    return routeMap;
}

export function getPageAlternates(pageId: string): Partial<Record<RouteLocale, string>> {
    return getSiteRouteMap()[pageId] ?? {};
}

/** Address of a guide in one language. An unknown guide stops the build instead of publishing a broken link. */
export function getDocsPath(pageId: string, locale: RouteLocale): string {
    const path = getPageAlternates(pageId)[locale];
    if (!path) throw new Error(`There is no "${pageId}" guide in "${locale}".`);
    return path;
}
