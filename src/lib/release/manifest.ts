import { z } from "zod";
import { PRODUCT_LOCALES } from "@/lib/locales";
import rawReleaseManifest from "./release-manifest.json";

export const REQUIRED_ESSENTIAL_DESTINATIONS = ["source-repository", "license", "installation-artifacts", "support-channels"] as const;

const DestinationSchema = z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    importance: z.enum(["essential", "optional"]),
    status: z.enum(["verified", "launch_blocker", "hidden"]),
    url: z.string().url().nullable(),
    plannedUrl: z.string().url().optional(),
    checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    evidence: z.string().min(1),
});

export const ReleaseManifestSchema = z.object({
    schemaVersion: z.literal(1),
    verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    product: z.object({
        name: z.literal("Advenia"),
        releaseLabel: z.string().min(1),
        releaseChannel: z.enum(["stable", "prerelease"]),
        sourceRevision: z.string().regex(/^[0-9a-f]{40}$/),
        packageVersion: z.string().min(1),
        supportedLocales: z.array(z.enum(PRODUCT_LOCALES)).min(PRODUCT_LOCALES.length),
        assistantShipped: z.boolean(),
    }),
    destinations: z.array(DestinationSchema),
});

export type PublicDestination = z.infer<typeof DestinationSchema>;
export type ReleaseManifest = z.infer<typeof ReleaseManifestSchema>;

export interface LaunchBlocker {
    id: string;
    label: string;
    evidence: string;
}

export type ResolvedDestination = { visible: true; blocked: false; href: string } | { visible: false; blocked: boolean; reason: string };

export interface ReleaseManifestValidationResult {
    valid: boolean;
    errors: string[];
}

export const RELEASE_MANIFEST: ReleaseManifest = ReleaseManifestSchema.parse(rawReleaseManifest);

export function validateReleaseManifest(manifest: ReleaseManifest): ReleaseManifestValidationResult {
    const errors: string[] = [];

    const parsed = ReleaseManifestSchema.safeParse(manifest);
    if (!parsed.success) {
        for (const issue of parsed.error.issues) {
            errors.push(`${issue.path.join(".") || "manifest"}: ${issue.message}`);
        }
        return { valid: false, errors };
    }

    const seenIds = new Set<string>();
    for (const dest of manifest.destinations) {
        if (seenIds.has(dest.id)) {
            errors.push(`Duplicate destination id: ${dest.id}`);
        }
        seenIds.add(dest.id);

        if (dest.importance === "essential" && dest.status === "hidden") {
            errors.push(`Essential destination "${dest.id}" cannot be hidden; mark it verified or launch_blocker.`);
        }

        if (dest.status === "verified" && !dest.url) {
            errors.push(`Verified destination "${dest.id}" must include a valid URL.`);
        }

        if (dest.status !== "verified" && dest.url !== null) {
            errors.push(`Unverified destination "${dest.id}" must keep url as null (use plannedUrl for intended targets).`);
        }
    }

    for (const requiredId of REQUIRED_ESSENTIAL_DESTINATIONS) {
        const found = manifest.destinations.find((d) => d.id === requiredId);
        if (!found) {
            errors.push(`Missing required essential destination: ${requiredId}`);
        } else if (found.importance !== "essential") {
            errors.push(`Destination "${requiredId}" must have importance "essential".`);
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

export function getLaunchBlockers(manifest: ReleaseManifest): LaunchBlocker[] {
    const blockers: LaunchBlocker[] = [];

    if (manifest.product.releaseChannel !== "stable") {
        blockers.push({
            id: "stable-public-release",
            label: "Pinned stable public Advenia release",
            evidence: `Current pinned baseline "${manifest.product.releaseLabel}" is a ${manifest.product.releaseChannel} checkout without a stable public release tag.`,
        });
    }

    for (const dest of manifest.destinations) {
        if (dest.status === "launch_blocker") {
            blockers.push({
                id: dest.id,
                label: dest.label,
                evidence: dest.evidence,
            });
        }
    }

    return blockers;
}

export function resolvePublicDestination(manifest: ReleaseManifest, id: string): ResolvedDestination {
    const dest = manifest.destinations.find((item) => item.id === id);
    if (!dest) {
        return {
            visible: false,
            blocked: false,
            reason: `Destination "${id}" is not registered in the release manifest.`,
        };
    }

    if (dest.status === "verified" && dest.url) {
        return {
            visible: true,
            blocked: false,
            href: dest.url,
        };
    }

    return {
        visible: false,
        blocked: dest.status === "launch_blocker",
        reason: dest.evidence,
    };
}
