import type { CodeUsageGenerator } from "fumadocs-openapi/requests/generators";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { frontmatter } from "fumadocs-core/content/md/frontmatter";
import type { RouteLocale } from "../src/lib/i18n/config";
import adveniaOpenApiJson from "../src/lib/openapi/advenia-openapi.json";
import { createAdveniaCodeUsageRegistry, REQUIRED_CODE_SAMPLE_LANGUAGES } from "../src/lib/openapi/code-samples";
import openApiManifestJson from "../src/lib/openapi/openapi-manifest.json";
import type { OpenApiDocumentLike, OpenApiManifest } from "../src/lib/openapi/reconcile";
import { verifyOpenApiPublication, type PublishedReferencePage } from "../src/lib/openapi/verify";
import { RELEASE_MANIFEST } from "../src/lib/release/manifest";

function localeFromFilename(filePath: string): RouteLocale {
    if (filePath.endsWith(".pt.mdx")) return "pt";
    if (filePath.endsWith(".es.mdx")) return "es";
    return "en";
}

function loadReferencePages(rootDir: string): PublishedReferencePage[] {
    const refDir = path.join(rootDir, "content/docs/reference");
    if (!existsSync(refDir)) return [];

    return readdirSync(refDir)
        .filter((name) => name.endsWith(".mdx"))
        .sort()
        .map((name) => {
            const fullPath = path.join(refDir, name);
            const raw = readFileSync(fullPath, "utf8");
            const parsed = frontmatter(raw);
            return {
                locale: localeFromFilename(name),
                filePath: path.relative(rootDir, fullPath).replace(/\\/g, "/"),
                body: parsed.content,
            };
        });
}

function verifyCodeSampleRegistry(): string[] {
    const errors: string[] = [];
    const registry = createAdveniaCodeUsageRegistry();
    const map = registry.map();
    for (const lang of REQUIRED_CODE_SAMPLE_LANGUAGES) {
        if (!map.has(lang)) {
            errors.push(`Missing required OpenAPI code sample generator "${lang}".`);
        }
    }

    const probeRequests: Array<{ name: string; data: Parameters<CodeUsageGenerator["generate"]>[0] }> = [
        {
            name: "GET /api/v1/me",
            data: {
                url: "https://advenia.example.org/api/v1/me",
                method: "get",
                path: {},
                query: {},
                header: { "x-api-key": { value: "string" } },
                cookie: { "better-auth.session_token": { value: "string" } },
            },
        },
        {
            name: "POST /api/v1/churches/{id}/webhooks",
            data: {
                url: "https://advenia.example.org/api/v1/churches/chu_1/webhooks",
                method: "post",
                path: { id: { value: "chu_1" } },
                query: {},
                header: { "x-api-key": { value: "string" } },
                cookie: {},
                bodyMediaType: "application/json",
                body: { url: "https://integrator.example.org/hook", events: ["service.created"] },
            },
        },
    ];

    for (const probe of probeRequests) {
        for (const [lang, generator] of map.entries()) {
            const output = generator.generate(probe.data, { mediaAdapters: {}, custom: undefined });
            if (!output || output.trim().length < 20) {
                errors.push(`Code sample generator "${lang}" produced empty output for ${probe.name}.`);
            }
            if (output.includes("better-auth.session_token")) {
                errors.push(`Code sample generator "${lang}" leaked browser session cookie in ${probe.name}.`);
            }
            if (!output.includes("ADVENIA_API_KEY")) {
                errors.push(`Code sample generator "${lang}" failed to use ADVENIA_API_KEY placeholder in ${probe.name}.`);
            }
        }
    }

    return errors;
}

function main() {
    const rootDir = process.cwd();
    const document = adveniaOpenApiJson as unknown as OpenApiDocumentLike;
    const manifest = openApiManifestJson as unknown as OpenApiManifest;

    const result = verifyOpenApiPublication({
        document,
        manifest,
        expectedReleaseLabel: RELEASE_MANIFEST.product.releaseLabel,
        expectedSourceRevision: RELEASE_MANIFEST.product.sourceRevision,
        referencePages: loadReferencePages(rootDir),
        requireLocalizedProse: true,
    });

    const sampleErrors = verifyCodeSampleRegistry();
    const allErrors = [...result.errors, ...sampleErrors];

    if (allErrors.length > 0) {
        console.error("OpenAPI publication verification failed:");
        for (const err of allErrors) {
            console.error(`  - ${err}`);
        }
        process.exit(1);
    }

    console.log(
        `OpenAPI publication checks passed: ${result.checkedOperations} operations, ${result.checkedWebhooks} outgoing webhooks, localized summaries, operation descriptions, responses and webhooks, and 4-language code samples verified across en, pt, es (rev ${manifest.sourceRevision.slice(0, 7)}, sha256 ${manifest.reconciledSha256.slice(0, 12)}).`,
    );
}

main();
