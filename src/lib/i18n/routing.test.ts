import { describe, expect, it } from "vitest";
import {
    buildLocalePreferenceCookie,
    normalizePathname,
    resolveEntryLocale,
    resolveEntryRedirectPath,
    resolveLocaleSwitchUrl,
    type PageRouteMap,
} from "./routing";

const sampleRouteMap: PageRouteMap = {
    home: {
        en: "/en",
        pt: "/pt",
        es: "/es",
    },
    "docs-home": {
        en: "/en/docs",
        pt: "/pt/docs",
        es: "/es/docs",
    },
    installation: {
        en: "/en/docs/installation",
        pt: "/pt/docs/instalacao",
        es: "/es/docs/instalacion",
    },
    "members-view-schedule": {
        en: "/en/docs/members/view-schedule",
        pt: "/pt/docs/membros/consultar-escala",
        es: "/es/docs/miembros/consultar-escala",
    },
};

describe("multilingual entry-point resolution", () => {
    it("prefers saved language cookie over Accept-Language header", () => {
        expect(resolveEntryLocale({ cookieLocale: "es", acceptLanguage: "pt-BR,pt;q=0.9,en;q=0.8" })).toBe("es");
        expect(resolveEntryLocale({ cookieLocale: "pt", acceptLanguage: "en-US,en;q=0.9" })).toBe("pt");
    });

    it("falls back to Accept-Language quality ordering when cookie is missing or invalid", () => {
        expect(resolveEntryLocale({ cookieLocale: undefined, acceptLanguage: "fr-FR,pt-BR;q=0.8,es-MX;q=0.9" })).toBe("es");
        expect(resolveEntryLocale({ cookieLocale: "fr", acceptLanguage: "pt-PT;q=0.9,en-US;q=0.5" })).toBe("pt");
        expect(resolveEntryLocale({ cookieLocale: undefined, acceptLanguage: "es-419,es;q=0.9" })).toBe("es");
        expect(resolveEntryLocale({ cookieLocale: undefined, acceptLanguage: "en-GB,en;q=0.8" })).toBe("en");
    });

    it("defaults to English when neither cookie nor Accept-Language matches a supported locale", () => {
        expect(resolveEntryLocale({ cookieLocale: undefined, acceptLanguage: "de-DE,fr;q=0.8" })).toBe("en");
        expect(resolveEntryLocale({ cookieLocale: undefined, acceptLanguage: null })).toBe("en");
    });

    it("resolves / and /docs entry points while preserving query string and never redirecting explicit locale URLs", () => {
        expect(
            resolveEntryRedirectPath({
                pathname: "/",
                search: "?utm_source=whatsapp",
                cookieLocale: "pt",
                acceptLanguage: "en-US",
            }),
        ).toBe("/pt?utm_source=whatsapp");

        expect(
            resolveEntryRedirectPath({
                pathname: "/docs",
                search: "",
                cookieLocale: undefined,
                acceptLanguage: "es-AR,es;q=0.9",
            }),
        ).toBe("/es/docs");

        expect(
            resolveEntryRedirectPath({
                pathname: "/docs/",
                search: "",
                cookieLocale: "pt",
                acceptLanguage: "en-US",
            }),
        ).toBe("/pt/docs");

        expect(
            resolveEntryRedirectPath({
                pathname: "/es/docs/instalacion",
                search: "",
                cookieLocale: "pt",
                acceptLanguage: "en-US",
            }),
        ).toBeNull();
    });
});

describe("translated slug switching and fragment preservation", () => {
    it("switches translated Docs paths using permanent page IDs and preserves fragments and queries", () => {
        expect(
            resolveLocaleSwitchUrl({
                routeMap: sampleRouteMap,
                pathname: "/pt/docs/instalacao",
                targetLocale: "es",
                hash: "#prerequisites",
                search: "",
            }),
        ).toBe("/es/docs/instalacion#prerequisites");

        expect(
            resolveLocaleSwitchUrl({
                routeMap: sampleRouteMap,
                pathname: "/es/docs/instalacion/",
                targetLocale: "en",
                hash: "#prerequisites",
                search: "?tab=docker",
            }),
        ).toBe("/en/docs/installation?tab=docker#prerequisites");
    });

    it("switches institutional home URLs while preserving shared English fragments like #getting-started", () => {
        expect(
            resolveLocaleSwitchUrl({
                routeMap: sampleRouteMap,
                pathname: "/pt",
                targetLocale: "es",
                hash: "#getting-started",
                search: "",
            }),
        ).toBe("/es#getting-started");

        expect(
            resolveLocaleSwitchUrl({
                routeMap: sampleRouteMap,
                pathname: "/es",
                targetLocale: "en",
                hash: "#getting-started",
                search: "",
            }),
        ).toBe("/en#getting-started");
    });

    it("normalizes trailing slashes and formats a persistent preference cookie string", () => {
        expect(normalizePathname("/pt/docs/instalacao/")).toBe("/pt/docs/instalacao");
        expect(normalizePathname("/")).toBe("/");
        expect(buildLocalePreferenceCookie("es", { secure: true })).toBe(
            "advenia_locale=es; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
        );
        expect(buildLocalePreferenceCookie("pt", { secure: false })).toBe("advenia_locale=pt; Path=/; Max-Age=31536000; SameSite=Lax");
    });
});
