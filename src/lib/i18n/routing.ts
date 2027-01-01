import {
    DEFAULT_ROUTE_LOCALE,
    isRouteLocale,
    LOCALE_COOKIE_MAX_AGE_SECONDS,
    LOCALE_COOKIE_NAME,
    ROUTE_LOCALES,
    type RouteLocale,
} from "./config";

export type PageRouteMap = Record<string, Partial<Record<RouteLocale, string>>>;

export function normalizePathname(pathname: string): string {
    if (!pathname || pathname === "/") return "/";
    const normalized = pathname.replace(/\/+$/, "");
    return normalized.length === 0 ? "/" : normalized;
}

function mapLanguageTagToRouteLocale(tag: string): RouteLocale | null {
    const cleaned = tag.trim().toLowerCase();
    if (!cleaned || cleaned === "*") return null;

    const primary = cleaned.split("-")[0];
    if (isRouteLocale(primary)) {
        return primary;
    }

    return null;
}

function parseAcceptLanguage(header: string | null | undefined): RouteLocale | null {
    if (!header) return null;

    const candidates: Array<{ locale: RouteLocale; quality: number; order: number }> = [];
    const parts = header.split(",");

    for (let index = 0; index < parts.length; index++) {
        const segment = parts[index]?.trim();
        if (!segment) continue;

        const [rawTag, ...params] = segment.split(";");
        const locale = mapLanguageTagToRouteLocale(rawTag ?? "");
        if (!locale) continue;

        let quality = 1;
        for (const param of params) {
            const [key, value] = param.trim().split("=");
            if (key?.toLowerCase() === "q" && value !== undefined) {
                const parsed = Number.parseFloat(value);
                if (!Number.isNaN(parsed)) {
                    quality = Math.max(0, Math.min(1, parsed));
                }
            }
        }

        if (quality > 0) {
            candidates.push({ locale, quality, order: index });
        }
    }

    candidates.sort((a, b) => b.quality - a.quality || a.order - b.order);
    return candidates[0]?.locale ?? null;
}

export function resolveEntryLocale(input: { cookieLocale?: string | null; acceptLanguage?: string | null }): RouteLocale {
    if (isRouteLocale(input.cookieLocale)) {
        return input.cookieLocale;
    }

    const fromHeader = parseAcceptLanguage(input.acceptLanguage);
    if (fromHeader) {
        return fromHeader;
    }

    return DEFAULT_ROUTE_LOCALE;
}

export function resolveEntryRedirectPath(input: {
    pathname: string;
    search?: string;
    cookieLocale?: string | null;
    acceptLanguage?: string | null;
}): string | null {
    const normalized = normalizePathname(input.pathname);
    const search = input.search ?? "";

    if (normalized === "/") {
        const locale = resolveEntryLocale(input);
        return `/${locale}${search}`;
    }

    if (normalized === "/docs") {
        const locale = resolveEntryLocale(input);
        return `/${locale}/docs${search}`;
    }

    return null;
}

export function findPageIdByPathname(routeMap: PageRouteMap, pathname: string): string | null {
    const normalized = normalizePathname(pathname);

    for (const [pageId, pathsByLocale] of Object.entries(routeMap)) {
        for (const locale of ROUTE_LOCALES) {
            const candidate = pathsByLocale[locale];
            if (candidate && normalizePathname(candidate) === normalized) {
                return pageId;
            }
        }
    }

    return null;
}

export function resolveLocaleSwitchUrl(input: {
    routeMap: PageRouteMap;
    pathname: string;
    targetLocale: RouteLocale;
    hash?: string;
    search?: string;
}): string {
    const normalized = normalizePathname(input.pathname);
    const hash = input.hash ?? "";
    const search = input.search ?? "";

    const pageId = findPageIdByPathname(input.routeMap, normalized);
    if (pageId) {
        const targetPath = input.routeMap[pageId]?.[input.targetLocale];
        if (targetPath) {
            return `${normalizePathname(targetPath)}${search}${hash}`;
        }
    }

    const segments = normalized.split("/").filter(Boolean);
    if (segments.length > 0 && isRouteLocale(segments[0])) {
        const remainder = segments.slice(1).join("/");
        const prefix = `/${input.targetLocale}`;
        const path = remainder.length > 0 ? `${prefix}/${remainder}` : prefix;
        return `${path}${search}${hash}`;
    }

    return `/${input.targetLocale}${normalized === "/" ? "" : normalized}${search}${hash}`;
}

export function buildLocalePreferenceCookie(locale: RouteLocale, options?: { secure?: boolean }): string {
    const parts = [`${LOCALE_COOKIE_NAME}=${locale}`, "Path=/", `Max-Age=${LOCALE_COOKIE_MAX_AGE_SECONDS}`, "SameSite=Lax"];
    if (options?.secure) {
        parts.push("Secure");
    }
    return parts.join("; ");
}
