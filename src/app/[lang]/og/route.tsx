import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { SYMBOL_PATH, WORDMARK_PATHS } from "@/components/brand-logo";
import { CORNER_PATHS } from "@/components/site/embrace";
import { HOME_CONTENT } from "@/lib/home/content";
import { SHELL_CONTENT } from "@/lib/home/shell";
import { isRouteLocale } from "@/lib/i18n/config";
import { shorten } from "@/lib/seo/shorten";

export const runtime = "nodejs";

const SIZE = { width: 1200, height: 630 };

/** The card has no stylesheet, so these repeat the light theme: royal like the home, soft like a guide. */
const LOOKS = {
    home: { background: "#2457d6", title: "#ffffff", text: "#dce6fb", logo: "#ffffff", corner: ["#3264dc", "#3f6fe2", "#4a78e8"] },
    docs: { background: "#dce6fb", title: "#14254d", text: "#33436b", logo: "#2457d6", corner: ["#b7ccfa", "#6f95f5", "#2457d6"] },
};

const readFont = (file: string) => readFile(join(process.cwd(), "src/fonts", file));

export async function GET(request: NextRequest, { params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    if (!isRouteLocale(lang)) return new Response("Not Found", { status: 404 });

    const query = request.nextUrl.searchParams;
    const fallback = HOME_CONTENT[lang].metadata;
    const kind = query.get("kind") === "docs" ? "docs" : "home";
    const title = shorten(query.get("title") || fallback.title, 90);
    const description = shorten(query.get("description") || fallback.description, 150);
    const look = LOOKS[kind];
    const [regular, semiBold] = await Promise.all([readFont("Outfit-Regular.ttf"), readFont("Outfit-SemiBold.ttf")]);

    return new ImageResponse(
        <div
            style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                width: "100%",
                height: "100%",
                padding: "64px 72px",
                background: look.background,
                color: look.text,
                fontFamily: "Outfit",
            }}>
            <svg width="600" height="400" viewBox="0 0 600 400" style={{ position: "absolute", right: 0, bottom: 0 }}>
                {CORNER_PATHS.map((path, index) => (
                    <path key={path} d={path} fill={look.corner[index]} />
                ))}
            </svg>
            <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 32 }}>
                <svg width="291" height="65" viewBox="18 20 970 216">
                    {[SYMBOL_PATH, ...WORDMARK_PATHS].map((path) => (
                        <path key={path} d={path} fill={look.logo} />
                    ))}
                </svg>
                {kind === "docs" && SHELL_CONTENT[lang].header.documentation}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 960 }}>
                <div
                    style={{
                        color: look.title,
                        fontSize: title.length > 60 ? 62 : 76,
                        fontWeight: 600,
                        letterSpacing: "-0.03em",
                        lineHeight: 1.06,
                    }}>
                    {title}
                </div>
                <div style={{ maxWidth: 820, fontSize: 31, lineHeight: 1.4 }}>{description}</div>
            </div>
            <div style={{ fontSize: 28 }}>advenia.7source.org</div>
        </div>,
        {
            ...SIZE,
            fonts: [
                { name: "Outfit", data: regular, weight: 400 },
                { name: "Outfit", data: semiBold, weight: 600 },
            ],
        },
    );
}
