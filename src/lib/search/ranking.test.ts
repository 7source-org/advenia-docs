import { describe, expect, it } from "vitest";
import { rankResults } from "./ranking";

const page = (content: string, url: string) => ({ type: "page", content, url });
const text = (content: string, url: string) => ({ type: "text", content, url });
const isReference = (url: string) => url.startsWith("/pt/docs/referencia");

describe("rankResults", () => {
    it("puts the guide for an everyday task before guides that only mention the word", () => {
        const results = [
            page("Consultar sua escala", "/schedule"),
            text("Vai viajar? Avise os líderes", "/schedule#next-steps"),
            page("Registrar férias", "/unavailability"),
            text("Avisar que vou viajar", "/unavailability"),
        ];
        const ranked = rankResults("viajar", results, new Map([["/unavailability", ["Avisar que vou viajar"]]]), isReference);
        expect(ranked.map(({ url }) => url)).toEqual(["/unavailability", "/unavailability", "/schedule", "/schedule#next-steps"]);
    });

    it("prefers words in the title, with or without accents", () => {
        const results = [page("Outro guia", "/a"), page("Instalação", "/b")];
        expect(rankResults("instalacâo", results, new Map(), isReference)[0]?.url).toBe("/b");
    });

    it("leaves API pages after guides with the same words and keeps the engine order for ties", () => {
        const results = [page("Escalas", "/pt/docs/referencia/escalas"), page("Guia um", "/one"), page("Guia dois", "/two")];
        expect(rankResults("sábado", results, new Map(), isReference).map(({ url }) => url)).toEqual([
            "/one",
            "/two",
            "/pt/docs/referencia/escalas",
        ]);
    });
});
