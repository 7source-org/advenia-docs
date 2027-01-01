import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
    CAPTURE_LOCALES,
    FORBIDDEN_DEV_OVERLAY_SELECTORS,
    getBaselineCapturePolicies,
    getGuideCapturePolicies,
    validateCaptureManifest,
    verifyCaptureControlPolicy,
    type CaptureManifest,
    type CaptureScreenPolicy,
} from "./policy";

describe("localized desktop screenshot capture validation", () => {
    it("rejects a screen when an inaccessible control for the active persona is visible", () => {
        const policy: CaptureScreenPolicy = {
            id: "member-church-home",
            persona: "member",
            route: "/esperanca-central",
            requiredSelectors: ["main"],
            forbiddenSelectors: ['a[href="/esperanca-central/settings"]', 'a[href="/churches"]'],
        };

        const failed = verifyCaptureControlPolicy(policy, {
            presentRequiredSelectors: ["main"],
            visibleForbiddenSelectors: ['a[href="/esperanca-central/settings"]'],
            httpStatus: 200,
            consoleErrors: [],
        });

        expect(failed.verified).toBe(false);
        expect(failed.errors.some((e) => e.includes("inaccessible control"))).toBe(true);

        const passed = verifyCaptureControlPolicy(policy, {
            presentRequiredSelectors: ["main"],
            visibleForbiddenSelectors: [],
            httpStatus: 200,
            consoleErrors: [],
        });

        expect(passed.verified).toBe(true);
        expect(passed.errors).toEqual([]);
    });

    it("rejects screenshots that expose Next.js development tool overlays", () => {
        const policies = getBaselineCapturePolicies("esperanca-central");
        for (const policy of policies) {
            for (const devSelector of FORBIDDEN_DEV_OVERLAY_SELECTORS) {
                expect(policy.forbiddenSelectors).toContain(devSelector);
            }
        }

        const failed = verifyCaptureControlPolicy(policies[0]!, {
            presentRequiredSelectors: policies[0]!.requiredSelectors,
            visibleForbiddenSelectors: ["nextjs-portal"],
            httpStatus: 200,
            consoleErrors: [],
        });
        expect(failed.verified).toBe(false);
        expect(failed.errors.some((e) => e.includes("nextjs-portal"))).toBe(true);
    });

    it("provides role-scoped guide capture policies for baseline, Members, Ministry leaders, Church administrators, and Instance administrators screens", () => {
        const baseline = getBaselineCapturePolicies("esperanca-central");
        const guidePolicies = getGuideCapturePolicies("esperanca-central");

        for (const basePolicy of baseline) {
            expect(guidePolicies.some((policy) => policy.id === basePolicy.id)).toBe(true);
        }

        const expectedIds = [
            "instance-admin-ai",
            "church-admin-assistant",
            "member-assistant",
            "member-church-home",
            "member-settings",
            "member-privacy-notice",
            "member-swaps",
            "member-history",
            "ministry-leader-schedules",
            "ministry-leader-ministry",
            "ministry-leader-schedule-draft",
            "ministry-leader-reports",
            "church-admin-services",
            "church-admin-settings",
            "church-admin-people",
            "church-admin-ministries",
            "church-admin-unified-schedule",
            "church-admin-delivery-log",
            "church-admin-export",
            "instance-admin-churches",
            "instance-admin-whatsapp-settings",
            "instance-admin-users",
        ];

        for (const id of expectedIds) {
            const policy = guidePolicies.find((entry) => entry.id === id);
            expect(policy, `Missing capture policy for ${id}`).toBeDefined();
            for (const devSelector of FORBIDDEN_DEV_OVERLAY_SELECTORS) {
                expect(policy!.forbiddenSelectors).toContain(devSelector);
            }
        }

        const memberPolicies = guidePolicies.filter((policy) => policy.persona === "member");
        for (const policy of memberPolicies) {
            expect(policy.forbiddenSelectors).toContain('a[href="/esperanca-central/settings"]');
            expect(policy.forbiddenSelectors).toContain('a[href="/churches"]');
        }

        const leaderPolicies = guidePolicies.filter((policy) => policy.persona === "ministryLeader");
        for (const policy of leaderPolicies) {
            expect(policy.forbiddenSelectors).toContain('a[href="/esperanca-central/settings"]');
            expect(policy.forbiddenSelectors).toContain('a[href="/churches"]');
        }

        const churchAdminPolicies = guidePolicies.filter((policy) => policy.persona === "churchAdministrator");
        expect(churchAdminPolicies.length).toBeGreaterThanOrEqual(7);
        for (const policy of churchAdminPolicies) {
            expect(policy.forbiddenSelectors).toContain('a[href="/churches"]');
            expect(policy.forbiddenSelectors).toContain('a[href="/churches/whatsapp-settings"]');
        }

        const instanceAdminPolicies = guidePolicies.filter((policy) => policy.persona === "instanceAdministrator");
        expect(instanceAdminPolicies.length).toBeGreaterThanOrEqual(3);
        for (const policy of instanceAdminPolicies) {
            expect(policy.forbiddenSelectors).toContain('a[href="/esperanca-central/settings"]');
        }
    });

    it("accepts a complete 3-locale verified capture manifest and rejects missing locales or unverified screens", () => {
        const tempDir = mkdtempSync(path.join(tmpdir(), "capture-manifest-"));
        try {
            for (const locale of CAPTURE_LOCALES) {
                writeFileSync(path.join(tempDir, `member-home-${locale}.png`), Buffer.from("fake-png-bytes"));
            }

            const validManifest: CaptureManifest = {
                releaseRevision: "ff821e011185b06953abd192c921300d20e2355b",
                churchSlug: "esperanca-central",
                viewport: { width: 1440, height: 900 },
                capturedAt: "2026-12-16T20:00:00Z",
                captures: CAPTURE_LOCALES.map((locale) => ({
                    screenId: "member-church-home",
                    persona: "member",
                    locale,
                    route: "/esperanca-central",
                    filePath: `member-home-${locale}.png`,
                    verified: true,
                    errors: [],
                })),
            };

            expect(validateCaptureManifest(validManifest, tempDir)).toEqual({ valid: true, errors: [] });
            const missingScreen = validateCaptureManifest(validManifest, tempDir, ["member-church-home", "schedule-dark"]);
            expect(missingScreen.valid).toBe(false);
            expect(missingScreen.errors.join(" ")).toContain("schedule-dark");

            const incompleteManifest: CaptureManifest = {
                ...validManifest,
                captures: validManifest.captures
                    .slice(0, 2)
                    .map((entry, idx) => (idx === 1 ? { ...entry, verified: false, errors: ["Unexpected console error"] } : entry)),
            };

            const invalidResult = validateCaptureManifest(incompleteManifest, tempDir);
            expect(invalidResult.valid).toBe(false);
            expect(invalidResult.errors.some((e) => e.includes("es-419"))).toBe(true);
            expect(invalidResult.errors.some((e) => e.includes("unverified"))).toBe(true);
        } finally {
            rmSync(tempDir, { recursive: true, force: true });
        }
    });
});
