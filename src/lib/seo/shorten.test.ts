import { expect, it } from "vitest";
import { shorten } from "./shorten";

it("keeps a text that fits", () => {
    expect(shorten("Trocar uma escala", 17)).toBe("Trocar uma escala");
});

it("cuts a long text between words", () => {
    expect(shorten("Trocar uma escala, sem susto", 20)).toBe("Trocar uma escala…");
    expect(shorten("Trocar uma escala", 12)).toBe("Trocar uma…");
});

it("cuts inside a word only when there is no space", () => {
    expect(shorten("indisponibilidade", 6)).toBe("indis…");
});
