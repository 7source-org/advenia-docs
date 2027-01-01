import { localizeOpenApiDocument } from "./document";
import { ROUTE_LOCALES, type RouteLocale } from "@/lib/i18n/config";
import { OPERATION_SUMMARY_TRANSLATIONS, WEBHOOK_EVENT_TRANSLATIONS } from "./prose-translations";
import {
    computeOpenApiChecksum,
    HTTP_METHODS,
    type OpenApiDocumentLike,
    type OpenApiOperationLike,
    type OpenApiManifest,
} from "./reconcile";

export interface PublishedReferencePage {
    locale: RouteLocale;
    filePath: string;
    body: string;
}

export interface PublishedReferenceBindings {
    tags: string[];
    includesOutgoingWebhooks: boolean;
    listedOperations: string[];
    listedWebhooks: string[];
}

export interface VerifyOpenApiPublicationInput {
    document: OpenApiDocumentLike;
    manifest: OpenApiManifest;
    expectedReleaseLabel: string;
    expectedSourceRevision: string;
    referencePages: readonly PublishedReferencePage[];
    requireLocalizedProse?: boolean;
}

export interface VerifyOpenApiPublicationResult {
    valid: boolean;
    errors: string[];
    checkedOperations: number;
    checkedWebhooks: number;
}

function scanReferencePage(mdxBody: string, expectedLocale?: RouteLocale) {
    const tags: string[] = [];
    let includesOutgoingWebhooks = false;
    const localeMismatches: string[] = [];

    const componentRegex = /<(ApiReferenceGroup|ApiReferenceWebhooks)\b([\s\S]*?)\/>/g;
    let match: RegExpExecArray | null;
    while ((match = componentRegex.exec(mdxBody)) !== null) {
        const comp = match[1] ?? "";
        const attrs = match[2] ?? "";
        if (comp === "ApiReferenceGroup") {
            const tag = /\btag\s*=\s*"([^"]+)"/.exec(attrs)?.[1];
            if (tag) tags.push(tag);
        } else if (comp === "ApiReferenceWebhooks") {
            includesOutgoingWebhooks = true;
        }
        if (expectedLocale) {
            const attrLocale = /\blocale\s*=\s*"([^"]+)"/.exec(attrs)?.[1];
            if (attrLocale && attrLocale !== expectedLocale) {
                localeMismatches.push(`${comp} has locale="${attrLocale}", expected "${expectedLocale}"`);
            }
        }
    }

    const listedOperations: string[] = [];
    const opRegex = /^-\s+`(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(\/api\/[^`]+)`\s*$/gm;
    while ((match = opRegex.exec(mdxBody)) !== null) {
        if (match[1] && match[2]) listedOperations.push(`${match[1]} ${match[2]}`);
    }

    const listedWebhooks: string[] = [];
    const whRegex = /^-\s+`POST`\s+`([a-z0-9._-]+)`\s*$/gm;
    while ((match = whRegex.exec(mdxBody)) !== null) {
        if (match[1]) listedWebhooks.push(match[1]);
    }

    return { tags, includesOutgoingWebhooks, listedOperations, listedWebhooks, localeMismatches };
}

export function extractPublishedReferenceBindings(mdxBody: string): PublishedReferenceBindings {
    const { tags, includesOutgoingWebhooks, listedOperations, listedWebhooks } = scanReferencePage(mdxBody);
    return { tags, includesOutgoingWebhooks, listedOperations, listedWebhooks };
}

function descriptionOf(value: unknown) {
    return value && typeof value === "object" && "description" in value ? value.description : undefined;
}

// Code spans and literal error identifiers must survive translation, even when word order changes.
function apiIdentifiers(text: string) {
    return (text.match(/`[^`]+`|\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/g) ?? []).sort().join("\n");
}

