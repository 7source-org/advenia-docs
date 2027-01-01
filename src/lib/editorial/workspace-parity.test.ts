import { describe, expect, it } from "vitest";
import { runWorkspaceEditorialChecks } from "./workspace";

describe("workspace editorial parity and ten-section navigation integrity", () => {
    it("enforces complete multilingual parity, verified release labels, all 72 fresh screenshots, and approved passage overrides on content/docs", () => {
        const result = runWorkspaceEditorialChecks(process.cwd());

        expect(result.errors).toEqual([]);
        expect(result.valid).toBe(true);
        expect(result.checkedPages).toBeGreaterThanOrEqual(201);
        expect(result.checkedScreenshots).toBeGreaterThanOrEqual(72);
    });
});
