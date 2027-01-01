import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

const redirectsPath = fileURLToPath(new URL("./src/lib/i18n/redirects.json", import.meta.url));
const redirectRegistry = JSON.parse(readFileSync(redirectsPath, "utf8"));

const isDevelopment = process.env.NODE_ENV === "development";
const isNonProductionPreview =
    process.env.ALLOW_INDEXING === "false" || (Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production");

const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDevelopment ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(!isDevelopment ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

/** @type {import("next").NextConfig} */
const config = {
    reactStrictMode: true,
    poweredByHeader: false,
    // AGENTS.md is written by hand; `next dev` must not edit it.
    agentRules: false,
    experimental: { agentUpgrade: false },
    async redirects() {
        return redirectRegistry.redirects.map((entry) => ({
            source: entry.source,
            destination: entry.destination,
            permanent: true,
        }));
    },
    async headers() {
        const headers = isNonProductionPreview
            ? [...securityHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : securityHeaders;
        return [{ source: "/:path*", headers }];
    },
};

export default withMDX(config);
