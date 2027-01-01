import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE_NAME } from "@/lib/i18n/config";
import { resolvePermanentRedirect } from "@/lib/i18n/redirects";
import { resolveEntryRedirectPath } from "@/lib/i18n/routing";
import { isIndexableEnvironment } from "@/lib/seo/metadata";

export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;

    const permanentRedirect = resolvePermanentRedirect(pathname);
    if (permanentRedirect) {
        const destination = new URL(`${permanentRedirect.destination}${search}`, request.url);
        return NextResponse.redirect(destination, 308);
    }

    const entryRedirect = resolveEntryRedirectPath({
        pathname,
        search,
        cookieLocale: request.cookies.get(LOCALE_COOKIE_NAME)?.value,
        acceptLanguage: request.headers.get("accept-language"),
    });

    if (entryRedirect) {
        const response = NextResponse.redirect(new URL(entryRedirect, request.url), 307);
        response.headers.set("Vary", "Accept-Language, Cookie");
        response.headers.set("Cache-Control", "private, no-store");
        return response;
    }

    const response = NextResponse.next();
    if (!isIndexableEnvironment()) {
        response.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    return response;
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|brand|icon\\.svg|sitemap\\.xml|robots\\.txt|.*\\.(?:png|jpg|jpeg|svg|webp|ico|woff2|ttf|txt|xml)$).*)",
    ],
};
