import { describe, expect, it } from "vitest";
import { findAvoidedGlossaryTerms } from "@/lib/editorial/parity";
import { EDITORIAL_GLOSSARY } from "@/lib/editorial/passage-overrides";
import { HOME_CONTENT } from "./content";
import { SHELL_CONTENT } from "./shell";

/** Keeps the keys and the list lengths, and replaces each text by its marks, such as {count}. */
function shapeOf(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(shapeOf);
    if (typeof value === "string") return value.match(/\{\w+\}/g) ?? "text";
    if (value === null || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shapeOf(item)]));
}

const locales = ["en", "es"] as const;

describe("home content", () => {
    it.each(locales)("has the same scenes, lists and marks in %s as in the approved Portuguese text", (locale) => {
        expect(shapeOf(HOME_CONTENT[locale])).toEqual(shapeOf(HOME_CONTENT.pt));
        expect(shapeOf(SHELL_CONTENT[locale])).toEqual(shapeOf(SHELL_CONTENT.pt));
    });

    it.each(["en", "pt", "es"] as const)("uses the approved terms in %s", (locale) => {
        const copy = JSON.stringify([HOME_CONTENT[locale], SHELL_CONTENT[locale]]);
        expect(findAvoidedGlossaryTerms(copy, locale, EDITORIAL_GLOSSARY)).toEqual([]);
    });

    it("names the Brazilian privacy law only in Portuguese", () => {
        expect(JSON.stringify(HOME_CONTENT.pt)).toContain("LGPD");
        expect(JSON.stringify([HOME_CONTENT.en, HOME_CONTENT.es])).not.toContain("LGPD");
    });
});
