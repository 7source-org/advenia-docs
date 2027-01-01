import { createHash } from "node:crypto";
import type { CaptureManifest } from "@/lib/capture/policy";
import { DEFAULT_ROUTE_LOCALE, ROUTE_LOCALES, toLanguageTag, type RouteLocale } from "@/lib/i18n/config";
import {
    auditPassageOverrides,
    extractTaggedPassages,
    pageLocaleKey,
    type EditorialGlossary,
    type PageLocaleKey,
    type PassageOverride,
    type TaggedPassage,
} from "./passage-overrides";

export interface EditorialPageDocument {
    filePath: string;
    slug?: string;
    pageId: string;
    locale: RouteLocale;
    title: string;
    description: string;
    release?: string;
    sourceHash?: string;
    draft?: boolean;
    body: string;
}

export interface ScreenshotReference {
    screenId: string;
    locale?: string;
}

export interface EditorialParityInput {
    pages: readonly EditorialPageDocument[];
    expectedRelease: string;
    expectedReleaseRevision: string;
    captureManifest: CaptureManifest;
    artifactImageDigests: ReadonlyMap<string, string>;
    publicImageDigests: ReadonlyMap<string, string>;
    passageOverrides: readonly PassageOverride[];
    glossary: EditorialGlossary;
}

export interface EditorialParityResult {
    valid: boolean;
    errors: string[];
    checkedPages: number;
    checkedScreenshots: number;
}

export function computeCanonicalSourceHash(doc: Pick<EditorialPageDocument, "title" | "description" | "release" | "body">): string {
    const normalizedBody = doc.body.replace(/\r\n/g, "\n").trim();
    const payload = JSON.stringify({
        title: doc.title.trim(),
        description: doc.description.trim(),
        release: (doc.release ?? "").trim(),
        body: normalizedBody,
    });
    return createHash("sha256").update(payload).digest("hex").slice(0, 12);
}

export function extractHeadingIds(mdxBody: string): string[] {
    const ids: string[] = [];
    const regex = /^#{2,6}\s+.*?\[#([a-zA-Z0-9_-]+)\]\s*$/gm;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(mdxBody)) !== null) {
        if (match[1]) {
            ids.push(match[1]);
        }
    }
    return ids;
}

export function extractScreenshotReferences(mdxBody: string): ScreenshotReference[] {
    const refs: ScreenshotReference[] = [];
    const tagRegex = /<AnnotatedScreenshot\b([\s\S]*?)\/>/g;
    let match: RegExpExecArray | null;
    while ((match = tagRegex.exec(mdxBody)) !== null) {
        const attrs = match[1] ?? "";
        const screenId = /\bscreenId\s*=\s*"([^"]+)"/.exec(attrs)?.[1];
        const locale = /\blocale\s*=\s*"([^"]+)"/.exec(attrs)?.[1];
        if (screenId) {
            refs.push(locale ? { screenId, locale } : { screenId });
        }
    }
    return refs;
}

/** The marked elements of every screenshot, in reading order. */
export function extractScreenshotTargets(mdxBody: string): { screenId: string; target: string }[] {
    return [...mdxBody.matchAll(/<AnnotatedScreenshot\b([\s\S]*?)\/>/g)].flatMap(([, attrs = ""]) => {
        const screenId = /\bscreenId\s*=\s*"([^"]+)"/.exec(attrs)?.[1] ?? "";
        return [...attrs.matchAll(/\btarget:\s*"([^"]+)"/g)].map(([, target = ""]) => ({ screenId, target }));
    });
}

export function extractScreenshotIds(mdxBody: string): string[] {
    return extractScreenshotReferences(mdxBody).map((ref) => ref.screenId);
}

