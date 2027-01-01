import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { FICTIONAL_CHURCH_SPEC } from "@/lib/fictional-church/spec";
import { PRODUCT_LOCALES, type PersonaRole, type ProductLocale } from "@/lib/locales";

export const CAPTURE_LOCALES = PRODUCT_LOCALES;
export type CaptureLocale = ProductLocale;

export const FORBIDDEN_DEV_OVERLAY_SELECTORS = [
    "nextjs-portal",
    "[data-nextjs-toast]",
    "[data-next-badge]",
    "[data-nextjs-dev-tools-button]",
] as const;

export const DESKTOP_CAPTURE_VIEWPORT = {
    width: 1440,
    height: 900,
} as const;

export type CapturePersona = PersonaRole;

export type CapturePostNavigationAction =
    "open-sound-ministry" | "open-draft-schedule" | "select-first-swap" | "open-unified-schedule" | "open-first-conversation";

export interface CaptureScreenPolicy {
    id: string;
    persona: CapturePersona;
    route: string;
    requiredSelectors: string[];
    forbiddenSelectors: string[];
    postNavigationAction?: CapturePostNavigationAction;
}

export interface CaptureControlObservation {
    httpStatus: number;
    presentRequiredSelectors: string[];
    visibleForbiddenSelectors: string[];
    consoleErrors: string[];
}

export interface CaptureVerificationResult {
    verified: boolean;
    errors: string[];
}

export interface CaptureEntry {
    screenId: string;
    persona: CapturePersona;
    locale: CaptureLocale;
    route: string;
    filePath: string;
    sha256?: string;
    verified: boolean;
    errors: string[];
}

export interface CaptureManifest {
    releaseRevision: string;
    churchSlug: string;
    viewport: { width: number; height: number };
    capturedAt: string;
    captures: CaptureEntry[];
}

export interface CaptureManifestValidationResult {
    valid: boolean;
    errors: string[];
}

function memberForbiddenSelectors(base: string): string[] {
    return [
        ...FORBIDDEN_DEV_OVERLAY_SELECTORS,
        `a[href="${base}/settings"]`,
        `a[href="${base}/people"]`,
        `a[href="${base}/services"]`,
        `a[href="${base}/webhooks"]`,
        `a[href="${base}/audit-log"]`,
        'a[href="/churches"]',
    ];
}

function ministryLeaderForbiddenSelectors(base: string): string[] {
    return [
        ...FORBIDDEN_DEV_OVERLAY_SELECTORS,
        `a[href="${base}/settings"]`,
        `a[href="${base}/webhooks"]`,
        `a[href="${base}/audit-log"]`,
        'a[href="/churches"]',
    ];
}

function churchAdminForbiddenSelectors(): string[] {
    return [...FORBIDDEN_DEV_OVERLAY_SELECTORS, 'a[href="/churches"]', 'a[href="/churches/whatsapp-settings"]'];
}

function instanceAdminForbiddenSelectors(base: string): string[] {
    return [...FORBIDDEN_DEV_OVERLAY_SELECTORS, `a[href="${base}/settings"]`];
}

export function getBaselineCapturePolicies(churchSlug: string): CaptureScreenPolicy[] {
    const base = `/${churchSlug}`;
    return [
        {
            id: "member-church-home",
            persona: "member",
            route: base,
            requiredSelectors: ["main", "h1", `a[href="${base}/schedules"]`, `a[href="${base}/swaps"]`, `a[href="${base}/ministries"]`],
            forbiddenSelectors: memberForbiddenSelectors(base),
        },
        {
            id: "ministry-leader-schedules",
            persona: "ministryLeader",
            route: `${base}/schedules`,
            requiredSelectors: ["main", "h1", `a[href="${base}/people"]`, `a[href="${base}/services"]`, `a[href="${base}/reports"]`],
            forbiddenSelectors: ministryLeaderForbiddenSelectors(base),
        },
        {
            id: "church-admin-services",
            persona: "churchAdministrator",
            route: `${base}/services`,
            requiredSelectors: ["main", "h1", `a[href="${base}/settings"]`, `a[href="${base}/webhooks"]`, `a[href="${base}/audit-log"]`],
            forbiddenSelectors: churchAdminForbiddenSelectors(),
        },
        {
            id: "instance-admin-churches",
            persona: "instanceAdministrator",
            route: "/churches",
            requiredSelectors: ["main", "h1", 'a[href="/churches"]', 'a[href="/churches/whatsapp-settings"]', 'a[href="/users"]'],
            forbiddenSelectors: instanceAdminForbiddenSelectors(base),
        },
    ];
}

