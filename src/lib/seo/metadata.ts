import type { Metadata, MetadataRoute } from "next";
import { DEFAULT_ROUTE_LOCALE, ROUTE_LOCALES, toLanguageTag, toOpenGraphLocale, type RouteLocale } from "@/lib/i18n/config";
import { normalizePathname, type PageRouteMap } from "@/lib/i18n/routing";

export const DEFAULT_SITE_URL = "https://advenia.7source.org";
const SITE_NAME = "Advenia";

export type PageKind = "home" | "docs";

export interface PageIdentity {
    locale: RouteLocale;
    title: string;
    description: string;
    kind: PageKind;
}

export interface PageMetadataInput extends PageIdentity {
    pathname: string;
    alternatesByLocale?: Partial<Record<RouteLocale, string>>;
    siteUrl?: string;
    indexable?: boolean;
}

export const HOME_METADATA_BY_LOCALE: Record<RouteLocale, { title: string; description: string }> = {
    en: {
        title: "Advenia — Ministry scheduling for local Churches",
        description: "Free, open-source, self-hosted software by 7Source for organizing Seventh-day Adventist Church Ministry Schedules.",
    },
    pt: {
        title: "Advenia — Escalas de ministérios para igrejas locais",
        description: "Software livre, gratuito e auto-hospedado da 7Source para organizar escalas de ministérios em igrejas adventistas.",
    },
    es: {
        title: "Advenia — Turnos de ministerios para iglesias locales",
        description: "Software libre, gratuito y autohospedado de 7Source para organizar turnos de ministerios en iglesias adventistas.",
    },
};

export function resolveSiteUrl(env: Record<string, string | undefined> = process.env): string {
    const raw = env.NEXT_PUBLIC_SITE_URL?.trim();
    if (!raw) return DEFAULT_SITE_URL;
    return raw.replace(/\/+$/, "");
}

export function isIndexableEnvironment(env: Record<string, string | undefined> = process.env): boolean {
    if (env.ALLOW_INDEXING === "false") return false;
    if (env.VERCEL_ENV && env.VERCEL_ENV !== "production") return false;
    return true;
}

function toAbsoluteUrl(siteUrl: string, pathname: string): string {
    const cleanBase = siteUrl.replace(/\/+$/, "");
    const cleanPath = normalizePathname(pathname);
    return `${cleanBase}${cleanPath === "/" ? "" : cleanPath}`;
}

export function buildHreflangMap(
    alternatesByLocale: Partial<Record<RouteLocale, string>> | undefined,
    siteUrl: string,
): Record<string, string> {
    const languages: Record<string, string> = {};
    if (!alternatesByLocale) return languages;

    for (const locale of ROUTE_LOCALES) {
        const path = alternatesByLocale[locale];
        if (path) {
            languages[toLanguageTag(locale)] = toAbsoluteUrl(siteUrl, path);
        }
    }

    const defaultPath = alternatesByLocale[DEFAULT_ROUTE_LOCALE];
    if (defaultPath) {
        languages["x-default"] = toAbsoluteUrl(siteUrl, defaultPath);
    }

    return languages;
}

function formatTitle(title: string, kind: PageKind): string {
    if (kind === "home" || title.includes(SITE_NAME)) {
        return title;
    }
    return `${title} | ${SITE_NAME}`;
}

export function buildOgImageUrl(siteUrl: string, page: PageIdentity): string {
    const url = new URL(`${siteUrl.replace(/\/+$/, "")}/${page.locale}/og`);
    url.searchParams.set("title", page.title);
    url.searchParams.set("description", page.description);
    url.searchParams.set("kind", page.kind);
    return url.toString();
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
    const siteUrl = (input.siteUrl ?? resolveSiteUrl()).replace(/\/+$/, "");
    const indexable = input.indexable ?? isIndexableEnvironment();
    const formattedTitle = formatTitle(input.title, input.kind);
    const canonical = toAbsoluteUrl(siteUrl, input.pathname);
    const languages = buildHreflangMap(input.alternatesByLocale, siteUrl);
    const ogImageUrl = buildOgImageUrl(siteUrl, input);

    const alternateOgLocales = ROUTE_LOCALES.filter((code) => code !== input.locale).map((code) => toOpenGraphLocale(code));

    const metadata: Metadata = {
        metadataBase: new URL(siteUrl),
        title: formattedTitle,
        description: input.description,
        icons: {
            icon: "/icon.svg",
        },
        alternates: {
            canonical,
            ...(Object.keys(languages).length > 0 ? { languages } : {}),
        },
        openGraph: {
            title: formattedTitle,
            description: input.description,
            url: canonical,
            siteName: SITE_NAME,
            locale: toOpenGraphLocale(input.locale),
            alternateLocale: alternateOgLocales,
            type: input.kind === "docs" ? "article" : "website",
            images: [
                {
                    url: ogImageUrl,
                    width: 1200,
                    height: 630,
                    alt: formattedTitle,
                    type: "image/png",
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: formattedTitle,
            description: input.description,
            images: [ogImageUrl],
        },
    };

    if (!indexable) {
        metadata.robots = {
            index: false,
            follow: false,
            googleBot: {
                index: false,
                follow: false,
            },
        };
    }

    return metadata;
}

export function buildRobotsConfig(input?: { indexable?: boolean; siteUrl?: string }): MetadataRoute.Robots {
    const siteUrl = (input?.siteUrl ?? resolveSiteUrl()).replace(/\/+$/, "");
    const indexable = input?.indexable ?? isIndexableEnvironment();

    if (!indexable) {
        return {
            rules: {
                userAgent: "*",
                disallow: "/",
            },
        };
    }

    return {
        rules: {
            userAgent: "*",
            allow: "/",
        },
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}

export function buildSitemapEntries(routeMap: PageRouteMap, siteUrl = resolveSiteUrl()): MetadataRoute.Sitemap {
    const cleanBase = siteUrl.replace(/\/+$/, "");
    const entries: MetadataRoute.Sitemap = [];

    for (const [pageId, pathsByLocale] of Object.entries(routeMap)) {
        const languages = buildHreflangMap(pathsByLocale, cleanBase);
        for (const locale of ROUTE_LOCALES) {
            const path = pathsByLocale[locale];
            if (!path) continue;
            entries.push({
                url: toAbsoluteUrl(cleanBase, path),
                priority: pageId === "home" ? 1 : pageId === "docs-home" ? 0.9 : 0.7,
                alternates: {
                    languages,
                },
            });
        }
    }

    return entries;
}
