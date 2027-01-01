import { z } from "zod";
import { ROUTE_LOCALES, type RouteLocale } from "@/lib/i18n/config";
import rawGlossary from "./glossary.json";
import rawOverrides from "./approved-passages.json";

const GlossaryTermSchema = z.object({
    id: z.string().min(1),
    canonical: z.string().min(1),
    approved: z.object({
        en: z.array(z.string().min(1)).min(1),
        "pt-BR": z.array(z.string().min(1)).min(1),
        "es-419": z.array(z.string().min(1)).min(1),
    }),
    avoid: z.object({
        en: z.array(z.string().min(1)),
        "pt-BR": z.array(z.string().min(1)),
        "es-419": z.array(z.string().min(1)),
    }),
});

export const EditorialGlossarySchema = z.object({
    schemaVersion: z.literal(1),
    scope: z.literal("language-wide-glossary"),
    terms: z.array(GlossaryTermSchema).min(1),
});

export const PassageOverrideSchema = z.object({
    id: z.string().min(1),
    scope: z.literal("passage"),
    pageId: z.string().min(1),
    locale: z.enum(ROUTE_LOCALES),
    passageId: z.string().min(1),
    sourceMeaningId: z.string().min(1),
    approvedSourceExcerpt: z.string().min(1),
    approvedText: z.string().min(1),
    approvedBy: z.string().min(1),
    approvedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    issueRef: z.string().min(1),
});

export const PassageOverridesStoreSchema = z.object({
    schemaVersion: z.literal(1),
    scope: z.literal("passage-level-overrides"),
    overrides: z.array(PassageOverrideSchema),
});

export type EditorialGlossary = z.infer<typeof EditorialGlossarySchema>;
export type PassageOverride = z.infer<typeof PassageOverrideSchema>;
export type PassageOverridesStore = z.infer<typeof PassageOverridesStoreSchema>;

export interface TaggedPassage {
    passageId: string;
    meaningId: string;
    text: string;
}

export type PassageResolutionStatus = "generated" | "retained" | "needs_reassessment";

export interface ResolvedPassage extends TaggedPassage {
    resolution: PassageResolutionStatus;
    overrideId?: string;
}

export interface PassageReassessmentNotice {
    overrideId: string;
    pageId: string;
    locale: RouteLocale;
    passageId: string;
    expectedMeaningId: string;
    currentMeaningId: string;
    reason: string;
}

export interface ResolveLocalizedPassagesResult {
    passages: ResolvedPassage[];
    reassessmentRequired: PassageReassessmentNotice[];
}

export interface AuditPassageOverridesResult {
    valid: boolean;
    errors: string[];
    reassessmentRequired: PassageReassessmentNotice[];
}

export const EDITORIAL_GLOSSARY: EditorialGlossary = EditorialGlossarySchema.parse(rawGlossary);
export const PASSAGE_OVERRIDES_STORE: PassageOverridesStore = PassageOverridesStoreSchema.parse(rawOverrides);

export type PageLocaleKey = `${string}:${RouteLocale}`;

export function pageLocaleKey(pageId: string, locale: RouteLocale): PageLocaleKey {
    return `${pageId}:${locale}`;
}

const TAGGED_PASSAGE_REGEX =
    /\{\/\*\s*passage:id=([a-zA-Z0-9_-]+);meaning=([a-zA-Z0-9_.:-]+)\s*\*\/\}([\s\S]*?)\{\/\*\s*\/passage\s*\*\/\}/g;

export function extractTaggedPassages(mdxContent: string): TaggedPassage[] {
    const passages: TaggedPassage[] = [];
    const regex = new RegExp(TAGGED_PASSAGE_REGEX.source, "g");
    let match: RegExpExecArray | null;
    while ((match = regex.exec(mdxContent)) !== null) {
        const passageId = match[1]?.trim();
        const meaningId = match[2]?.trim();
        const text = match[3]?.trim() ?? "";
        if (passageId && meaningId) {
            passages.push({ passageId, meaningId, text });
        }
    }
    return passages;
}

function normalizePassageText(value: string): string {
    return value.replace(/\s+/g, " ").trim();
}

