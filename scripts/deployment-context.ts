import type { Browser, BrowserContextOptions } from "playwright";

export function deploymentHeaders(baseUrl: string): Record<string, string> | undefined {
    const secret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
    if (!secret || !baseUrl.startsWith("https://")) return undefined;
    const parsed = new URL(baseUrl);
    // Only send the Vercel protection bypass secret to *.vercel.app preview deployments.
    if (!parsed.hostname.endsWith(".vercel.app")) return undefined;
    return { "x-vercel-protection-bypass": secret };
}

export async function deploymentContext(browser: Browser, baseUrl: string, options: BrowserContextOptions) {
    const context = await browser.newContext({ ...options, baseURL: baseUrl });
    const headers = deploymentHeaders(baseUrl);
    if (headers) {
        const expectedOrigin = new URL(baseUrl).origin;
        // Browsers follow redirects without calling the route below, so those requests need the bypass cookie.
        await context.request.get(`${expectedOrigin}/robots.txt`, {
            headers: { ...headers, "x-vercel-set-bypass-cookie": "true" },
            maxRedirects: 0,
        });
        // Preserve original request headers (Accept-Language, RSC, cookies, etc.) while keeping the bypass header on same-origin requests.
        await context.route(
            (url) => url.origin === expectedOrigin,
            async (route) => {
                const mergedHeaders = { ...route.request().headers(), ...headers };
                try {
                    const response = await route.fetch({ headers: mergedHeaders, maxRedirects: 0 });
                    await route.fulfill({ response });
                } catch (error) {
                    // A context closed with requests in flight no longer needs their responses.
                    if (!/disposed|has been closed/.test(String(error))) throw error;
                }
            },
        );
    }
    return context;
}