export function getGuideCapturePolicies(churchSlug: string): CaptureScreenPolicy[] {
    const base = `/${churchSlug}`;
    const memberForbidden = memberForbiddenSelectors(base);
    const leaderForbidden = ministryLeaderForbiddenSelectors(base);
    const churchAdminForbidden = churchAdminForbiddenSelectors();
    const instanceAdminForbidden = instanceAdminForbiddenSelectors(base);

    return [
        ...getBaselineCapturePolicies(churchSlug),
        {
            id: "member-assistant",
            persona: "member",
            route: "/settings/assistant",
            requiredSelectors: ["main", "h1", `button:has-text(${JSON.stringify(FICTIONAL_CHURCH_SPEC.church.assistantName)})`],
            forbiddenSelectors: memberForbidden,
        },
        {
            id: "member-chat",
            persona: "member",
            route: `${base}/chat`,
            requiredSelectors: ["main", "h1", "main textarea", "main article"],
            forbiddenSelectors: memberForbidden,
            postNavigationAction: "open-first-conversation",
        },
        {
            id: "church-admin-knowledge",
            persona: "churchAdministrator",
            route: `${base}/knowledge`,
            requiredSelectors: ["main", "h1", "main table"],
            forbiddenSelectors: churchAdminForbidden,
        },
        {
            id: "church-admin-assistant",
            persona: "churchAdministrator",
            route: `${base}/assistant`,
            requiredSelectors: ["main", "h1", "input#name", '[aria-labelledby="enabled-label"][aria-checked="true"]'],
            forbiddenSelectors: churchAdminForbidden,
        },
        {
            id: "instance-admin-ai",
            persona: "instanceAdministrator",
            route: "/churches/ai",
            requiredSelectors: ["main", "h1", 'input[value="central"]'],
            forbiddenSelectors: instanceAdminForbidden,
        },
        {
            id: "member-settings",
            persona: "member",
            route: "/settings",
            requiredSelectors: ["main", "h1", 'button[type="submit"]'],
            forbiddenSelectors: memberForbidden,
        },
        {
            id: "member-privacy-notice",
            persona: "member",
            route: `${base}/privacy-notice`,
            requiredSelectors: ["main", "h1", `a[href="${base}/privacy-notice"]`],
            forbiddenSelectors: memberForbidden,
        },
        {
            id: "member-swaps",
            persona: "member",
            route: `${base}/swaps`,
            requiredSelectors: ["main", "h1", `a[href="${base}/swaps"]`],
            forbiddenSelectors: memberForbidden,
            postNavigationAction: "select-first-swap",
        },
        {
            id: "member-history",
            persona: "member",
            route: "/history",
            requiredSelectors: ["main", "h1"],
            forbiddenSelectors: memberForbidden,
        },
        {
            id: "ministry-leader-ministry",
            persona: "ministryLeader",
            route: `${base}/ministries`,
            requiredSelectors: ["main", "h1", `a[href="${base}/ministries"]`],
            forbiddenSelectors: leaderForbidden,
            postNavigationAction: "open-sound-ministry",
        },
        {
            id: "ministry-leader-schedule-draft",
            persona: "ministryLeader",
            route: `${base}/schedules`,
            requiredSelectors: ["main", "h1", `a[href="${base}/schedules"]`],
            forbiddenSelectors: leaderForbidden,
            postNavigationAction: "open-draft-schedule",
        },
        {
            id: "ministry-leader-reports",
            persona: "ministryLeader",
            route: `${base}/reports/participation`,
            requiredSelectors: ["main", "h1", `a[href="${base}/reports"]`],
            forbiddenSelectors: leaderForbidden,
        },
        {
            id: "church-admin-settings",
            persona: "churchAdministrator",
            route: `${base}/settings`,
            requiredSelectors: ["main", "h1", `a[href="${base}/settings"]`, 'button[type="submit"]'],
            forbiddenSelectors: churchAdminForbidden,
        },
        {
            id: "church-admin-people",
            persona: "churchAdministrator",
            route: `${base}/people`,
            requiredSelectors: ["main", "h1", `a[href="${base}/people"]`, "table"],
            forbiddenSelectors: churchAdminForbidden,
        },
        {
            id: "church-admin-ministries",
            persona: "churchAdministrator",
            route: `${base}/ministries`,
            requiredSelectors: ["main", "h1", `a[href="${base}/ministries"]`],
            forbiddenSelectors: churchAdminForbidden,
        },
        {
            id: "church-admin-unified-schedule",
            persona: "churchAdministrator",
            route: `${base}/schedules`,
            requiredSelectors: ["main", "h1", `a[href="${base}/schedules"]`],
            forbiddenSelectors: churchAdminForbidden,
            postNavigationAction: "open-unified-schedule",
        },
        {
            id: "church-admin-delivery-log",
            persona: "churchAdministrator",
            route: `${base}/delivery-log`,
            requiredSelectors: ["main", "h1", `a[href="${base}/delivery-log"]`],
            forbiddenSelectors: churchAdminForbidden,
        },
        {
            id: "church-admin-export",
            persona: "churchAdministrator",
            route: `${base}/settings?tab=export`,
            requiredSelectors: ["main", "h1", `a[href="${base}/settings"]`],
            forbiddenSelectors: churchAdminForbidden,
        },
        {
            id: "instance-admin-whatsapp-settings",
            persona: "instanceAdministrator",
            route: "/churches/whatsapp-settings",
            requiredSelectors: ["main", "h1", 'a[href="/churches"]', 'a[href="/churches/whatsapp-settings"]', '[role="tablist"]'],
            forbiddenSelectors: instanceAdminForbidden,
        },
        {
            id: "instance-admin-users",
            persona: "instanceAdministrator",
            route: "/users",
            requiredSelectors: ["main", "h1", 'a[href="/churches"]', 'a[href="/users"]', "table"],
            forbiddenSelectors: instanceAdminForbidden,
        },
    ];
}

