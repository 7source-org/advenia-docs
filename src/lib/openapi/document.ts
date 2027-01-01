import type { RouteLocale } from "@/lib/i18n/config";
import { translateOpenApiPhrase, translateWebhookDescription } from "./prose-translations";
import { HTTP_METHODS, type HttpMethod, type OpenApiDocumentLike, type OpenApiPathItemLike } from "./reconcile";

export interface OpenApiSliceSelection {
    operations?: ReadonlyArray<{ method: HttpMethod; path: string }>;
    webhooks?: ReadonlyArray<{ method: HttpMethod; name: string }>;
}

function collectSchemaRefs(node: unknown, refs: Set<string>): void {
    if (Array.isArray(node)) {
        for (const item of node) collectSchemaRefs(item, refs);
        return;
    }
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    if (typeof record.$ref === "string" && record.$ref.startsWith("#/components/schemas/")) {
        refs.add(record.$ref.slice("#/components/schemas/".length));
    }
    for (const value of Object.values(record)) {
        collectSchemaRefs(value, refs);
    }
}

function slicePathMap(
    sourceMap: Record<string, OpenApiPathItemLike> | undefined,
    entries: ReadonlyArray<{ key: string; method: HttpMethod }>,
): Record<string, OpenApiPathItemLike> {
    const target: Record<string, OpenApiPathItemLike> = {};
    if (!sourceMap) return target;

    for (const { key, method } of entries) {
        const sourceItem = sourceMap[key];
        const sourceOp = sourceItem?.[method];
        if (!sourceItem || !sourceOp) continue;
        if (!target[key]) {
            target[key] = sourceItem.parameters ? { parameters: sourceItem.parameters } : {};
        }
        target[key]![method] = sourceOp;
    }
    return target;
}

export function sliceOpenApiDocument(doc: OpenApiDocumentLike, selection: OpenApiSliceSelection): OpenApiDocumentLike {
    const paths = slicePathMap(
        doc.paths,
        (selection.operations ?? []).map((op) => ({ key: op.path, method: op.method })),
    );
    const webhooks = slicePathMap(
        doc.webhooks,
        (selection.webhooks ?? []).map((wh) => ({ key: wh.name, method: wh.method })),
    );

    // Compute transitive closure of referenced component schemas
    const allSchemas = doc.components?.schemas ?? {};
    const referenced = new Set<string>();
    collectSchemaRefs(paths, referenced);
    collectSchemaRefs(webhooks, referenced);

    const queue = [...referenced];
    while (queue.length > 0) {
        const schemaName = queue.pop()!;
        const schemaDef = allSchemas[schemaName];
        if (!schemaDef) continue;
        const nested = new Set<string>();
        collectSchemaRefs(schemaDef, nested);
        for (const dep of nested) {
            if (!referenced.has(dep)) {
                referenced.add(dep);
                queue.push(dep);
            }
        }
    }

    const slicedSchemas: Record<string, Record<string, unknown>> = {};
    for (const name of [...referenced].sort()) {
        if (allSchemas[name]) {
            slicedSchemas[name] = allSchemas[name]!;
        }
    }

    return {
        ...doc,
        paths,
        webhooks,
        components: {
            ...(doc.components ?? {}),
            schemas: slicedSchemas,
        },
    };
}

// Only translate documentation strings. Examples, defaults and enum members are literal API data.
function localizeDescriptions(node: unknown, locale: RouteLocale): void {
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    for (const [key, value] of Object.entries(record)) {
        if (key === "description" && typeof value === "string") {
            record[key] = translateOpenApiPhrase(value, locale);
        } else if (!["example", "examples", "default", "enum", "const"].includes(key)) {
            localizeDescriptions(value, locale);
        }
    }
}

export function localizeOpenApiDocument(doc: OpenApiDocumentLike, locale: RouteLocale): OpenApiDocumentLike {
    if (locale === "en") return doc;
    const localized = structuredClone(doc);
    localizeDescriptions(localized, locale);
    localized.info.title = translateOpenApiPhrase(doc.info.title, locale) ?? doc.info.title;
    for (const map of [localized.paths, localized.webhooks]) {
        for (const [key, item] of Object.entries(map ?? {})) {
            for (const method of HTTP_METHODS) {
                const op = item[method];
                if (!op) continue;
                op.summary = translateOpenApiPhrase(op.summary, locale);
                if (map === localized.webhooks) {
                    op.description = translateWebhookDescription(key, doc.webhooks?.[key]?.[method]?.description, locale);
                }
            }
        }
    }
    return localized;
}
