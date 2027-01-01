import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
    ACOLHIDA_ASSETS_MANIFEST,
    REQUIRED_ACOLHIDA_ASSET_ROLES,
    validateAcolhidaAssetManifest,
    type AcolhidaAssetManifest,
} from "./assets";

describe("Acolhida asset provenance manifest", () => {
    it("verifies that every required Acolhida brand asset, Outfit font, and OFL license exists locally with recorded provenance", () => {
        const repoRoot = process.cwd();
        const result = validateAcolhidaAssetManifest(ACOLHIDA_ASSETS_MANIFEST, repoRoot);

        expect(result.valid).toBe(true);
        expect(result.errors).toEqual([]);

        const roles = new Set(ACOLHIDA_ASSETS_MANIFEST.assets.map((asset) => asset.role));
        for (const requiredRole of REQUIRED_ACOLHIDA_ASSET_ROLES) {
            expect(roles.has(requiredRole)).toBe(true);
        }
    });

    it("rejects a manifest when a local file is missing or its source revision is empty", () => {
        const tempDir = mkdtempSync(path.join(tmpdir(), "acolhida-assets-"));
        try {
            writeFileSync(path.join(tempDir, "present.svg"), "<svg/>", "utf8");

            const brokenManifest: AcolhidaAssetManifest = {
                designSystem: "Acolhida",
                assets: [
                    {
                        role: "horizontal-logo-light",
                        localPath: "present.svg",
                        sourceRepo: "advenia-brand",
                        sourcePath: "brand-kit/svg/advenia-horizontal-royal.svg",
                        sourceRevision: "",
                    },
                    {
                        role: "horizontal-logo-dark",
                        localPath: "missing.svg",
                        sourceRepo: "advenia-brand",
                        sourcePath: "brand-kit/svg/advenia-horizontal-branco.svg",
                        sourceRevision: "acolhida-v1",
                    },
                ],
            };

            const result = validateAcolhidaAssetManifest(brokenManifest, tempDir);

            expect(result.valid).toBe(false);
            expect(result.errors.some((e) => e.includes("sourceRevision"))).toBe(true);
            expect(result.errors.some((e) => e.includes("missing.svg"))).toBe(true);
            expect(result.errors.some((e) => e.includes("font-outfit-variable"))).toBe(true);
            expect(result.errors.some((e) => e.includes("font-outfit-license"))).toBe(true);
        } finally {
            rmSync(tempDir, { recursive: true, force: true });
        }
    });
});
