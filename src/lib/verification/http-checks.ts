import { getPermanentRedirects } from "@/lib/i18n/redirects";

export interface HttpCheckContext {
    baseUrl: string;
    headers?: Record<string, string>;
}

export interface SearchApiCheck {
    locale: "en" | "pt" | "es";
    query: string;
    expectedUrlPrefix: string;
}

export function assertCheck(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

export async function fetchNoRedirect(ctx: HttpCheckContext, pathname: string, extraHeaders?: Record<string, string>): Promise<Response> {
    return fetch(`${ctx.baseUrl}${pathname}`, {
        redirect: "manual",
        headers: {
            ...ctx.headers,
            ...extraHeaders,
        },
    });
}

/** While a deployment starts, Vercel answers every address with its own waiting page and status 200. Waits for the site itself. */
export async function waitForSite(ctx: HttpCheckContext, { timeoutMs = 90_000, intervalMs = 2000 } = {}): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
        const answer = await fetchNoRedirect(ctx, "/robots.txt").catch(() => null);
        if (answer?.ok && answer.headers.get("content-type")?.startsWith("text/plain")) return;
        assertCheck(Date.now() < deadline, `${ctx.baseUrl} did not serve the site within ${timeoutMs / 1000} seconds`);
        await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
}

export async function verifyEntryPointRedirects(ctx: HttpCheckContext): Promise<void> {
    const fallbackEn = await fetchNoRedirect(ctx, "/", { "accept-language": "de-DE,fr;q=0.8" });
    assertCheck(
        fallbackEn.status === 307 && (fallbackEn.headers.get("location") ?? "").endsWith("/en"),
        `Expected / with unsupported Accept-Language to redirect (307) to /en, got ${fallbackEn.status} -> ${fallbackEn.headers.get("location")}`,
    );

    const acceptPt = await fetchNoRedirect(ctx, "/docs", { "accept-language": "pt-BR,pt;q=0.9" });
    assertCheck(
        acceptPt.status === 307 && (acceptPt.headers.get("location") ?? "").endsWith("/pt/docs"),
        `Expected /docs with pt-BR Accept-Language to redirect (307) to /pt/docs, got ${acceptPt.status} -> ${acceptPt.headers.get("location")}`,
    );

    const cookieWins = await fetchNoRedirect(ctx, "/docs", {
        cookie: "advenia_locale=es",
        "accept-language": "pt-BR,pt;q=0.9",
    });
    assertCheck(
        cookieWins.status === 307 && (cookieWins.headers.get("location") ?? "").endsWith("/es/docs"),
        `Expected /docs with advenia_locale=es cookie to redirect (307) to /es/docs, got ${cookieWins.status} -> ${cookieWins.headers.get("location")}`,
    );

    const explicitEs = await fetchNoRedirect(ctx, "/es/docs/instalacion", { cookie: "advenia_locale=pt" });
    assertCheck(explicitEs.status === 200, `Expected 200 on explicit /es/docs/instalacion, got ${explicitEs.status}`);
    assertCheck(
        !(explicitEs.headers.get("set-cookie") ?? "").includes("advenia_locale="),
        "Explicit locale URL must not overwrite saved preference cookie",
    );
}

export async function verifyPermanentRedirects(ctx: HttpCheckContext): Promise<number> {
    const redirects = getPermanentRedirects();
    for (const entry of redirects) {
        const res = await fetchNoRedirect(ctx, entry.source);
        assertCheck(
            res.status === 308 || res.status === 301,
            `Expected permanent redirect (308/301) on ${entry.source}, got ${res.status}`,
        );
        const location = res.headers.get("location") ?? "";
        assertCheck(
            location.endsWith(entry.destination),
            `Redirect mismatch for ${entry.source}: expected ${entry.destination}, got ${location}`,
        );
    }
    return redirects.length;
}

export async function verifySearchApiQueries(ctx: HttpCheckContext, queries: readonly SearchApiCheck[]): Promise<void> {
    for (const check of queries) {
        const url = `/api/search?query=${encodeURIComponent(check.query)}&locale=${check.locale}`;
        const res = await fetchNoRedirect(ctx, url);
        assertCheck(res.status === 200, `Search API failed for ${check.locale}:${check.query} (HTTP ${res.status})`);
        const items = (await res.json()) as Array<{ url: string }>;
        assertCheck(items.length > 0, `Search API returned 0 results for ${check.locale}:${check.query}`);
        assertCheck(
            items.every((item) => item.url.startsWith(`/${check.locale}/docs`)),
            `Search API leaked another locale for ${check.locale}:${check.query}`,
        );
        assertCheck(
            items.some((item) => item.url.startsWith(check.expectedUrlPrefix)),
            `Search API did not match ${check.expectedUrlPrefix} for ${check.locale}:${check.query}`,
        );
    }
}

export async function verifyPublicUrlReachable(href: string, timeoutMs = 8_000): Promise<void> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        let res = await fetch(href, {
            method: "HEAD",
            redirect: "follow",
            signal: controller.signal,
        });
        if (res.status === 405 || res.status === 501) {
            res = await fetch(href, {
                method: "GET",
                redirect: "follow",
                signal: controller.signal,
            });
        }
        assertCheck(res.ok, `Public link ${href} is unreachable (HTTP ${res.status})`);
    } finally {
        clearTimeout(timer);
    }
}
