import { describe, expect, it } from "vitest";
import { uiTranslations } from "fumadocs-ui/i18n";
import { DEFAULT_ROUTE_LOCALE, i18n, isRouteLocale, ROUTE_LOCALES, toLanguageTag, toOpenGraphLocale } from "./config";
import { uiTranslationsByLocale } from "./translations";

describe("i18n configuration and UI packs", () => {
    it("maps /en, /pt, and /es to en, pt-BR, and es-419 with fallbackLanguage disabled", () => {
        expect(ROUTE_LOCALES).toEqual(["en", "pt", "es"]);
        expect(DEFAULT_ROUTE_LOCALE).toBe("en");
        expect(i18n.languages).toEqual(["en", "pt", "es"]);
        expect(i18n.defaultLanguage).toBe("en");
        expect(i18n.hideLocale).toBe("never");
        expect(i18n.fallbackLanguage).toBeNull();

        expect(toLanguageTag("en")).toBe("en");
        expect(toLanguageTag("pt")).toBe("pt-BR");
        expect(toLanguageTag("es")).toBe("es-419");

        expect(toOpenGraphLocale("en")).toBe("en_US");
        expect(toOpenGraphLocale("pt")).toBe("pt_BR");
        expect(toOpenGraphLocale("es")).toBe("es_419");

        expect(isRouteLocale("pt")).toBe(true);
        expect(isRouteLocale("pt-BR")).toBe(false);
    });

    it("provides complete, reviewed UI translation packs for every Fumadocs UI key in all three locales", () => {
        const uiTranslationKeys = uiTranslations().keys;
        for (const locale of ROUTE_LOCALES) {
            const pack = uiTranslationsByLocale[locale];
            expect(pack).toBeDefined();
            for (const key of uiTranslationKeys) {
                expect(pack[key], `Missing UI translation key "${key}" for locale "${locale}"`).toBeTruthy();
            }
        }

        expect(uiTranslationsByLocale.en.displayName).toBe("English");
        expect(uiTranslationsByLocale.pt.displayName).toBe("Português (Brasil)");
        expect(uiTranslationsByLocale.es.displayName).toBe("Español (Latinoamérica)");
    });
});
