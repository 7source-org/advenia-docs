import { notFound } from "next/navigation";
import { isRouteLocale, type RouteLocale } from "./config";

export async function requireRouteLocale(params: Promise<{ lang: string }>): Promise<RouteLocale> {
    const { lang } = await params;
    if (!isRouteLocale(lang)) {
        notFound();
    }
    return lang;
}