export function verifyCaptureControlPolicy(policy: CaptureScreenPolicy, observation: CaptureControlObservation): CaptureVerificationResult {
    const errors: string[] = [];

    if (observation.httpStatus < 200 || observation.httpStatus >= 300) {
        errors.push(`Screen "${policy.id}" returned HTTP ${observation.httpStatus}.`);
    }

    const presentSet = new Set(observation.presentRequiredSelectors);
    for (const required of policy.requiredSelectors) {
        if (!presentSet.has(required)) {
            errors.push(`Screen "${policy.id}" is missing required visible control or landmark: ${required}`);
        }
    }

    for (const forbidden of observation.visibleForbiddenSelectors) {
        errors.push(`Screen "${policy.id}" (${policy.persona}) exposed an inaccessible control in the screenshot: ${forbidden}`);
    }

    for (const consoleError of observation.consoleErrors) {
        errors.push(`Screen "${policy.id}" emitted a console/page error: ${consoleError}`);
    }

    return {
        verified: errors.length === 0,
        errors,
    };
}

export function validateCaptureManifest(
    manifest: CaptureManifest,
    outputDir: string,
    requiredScreens: readonly string[] = [],
): CaptureManifestValidationResult {
    const errors: string[] = [];

    if (!manifest.releaseRevision.trim()) {
        errors.push("Capture manifest is missing releaseRevision.");
    }
    if (!manifest.churchSlug.trim()) {
        errors.push("Capture manifest is missing churchSlug.");
    }
    if (manifest.captures.length === 0) {
        errors.push("Capture manifest contains no screenshots.");
        return { valid: false, errors };
    }

    const localesByScreen = new Map<string, Set<CaptureLocale>>();
    for (const screen of requiredScreens) localesByScreen.set(screen, new Set());

    for (const entry of manifest.captures) {
        const set = localesByScreen.get(entry.screenId) ?? new Set<CaptureLocale>();
        set.add(entry.locale);
        localesByScreen.set(entry.screenId, set);

        if (!entry.verified) {
            errors.push(`Capture "${entry.screenId}" (${entry.locale}) is unverified: ${entry.errors.join("; ")}`);
        }

        const absolutePath = path.resolve(outputDir, entry.filePath);
        if (!existsSync(absolutePath)) {
            errors.push(`Capture "${entry.screenId}" (${entry.locale}) file is missing: ${entry.filePath}`);
        } else if (statSync(absolutePath).size === 0) {
            errors.push(`Capture "${entry.screenId}" (${entry.locale}) file is empty: ${entry.filePath}`);
        }
    }

    for (const [screenId, locales] of localesByScreen) {
        for (const requiredLocale of CAPTURE_LOCALES) {
            if (!locales.has(requiredLocale)) {
                errors.push(`Screen "${screenId}" is missing required locale capture: ${requiredLocale}`);
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}