function checkOperationProse(
    source: OpenApiOperationLike,
    translated: OpenApiOperationLike | undefined,
    label: string,
    locale: RouteLocale,
    errors: string[],
) {
    function check(original: unknown, localized: unknown, location: string) {
        if (typeof original !== "string" || !original.trim()) return;
        // A response consisting solely of an API identifier must remain literal.
        const identifiers = apiIdentifiers(original);
        if (identifiers === original && original === localized) return;
        if (typeof localized !== "string" || !localized.trim() || original.trim() === localized.trim()) {
            errors.push(`Missing ${locale} translation for ${label} ${location}.`);
        } else if (identifiers !== apiIdentifiers(localized)) {
            errors.push(`Changed API identifiers in ${locale} for ${label} ${location}.`);
        }
    }

    check(source.description, translated?.description, "description");
    for (const [status, response] of Object.entries(source.responses)) {
        check(descriptionOf(response), descriptionOf(translated?.responses[status]), "response " + status);
    }
}

export function verifyOpenApiPublication(input: VerifyOpenApiPublicationInput): VerifyOpenApiPublicationResult {
    const errors: string[] = [];
    const { document, manifest } = input;

    if (manifest.releaseLabel !== input.expectedReleaseLabel) {
        errors.push(
            `OpenAPI manifest releaseLabel "${manifest.releaseLabel}" does not match pinned release "${input.expectedReleaseLabel}".`,
        );
    }
    if (manifest.sourceRevision !== input.expectedSourceRevision) {
        errors.push(
            `OpenAPI manifest source revision "${manifest.sourceRevision}" does not match pinned revision "${input.expectedSourceRevision}".`,
        );
    }

    const actualChecksum = computeOpenApiChecksum(document);
    if (manifest.reconciledSha256 !== actualChecksum) {
        errors.push(
            `OpenAPI contract checksum mismatch: manifest records "${manifest.reconciledSha256}", actual "${actualChecksum}". Re-run extract:openapi.`,
        );
    }

    // Collect actual operations & webhooks directly from the OpenAPI document
    const docOperationsByTag = new Map<string, string[]>();
    const docOperationKeys = new Set<string>();
    const docSummaries = new Set<string>();

    const translations = input.requireLocalizedProse
        ? ROUTE_LOCALES.filter((locale) => locale !== "en").map((locale) => ({
              locale,
              paths: localizeOpenApiDocument(document, locale).paths,
          }))
        : [];

    for (const [apiPath, pathItem] of Object.entries(document.paths ?? {})) {
        for (const method of HTTP_METHODS) {
            const op = pathItem[method];
            if (!op) continue;
            const tag = op.tags?.[0] ?? "General";
            const key = `${method.toUpperCase()} ${apiPath}`;
            for (const translation of translations) {
                checkOperationProse(op, translation.paths[apiPath]?.[method], key, translation.locale, errors);
            }
            docOperationKeys.add(key);
            if (op.summary) docSummaries.add(op.summary);
            const list = docOperationsByTag.get(tag) ?? [];
            list.push(key);
            docOperationsByTag.set(tag, list);
        }
    }

    const manifestOperationKeys = new Set(manifest.operations.map((op) => `${op.method.toUpperCase()} ${op.path}`));
    for (const key of docOperationKeys) {
        if (!manifestOperationKeys.has(key)) {
            errors.push(`OpenAPI operation "${key}" is present in advenia-openapi.json but missing from openapi-manifest.json.`);
        }
    }
    for (const key of manifestOperationKeys) {
        if (!docOperationKeys.has(key)) {
            errors.push(`Stale manifest operation "${key}" is missing from advenia-openapi.json.`);
        }
    }

    const docWebhookNames = new Set(Object.keys(document.webhooks ?? {}));
    const manifestWebhookNames = new Set(manifest.webhooks.map((w) => w.name));
    for (const name of docWebhookNames) {
        if (!manifestWebhookNames.has(name)) {
            errors.push(`Outgoing webhook "${name}" is present in advenia-openapi.json but missing from openapi-manifest.json.`);
        }
    }
    for (const name of manifestWebhookNames) {
        if (!docWebhookNames.has(name)) {
            errors.push(`Stale manifest webhook "${name}" is missing from advenia-openapi.json.`);
        }
    }

    if (input.requireLocalizedProse) {
        for (const summary of docSummaries) {
            const pair = OPERATION_SUMMARY_TRANSLATIONS[summary];
            if (!pair?.pt || !pair?.es) {
                errors.push(`Missing PT-BR or ES-419 translation for OpenAPI summary: "${summary}".`);
            }
        }
        for (const name of docWebhookNames) {
            const pair = WEBHOOK_EVENT_TRANSLATIONS[name];
            if (!pair?.pt || !pair?.es) {
                errors.push(`Missing PT-BR or ES-419 translation for outgoing webhook event "${name}".`);
            }
        }
    }

    // Verify published Reference MDX pages across all three locales
    for (const locale of ROUTE_LOCALES) {
        const localePages = input.referencePages.filter((p) => p.locale === locale);
        const publishedTags = new Map<string, string>();
        const publishedOperations = new Set<string>();
        const listedOperationsInLocale = new Set<string>();
        const listedWebhooksInLocale = new Set<string>();
        let webhookPageCount = 0;

        for (const page of localePages) {
            const scan = scanReferencePage(page.body, locale);
            for (const m of scan.localeMismatches) {
                errors.push(`${page.filePath}: ${m}.`);
            }

            for (const tag of scan.tags) {
                if (!docOperationsByTag.has(tag)) {
                    errors.push(`${page.filePath} (${locale}) references unknown/stale OpenAPI tag "${tag}".`);
                    continue;
                }
                if (publishedTags.has(tag)) {
                    errors.push(
                        `Duplicate OpenAPI tag "${tag}" published in locale "${locale}" (${publishedTags.get(tag)} and ${page.filePath}).`,
                    );
                } else {
                    publishedTags.set(tag, page.filePath);
                }
                for (const opKey of docOperationsByTag.get(tag) ?? []) {
                    publishedOperations.add(opKey);
                }
            }

            for (const listedOp of scan.listedOperations) {
                if (!docOperationKeys.has(listedOp)) {
                    errors.push(`${page.filePath} (${locale}) lists stale/undocumented operation "${listedOp}".`);
                }
                listedOperationsInLocale.add(listedOp);
            }

            for (const listedWh of scan.listedWebhooks) {
                if (!docWebhookNames.has(listedWh)) {
                    errors.push(`${page.filePath} (${locale}) lists stale/undocumented webhook "${listedWh}".`);
                }
                listedWebhooksInLocale.add(listedWh);
            }

            if (scan.includesOutgoingWebhooks) {
                webhookPageCount += 1;
            }
        }

        for (const opKey of docOperationKeys) {
            if (!publishedOperations.has(opKey)) {
                errors.push(`Missing published API reference operation in locale "${locale}": ${opKey}.`);
            }
            if (listedOperationsInLocale.size > 0 && !listedOperationsInLocale.has(opKey)) {
                errors.push(`Published MDX operation index in locale "${locale}" is missing "${opKey}".`);
            }
        }

        if (docWebhookNames.size > 0 && webhookPageCount === 0) {
            errors.push(`Missing published outgoing webhooks reference page in locale "${locale}".`);
        } else if (webhookPageCount > 1) {
            errors.push(`Duplicate outgoing webhooks reference bindings (${webhookPageCount}) in locale "${locale}".`);
        }

        if (listedWebhooksInLocale.size > 0) {
            for (const name of docWebhookNames) {
                if (!listedWebhooksInLocale.has(name)) {
                    errors.push(`Published MDX webhook index in locale "${locale}" is missing "${name}".`);
                }
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors,
        checkedOperations: docOperationKeys.size,
        checkedWebhooks: docWebhookNames.size,
    };
}
