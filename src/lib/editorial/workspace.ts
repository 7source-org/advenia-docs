import { assistantCoverageErrors } from "./assistant";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { frontmatter } from "fumadocs-core/content/md/frontmatter";
import type { CaptureMarks } from "@/lib/capture/marks";
import type { CaptureManifest } from "@/lib/capture/policy";
import { isInternalDocPath } from "@/lib/docs/filtering";
import { validateDocsMetaOrder } from "@/lib/docs/navigation";
import { DOCS_CORRECTION_TEMPLATE, extractIssueTemplateFieldIds } from "@/lib/editorial/correction-link";
import {
    extractScreenshotTargets,
    validateEditorialParity,
    type EditorialPageDocument,
    type EditorialParityResult,
} from "@/lib/editorial/parity";
import { EDITORIAL_GLOSSARY, PASSAGE_OVERRIDES_STORE } from "@/lib/editorial/passage-overrides";
import { toLanguageTag, type RouteLocale } from "@/lib/i18n/config";
import { RELEASE_MANIFEST } from "@/lib/release/manifest";

function localeFromMdxFilename(filePath: string): RouteLocale {
    if (filePath.endsWith(".pt.mdx")) return "pt";
    if (filePath.endsWith(".es.mdx")) return "es";
    return "en";
}

function collectFilesRecursive(dir: string, suffix: string): string[] {
    if (!existsSync(dir)) return [];
    const results: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            results.push(...collectFilesRecursive(full, suffix));
        } else if (entry.isFile() && entry.name.endsWith(suffix)) {
            results.push(full);
        }
    }
    return results.sort();
}

function asOptionalString(value: unknown): string | undefined {
    return typeof value === "string" && value.length > 0 ? value : undefined;
}

export function loadWorkspaceEditorialDocuments(docsDir: string, rootDir: string = process.cwd()): EditorialPageDocument[] {
    const files = collectFilesRecursive(docsDir, ".mdx");
    return files
        .filter((fullPath) => !isInternalDocPath(path.relative(docsDir, fullPath).replace(/\\/g, "/")))
        .map((fullPath) => {
            const raw = readFileSync(fullPath, "utf8");
            const parsed = frontmatter(raw);
            const data = parsed.data as Record<string, unknown>;
            return {
                filePath: path.relative(rootDir, fullPath).replace(/\\/g, "/"),
                pageId: asOptionalString(data.pageId) ?? "",
                slug: typeof data.slug === "string" ? data.slug : undefined,
                locale: localeFromMdxFilename(fullPath),
                title: asOptionalString(data.title) ?? "",
                description: asOptionalString(data.description) ?? "",
                release: asOptionalString(data.release),
                sourceHash: asOptionalString(data.sourceHash),
                draft: data.draft === true,
                body: parsed.content,
            };
        });
}

export function collectPngDigests(baseDir: string): Map<string, string> {
    const digests = new Map<string, string>();
    const files = collectFilesRecursive(baseDir, ".png");
    for (const fullPath of files) {
        const rel = path.relative(baseDir, fullPath).replace(/\\/g, "/");
        const buf = readFileSync(fullPath);
        if (buf.length > 0) {
            digests.set(rel, createHash("sha256").update(buf).digest("hex"));
        }
    }
    return digests;
}

function expectedDigestsFromManifest(manifest: CaptureManifest): Map<string, string> {
    const map = new Map<string, string>();
    for (const entry of manifest.captures) {
        if (entry.sha256) {
            map.set(entry.filePath.replace(/\\/g, "/"), entry.sha256);
        }
    }
    return map;
}

export interface WorkspaceEditorialCheckResult extends EditorialParityResult {
    releaseLabel: string;
}

export function runWorkspaceEditorialChecks(rootDir: string = process.cwd()): WorkspaceEditorialCheckResult {
    const docsDir = path.join(rootDir, "content/docs");
    const publicImagesDir = path.join(rootDir, "public/images/guides");
    const artifactsCapturesDir = path.join(rootDir, "artifacts/captures");

    const errors: string[] = [];

    for (const metaFile of ["meta.json", "meta.pt.json", "meta.es.json"]) {
        const parsed = JSON.parse(readFileSync(path.join(docsDir, metaFile), "utf8")) as { pages?: string[] };
        const orderCheck = validateDocsMetaOrder(parsed.pages ?? []);
        if (!orderCheck.valid) {
            errors.push(...orderCheck.errors.map((err) => `${metaFile}: ${err}`));
        }
    }

    const templatePath = path.join(rootDir, ".github/ISSUE_TEMPLATE", DOCS_CORRECTION_TEMPLATE);
    const fieldIds = extractIssueTemplateFieldIds(readFileSync(templatePath, "utf8"));
    for (const requiredField of ["page_id", "page_url", "language", "quoted_passage", "proposed_replacement"]) {
        if (!fieldIds.includes(requiredField)) {
            errors.push(`GitHub issue template ${DOCS_CORRECTION_TEMPLATE} is missing required field "${requiredField}".`);
        }
    }

    const pages = loadWorkspaceEditorialDocuments(docsDir, rootDir);
    const captureManifest = JSON.parse(readFileSync(path.join(publicImagesDir, "capture-manifest.json"), "utf8")) as CaptureManifest;
    const publicImageDigests = collectPngDigests(publicImagesDir);
    const artifactImageDigests = existsSync(path.join(artifactsCapturesDir, "capture-manifest.json"))
        ? collectPngDigests(artifactsCapturesDir)
        : expectedDigestsFromManifest(captureManifest);

    const parity = validateEditorialParity({
        pages,
        expectedRelease: RELEASE_MANIFEST.product.releaseLabel,
        expectedReleaseRevision: RELEASE_MANIFEST.product.sourceRevision,
        captureManifest,
        artifactImageDigests,
        publicImageDigests,
        passageOverrides: PASSAGE_OVERRIDES_STORE.overrides,
        glossary: EDITORIAL_GLOSSARY,
    });
    errors.push(...parity.errors, ...assistantCoverageErrors(RELEASE_MANIFEST.product.assistantShipped, pages));

    const marks = JSON.parse(readFileSync(path.join(publicImagesDir, "marks.json"), "utf8")) as CaptureMarks;
    for (const page of pages) {
        for (const { screenId, target } of extractScreenshotTargets(page.body)) {
            const locale = toLanguageTag(page.locale);
            const closeUp = `${screenId}/${locale}-${target}.webp`;
            if (!marks[screenId]?.[locale]?.targets[target] || !existsSync(path.join(publicImagesDir, closeUp))) {
                errors.push(`${page.filePath}: the capture has no close-up for the target "${target}" (${closeUp}).`);
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors,
        checkedPages: parity.checkedPages,
        checkedScreenshots: parity.checkedScreenshots,
        releaseLabel: RELEASE_MANIFEST.product.releaseLabel,
    };
}
