import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import rawManifest from "./assets-manifest.json";

export const REQUIRED_ACOLHIDA_ASSET_ROLES = [
    "horizontal-logo-light",
    "horizontal-logo-dark",
    "symbol-light",
    "symbol-dark",
    "site-icon",
    "font-outfit-variable",
    "font-outfit-license",
    "tokens-css",
] as const;

export type AcolhidaAssetRole = (typeof REQUIRED_ACOLHIDA_ASSET_ROLES)[number];

export interface AcolhidaAssetRecord {
    role: AcolhidaAssetRole;
    localPath: string;
    sourceRepo: string;
    sourcePath: string;
    sourceRevision: string;
    sha256?: string;
}

export interface AcolhidaAssetManifest {
    designSystem: string;
    assets: AcolhidaAssetRecord[];
}

export interface AssetValidationResult {
    valid: boolean;
    errors: string[];
}

export const ACOLHIDA_ASSETS_MANIFEST: AcolhidaAssetManifest = rawManifest as AcolhidaAssetManifest;

export function validateAcolhidaAssetManifest(manifest: AcolhidaAssetManifest, rootDir: string): AssetValidationResult {
    const errors: string[] = [];

    if (!manifest.designSystem.trim()) {
        errors.push("Missing designSystem identifier in asset manifest.");
    }

    const presentRoles = new Set<string>();

    for (const asset of manifest.assets) {
        presentRoles.add(asset.role);

        if (!asset.sourceRepo.trim()) {
            errors.push(`Asset "${asset.role}" is missing sourceRepo.`);
        }
        if (!asset.sourcePath.trim()) {
            errors.push(`Asset "${asset.role}" is missing sourcePath.`);
        }
        if (!asset.sourceRevision.trim()) {
            errors.push(`Asset "${asset.role}" is missing sourceRevision.`);
        }

        const absolutePath = path.resolve(rootDir, asset.localPath);
        if (!existsSync(absolutePath)) {
            errors.push(`Asset "${asset.role}" file does not exist locally: ${asset.localPath}`);
            continue;
        }

        if (asset.sha256) {
            const actualHash = createHash("sha256").update(readFileSync(absolutePath)).digest("hex");
            if (actualHash !== asset.sha256) {
                errors.push(`Asset "${asset.role}" checksum mismatch for ${asset.localPath}: expected ${asset.sha256}, got ${actualHash}`);
            }
        }
    }

    for (const requiredRole of REQUIRED_ACOLHIDA_ASSET_ROLES) {
        if (!presentRoles.has(requiredRole)) {
            errors.push(`Missing required Acolhida asset role: ${requiredRole}`);
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}