export function resolveLocalizedPassages(input: {
    pageId: string;
    locale: RouteLocale;
    canonicalPassages: readonly TaggedPassage[];
    draftLocalizedPassages: readonly TaggedPassage[];
    overrides: readonly PassageOverride[];
}): ResolveLocalizedPassagesResult {
    const canonicalById = new Map(input.canonicalPassages.map((passage) => [passage.passageId, passage]));
    const overrideByPassageId = new Map<string, PassageOverride>();
    for (const override of input.overrides) {
        if (override.pageId === input.pageId && override.locale === input.locale && override.scope === "passage") {
            overrideByPassageId.set(override.passageId, override);
        }
    }

    const resolvedPassages: ResolvedPassage[] = [];
    const reassessmentRequired: PassageReassessmentNotice[] = [];

    for (const draft of input.draftLocalizedPassages) {
        const override = overrideByPassageId.get(draft.passageId);
        if (!override) {
            resolvedPassages.push({
                ...draft,
                resolution: "generated",
            });
            continue;
        }

        const canonical = canonicalById.get(draft.passageId);
        const currentMeaningId = canonical?.meaningId ?? draft.meaningId;

        if (currentMeaningId === override.sourceMeaningId) {
            resolvedPassages.push({
                passageId: draft.passageId,
                meaningId: currentMeaningId,
                text: override.approvedText,
                resolution: "retained",
                overrideId: override.id,
            });
        } else {
            reassessmentRequired.push({
                overrideId: override.id,
                pageId: input.pageId,
                locale: input.locale,
                passageId: draft.passageId,
                expectedMeaningId: override.sourceMeaningId,
                currentMeaningId,
                reason: `Canonical English meaning changed from "${override.sourceMeaningId}" to "${currentMeaningId}". Reassess approved local wording before publishing.`,
            });
            resolvedPassages.push({
                ...draft,
                meaningId: currentMeaningId,
                resolution: "needs_reassessment",
                overrideId: override.id,
            });
        }
    }

    return {
        passages: resolvedPassages,
        reassessmentRequired,
    };
}

export function auditPassageOverrides(input: {
    canonicalPassagesByPage: ReadonlyMap<string, readonly TaggedPassage[]>;
    localizedPassagesByPageAndLocale: ReadonlyMap<PageLocaleKey, readonly TaggedPassage[]>;
    overrides: readonly PassageOverride[];
}): AuditPassageOverridesResult {
    const errors: string[] = [];
    const reassessmentRequired: PassageReassessmentNotice[] = [];

    const seenIds = new Set<string>();
    const seenKeys = new Set<string>();

    for (const override of input.overrides) {
        if (seenIds.has(override.id)) {
            errors.push(`Duplicate passage override id: "${override.id}".`);
        }
        seenIds.add(override.id);

        const scopeKey = `${override.pageId}:${override.locale}:${override.passageId}`;
        if (seenKeys.has(scopeKey)) {
            errors.push(`Duplicate passage override for "${scopeKey}".`);
        }
        seenKeys.add(scopeKey);

        const canonicalPassages = input.canonicalPassagesByPage.get(override.pageId);
        if (!canonicalPassages) {
            errors.push(`Passage override "${override.id}" references unknown canonical page "${override.pageId}".`);
            continue;
        }

        const canonicalPassage = canonicalPassages.find((p) => p.passageId === override.passageId);
        if (!canonicalPassage) {
            errors.push(
                `Passage override "${override.id}" references missing passage "${override.passageId}" on canonical page "${override.pageId}".`,
            );
            continue;
        }

        if (canonicalPassage.meaningId !== override.sourceMeaningId) {
            const notice: PassageReassessmentNotice = {
                overrideId: override.id,
                pageId: override.pageId,
                locale: override.locale,
                passageId: override.passageId,
                expectedMeaningId: override.sourceMeaningId,
                currentMeaningId: canonicalPassage.meaningId,
                reason: `Passage override "${override.id}" needs reassessment: canonical meaning changed from "${override.sourceMeaningId}" to "${canonicalPassage.meaningId}".`,
            };
            reassessmentRequired.push(notice);
            errors.push(notice.reason);
            continue;
        }

        const localizedPassages = input.localizedPassagesByPageAndLocale.get(pageLocaleKey(override.pageId, override.locale));
        const localizedPassage = localizedPassages?.find((p) => p.passageId === override.passageId);
        if (!localizedPassage) {
            errors.push(
                `Localized page "${override.pageId}" (${override.locale}) is missing tracked passage "${override.passageId}" for approved override "${override.id}".`,
            );
            continue;
        }

        if (normalizePassageText(localizedPassage.text) !== normalizePassageText(override.approvedText)) {
            errors.push(
                `Localized page "${override.pageId}" (${override.locale}) overwrote approved passage "${override.passageId}" (override "${override.id}").`,
            );
        }
    }

    return {
        valid: errors.length === 0,
        errors,
        reassessmentRequired,
    };
}
