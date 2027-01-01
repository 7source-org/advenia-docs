export interface ExtractedHtmlMetadata {
    htmlLang: string | null;
    title: string | null;
    description: string | null;
    canonical: string | null;
    hreflang: Record<string, string>;
    ogTitle: string | null;
    ogDescription: string | null;
    ogImage: string | null;
    robots: string | null;
}

const PLACEHOLDER_HOSTS = new Set(["example.com", "example.org", "example.net", "localhost"]);

function decodeHtmlEntities(value: string): string {
    return value
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
}

function readTagAttributes(tag: string): Record<string, string> {
    const attrs: Record<string, string> = {};
    const regex = /([a-zA-Z0-9:-]+)\s*=\s*"([^"]*)"/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(tag)) !== null) {
        const key = match[1]?.toLowerCase();
        const value = match[2];
        if (key && value !== undefined) {
            attrs[key] = decodeHtmlEntities(value);
        }
    }
    return attrs;
}

export function extractHtmlMetadata(html: string): ExtractedHtmlMetadata {
    const htmlMatch = /<html\b[^>]*>/i.exec(html);
    const htmlLang = htmlMatch ? (readTagAttributes(htmlMatch[0]).lang ?? null) : null;

    const titleMatch = /<title[^>]*>([^<]*)<\/title>/i.exec(html);
    const title = titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1].trim()) : null;

    let description: string | null = null;
    let ogTitle: string | null = null;
    let ogDescription: string | null = null;
    let ogImage: string | null = null;
    let robots: string | null = null;

    const metaRegex = /<meta\b[^>]*>/gi;
    let metaMatch: RegExpExecArray | null;
    while ((metaMatch = metaRegex.exec(html)) !== null) {
        const attrs = readTagAttributes(metaMatch[0]);
        if (attrs.name === "description" && attrs.content) description = attrs.content;
        if (attrs.name === "robots" && attrs.content) robots = attrs.content;
        if (attrs.property === "og:title" && attrs.content) ogTitle = attrs.content;
        if (attrs.property === "og:description" && attrs.content) ogDescription = attrs.content;
        if (attrs.property === "og:image" && attrs.content) ogImage = attrs.content;
    }

    let canonical: string | null = null;
    const hreflang: Record<string, string> = {};
    const linkRegex = /<link\b[^>]*>/gi;
    let linkMatch: RegExpExecArray | null;
    while ((linkMatch = linkRegex.exec(html)) !== null) {
        const attrs = readTagAttributes(linkMatch[0]);
        if (attrs.rel === "canonical" && attrs.href) {
            canonical = attrs.href;
        }
        if (attrs.rel === "alternate" && attrs.hreflang && attrs.href) {
            hreflang[attrs.hreflang] = attrs.href;
        }
    }

    return {
        htmlLang,
        title,
        description,
        canonical,
        hreflang,
        ogTitle,
        ogDescription,
        ogImage,
        robots,
    };
}

export function extractElementIds(html: string): Set<string> {
    const ids = new Set<string>();
    const regex = /\bid="([^"]+)"/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null) {
        if (match[1]) {
            ids.add(decodeHtmlEntities(match[1]));
        }
    }
    return ids;
}

export function extractLinks(html: string): string[] {
    const links: string[] = [];
    const regex = /<a\b[^>]*>/gi;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null) {
        const attrs = readTagAttributes(match[0]);
        if (attrs.href) {
            links.push(attrs.href);
        }
    }
    return links;
}

export function parseSitemapUrls(xml: string): string[] {
    const urls: string[] = [];
    const regex = /<loc>([^<]+)<\/loc>/gi;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(xml)) !== null) {
        if (match[1]) {
            urls.push(decodeHtmlEntities(match[1].trim()));
        }
    }
    return urls;
}

export function validatePublicHref(href: string, blockedPublicUrls: readonly string[]): { ok: true } | { ok: false; reason: string } {
    let parsed: URL;
    try {
        parsed = new URL(href);
    } catch {
        return { ok: false, reason: `Invalid public URL: ${href}` };
    }

    if (parsed.protocol !== "https:") {
        return { ok: false, reason: `Public link must use HTTPS: ${href}` };
    }

    if (PLACEHOLDER_HOSTS.has(parsed.hostname.toLowerCase())) {
        return { ok: false, reason: `Public link uses a placeholder host: ${href}` };
    }

    const normalized = href.replace(/\/+$/, "");
    for (const blocked of blockedPublicUrls) {
        const cleanBlocked = blocked.replace(/\/+$/, "");
        if (normalized === cleanBlocked || normalized.startsWith(`${cleanBlocked}/`)) {
            return { ok: false, reason: `Public link points to an unverified release destination: ${href}` };
        }
    }

    return { ok: true };
}