function stripCodeBlocks(mdxBody: string): string {
    return mdxBody.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface AvoidedGlossaryMatch {
    avoided: string;
    canonical: string;
}

export function findAvoidedGlossaryTerms(text: string, locale: RouteLocale, glossary: EditorialGlossary): AvoidedGlossaryMatch[] {
    const matches: AvoidedGlossaryMatch[] = [];
    const languageTag = toLanguageTag(locale);

    for (const term of glossary.terms) {
        for (const avoided of term.avoid[languageTag]) {
            const pattern = new RegExp(`(?<![\\p{L}\\p{N}_-])${escapeRegExp(avoided)}(?![\\p{L}\\p{N}_-])`, "iu");
            if (pattern.test(text)) {
                matches.push({ avoided, canonical: term.canonical });
            }
        }
    }

    return matches;
}

/** The guides describe Advenia, not one release. `release` stays in the frontmatter for the checks only. */
export function findProductVersionMentions(text: string): string[] {
    return text.match(/\badvenia(?:`?:| v?)\d[\w.-]*|`v?\d+\.\d+\.\d+`/gi) ?? [];
}

function checkAvoidedGlossaryTerms(doc: EditorialPageDocument, glossary: EditorialGlossary): string[] {
    const prose = stripCodeBlocks(doc.body);
    return findAvoidedGlossaryTerms(prose, doc.locale, glossary).map(
        (match) =>
            `Page "${doc.pageId}" (${doc.locale}) uses avoided glossary term "${match.avoided}" (prefer approved "${match.canonical}" wording).`,
    );
}

export function validateEditorialParity(input: EditorialParityInput): EditorialParityResult {
    const errors: string[] = [];
    const publicPages = input.pages.filter((page) => !page.draft);

    const pagesById = new Map<string, Partial<Record<RouteLocale, EditorialPageDocument>>>();
    const canonicalPassagesByPage = new Map<string, TaggedPassage[]>();
    const localizedPassagesByPageAndLocale = new Map<PageLocaleKey, TaggedPassage[]>();
    const screensToCheck = new Set<string>(input.captureManifest.captures.map((entry) => entry.screenId));

    for (const page of publicPages) {
        const group = pagesById.get(page.pageId) ?? {};
        if (group[page.locale]) {
            errors.push(`Duplicate pageId "${page.pageId}" for locale "${page.locale}" (${page.filePath}).`);
        }
        group[page.locale] = page;
        pagesById.set(page.pageId, group);

        if (!page.release || page.release.trim().length === 0) {
            errors.push(`Page "${page.pageId}" (${page.locale}) is missing a verified Advenia release label.`);
        } else if (page.release !== input.expectedRelease) {
            errors.push(`Page "${page.pageId}" (${page.locale}) declares release "${page.release}", expected "${input.expectedRelease}".`);
        }

        for (const mention of findProductVersionMentions(`${page.title}\n${page.description}\n${page.body}`)) {
            errors.push(`Page "${page.pageId}" (${page.locale}) names a product version: "${mention}".`);
        }

        const tagged = extractTaggedPassages(page.body);
        if (page.locale === DEFAULT_ROUTE_LOCALE) {
            canonicalPassagesByPage.set(page.pageId, tagged);
        } else {
            localizedPassagesByPageAndLocale.set(pageLocaleKey(page.pageId, page.locale), tagged);
        }

        for (const ref of extractScreenshotReferences(page.body)) {
            screensToCheck.add(ref.screenId);
            if (ref.locale && ref.locale !== page.locale) {
                errors.push(
                    `Page "${page.pageId}" (${page.locale}) renders screenshot "${ref.screenId}" with mismatched locale="${ref.locale}".`,
                );
            }
        }

        errors.push(...checkAvoidedGlossaryTerms(page, input.glossary));
    }

    for (const [pageId, localesMap] of pagesById.entries()) {
        const canonical = localesMap[DEFAULT_ROUTE_LOCALE];
        if (!canonical) {
            errors.push(`Page "${pageId}" is missing its canonical English ("en") source.`);
            continue;
        }

        const expectedHash = computeCanonicalSourceHash(canonical);
        const expectedHeadingIds = extractHeadingIds(canonical.body);
        const expectedScreens = extractScreenshotIds(canonical.body);

        for (const locale of ROUTE_LOCALES) {
            if (locale === DEFAULT_ROUTE_LOCALE) continue;
            const localized = localesMap[locale];
            if (!localized) {
                errors.push(`Page "${pageId}" is missing required "${locale}" translation.`);
                continue;
            }

            if (!localized.sourceHash) {
                errors.push(`Localized page "${pageId}" (${locale}) is missing sourceHash linking it to canonical English.`);
            } else if (localized.sourceHash !== expectedHash) {
                errors.push(
                    `Localized page "${pageId}" (${locale}) is stale: sourceHash "${localized.sourceHash}" does not match canonical English "${expectedHash}".`,
                );
            }

            const localizedHeadingIds = extractHeadingIds(localized.body);
            if (JSON.stringify(localizedHeadingIds) !== JSON.stringify(expectedHeadingIds)) {
                errors.push(
                    `Localized page "${pageId}" (${locale}) heading fragment IDs [${localizedHeadingIds.join(", ")}] do not match canonical English [${expectedHeadingIds.join(", ")}].`,
                );
            }

            const localizedScreens = extractScreenshotIds(localized.body);
            if (JSON.stringify(localizedScreens) !== JSON.stringify(expectedScreens)) {
                errors.push(
                    `Localized page "${pageId}" (${locale}) screenshot references [${localizedScreens.join(", ")}] do not match canonical English [${expectedScreens.join(", ")}].`,
                );
            }
        }
    }

    if (input.captureManifest.releaseRevision !== input.expectedReleaseRevision) {
        errors.push(
            `Capture manifest revision "${input.captureManifest.releaseRevision}" does not match pinned release revision "${input.expectedReleaseRevision}".`,
        );
    }

    const captureByKey = new Map(input.captureManifest.captures.map((entry) => [`${entry.screenId}/${entry.locale}.png`, entry]));
    let checkedScreenshots = 0;

    for (const screenId of screensToCheck) {
        for (const locale of ROUTE_LOCALES) {
            const productLocale = toLanguageTag(locale);
            const relKey = `${screenId}/${productLocale}.png`;
            checkedScreenshots += 1;

            const manifestEntry = captureByKey.get(relKey);
            if (!manifestEntry || !manifestEntry.verified) {
                errors.push(`Screenshot "${relKey}" is missing or unverified in capture-manifest.json.`);
                continue;
            }

            const artifactDigest = input.artifactImageDigests.get(relKey);
            const publicDigest = input.publicImageDigests.get(relKey);

            if (!artifactDigest) {
                errors.push(`Verified capture artifact is missing for "${relKey}".`);
            }
            if (!publicDigest) {
                errors.push(`Published localized screenshot is missing in public/images/guides for "${relKey}".`);
            }
            if (artifactDigest && publicDigest && artifactDigest !== publicDigest) {
                errors.push(`Published localized screenshot "${relKey}" is outdated compared to the verified capture artifact.`);
            }
        }
    }

    const overrideAudit = auditPassageOverrides({
        canonicalPassagesByPage,
        localizedPassagesByPageAndLocale,
        overrides: input.passageOverrides,
    });
    errors.push(...overrideAudit.errors);

    return {
        valid: errors.length === 0,
        errors,
        checkedPages: publicPages.length,
        checkedScreenshots,
    };
}
