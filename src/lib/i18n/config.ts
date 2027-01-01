import { defineI18n } from "fumadocs-core/i18n";
import type { ProductLocale } from "@/lib/locales";

export const ROUTE_LOCALES = ["en", "pt", "es"] as const;
export type RouteLocale = (typeof ROUTE_LOCALES)[number];

export const DEFAULT_ROUTE_LOCALE: RouteLocale = "en";

export const LOCALE_COOKIE_NAME = "advenia_locale";
export const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

const ROUTE_TO_LANGUAGE_TAG: Record<RouteLocale, ProductLocale> = {
    en: "en",
    pt: "pt-BR",
    es: "es-419",
};

const ROUTE_TO_OG_LOCALE: Record<RouteLocale, string> = {
    en: "en_US",
    pt: "pt_BR",
    es: "es_419",
};

const ROUTE_LOCALE_DISPLAY_NAMES: Record<RouteLocale, string> = {
    en: "English",
    pt: "Português (Brasil)",
    es: "Español (Latinoamérica)",
};

export const i18n = defineI18n({
    languages: [...ROUTE_LOCALES],
    defaultLanguage: DEFAULT_ROUTE_LOCALE,
    hideLocale: "never",
    parser: "dot",
    fallbackLanguage: null,
});

export function isRouteLocale(value: string | undefined | null): value is RouteLocale {
    return value === "en" || value === "pt" || value === "es";
}

export function toLanguageTag(locale: RouteLocale): ProductLocale {
    return ROUTE_TO_LANGUAGE_TAG[locale];
}

export function toOpenGraphLocale(locale: RouteLocale): string {
    return ROUTE_TO_OG_LOCALE[locale];
}

export function getLocaleDisplayName(locale: RouteLocale): string {
    return ROUTE_LOCALE_DISPLAY_NAMES[locale];
}
