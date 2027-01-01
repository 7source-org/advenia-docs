import { describe, expect, it } from "vitest";
import { RELEASE_MANIFEST, getLaunchBlockers, resolvePublicDestination, validateReleaseManifest, type ReleaseManifest } from "./manifest";

describe("pinned Advenia release manifest and public destinations", () => {
    it("validates the checked-in release manifest and records pinned revision, assistant flag, and no launch blockers", () => {
        const validation = validateReleaseManifest(RELEASE_MANIFEST);
        expect(validation.valid).toBe(true);
        expect(validation.errors).toEqual([]);

        expect(RELEASE_MANIFEST.product.sourceRevision).toMatch(/^[0-9a-f]{40}$/);
        expect(RELEASE_MANIFEST.product.releaseLabel).toBeTruthy();
        expect(RELEASE_MANIFEST.product.assistantShipped).toBe(true);

        const blockers = getLaunchBlockers(RELEASE_MANIFEST);
        expect(blockers).toEqual([]);
    });

    it("resolves verified, launch_blocker, and hidden optional destinations according to link policy", () => {
        const sampleManifest: ReleaseManifest = {
            schemaVersion: 1,
            verifiedAt: "2026-12-16",
            product: {
                name: "Advenia",
                releaseLabel: "1.0.0",
                releaseChannel: "stable",
                sourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
                packageVersion: "1.0.0",
                supportedLocales: ["en", "pt-BR", "es-419"],
                assistantShipped: false,
            },
            destinations: [
                {
                    id: "source-repository",
                    label: "Source repository",
                    importance: "essential",
                    status: "verified",
                    url: "https://github.com/7source-org/advenia",
                    checkedAt: "2026-12-16",
                    evidence: "HTTP 200 verified",
                },
                {
                    id: "license",
                    label: "Apache 2.0 License",
                    importance: "essential",
                    status: "verified",
                    url: "https://github.com/7source-org/advenia/blob/main/LICENSE",
                    checkedAt: "2026-12-16",
                    evidence: "HTTP 200 verified",
                },
                {
                    id: "installation-artifacts",
                    label: "Container images and release tarball",
                    importance: "essential",
                    status: "launch_blocker",
                    url: null,
                    checkedAt: "2026-12-16",
                    evidence: "No public container image published yet",
                },
                {
                    id: "support-channels",
                    label: "GitHub Issues",
                    importance: "essential",
                    status: "verified",
                    url: "https://github.com/7source-org/advenia/issues",
                    checkedAt: "2026-12-16",
                    evidence: "HTTP 200 verified",
                },
                {
                    id: "live-demo",
                    label: "Public live demo",
                    importance: "optional",
                    status: "hidden",
                    url: null,
                    checkedAt: "2026-12-16",
                    evidence: "Out of launch scope; interactive walkthrough replaces live demo",
                },
            ],
        };

        expect(validateReleaseManifest(sampleManifest).valid).toBe(true);
        expect(getLaunchBlockers(sampleManifest).map((b) => b.id)).toEqual(["installation-artifacts"]);

        expect(resolvePublicDestination(sampleManifest, "source-repository")).toEqual({
            visible: true,
            blocked: false,
            href: "https://github.com/7source-org/advenia",
        });

        expect(resolvePublicDestination(sampleManifest, "installation-artifacts")).toEqual({
            visible: false,
            blocked: true,
            reason: "No public container image published yet",
        });

        expect(resolvePublicDestination(sampleManifest, "live-demo")).toEqual({
            visible: false,
            blocked: false,
            reason: "Out of launch scope; interactive walkthrough replaces live demo",
        });
    });

    it("rejects an essential destination marked hidden instead of launch_blocker or verified without a URL", () => {
        const invalidManifest: ReleaseManifest = {
            schemaVersion: 1,
            verifiedAt: "2026-12-16",
            product: {
                name: "Advenia",
                releaseLabel: "0.1.0-pre",
                releaseChannel: "prerelease",
                sourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
                packageVersion: "0.1.0",
                supportedLocales: ["en", "pt-BR", "es-419"],
                assistantShipped: false,
            },
            destinations: [
                {
                    id: "source-repository",
                    label: "Source repository",
                    importance: "essential",
                    status: "hidden",
                    url: null,
                    checkedAt: "2026-12-16",
                    evidence: "Trying to hide an essential blocker",
                },
                {
                    id: "license",
                    label: "License",
                    importance: "essential",
                    status: "verified",
                    url: null,
                    checkedAt: "2026-12-16",
                    evidence: "Missing URL despite verified status",
                },
            ],
        };

        const result = validateReleaseManifest(invalidManifest);
        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes("source-repository") && e.includes("hidden"))).toBe(true);
        expect(result.errors.some((e) => e.includes("license") && e.includes("URL"))).toBe(true);
        expect(result.errors.some((e) => e.includes("installation-artifacts"))).toBe(true);
        expect(result.errors.some((e) => e.includes("support-channels"))).toBe(true);
    });
});
