import { READ_ONLY_BANNER_COPY } from "./notice";
import { sample, type JsonSchema } from "@fumadocs/json-schema";
import type { RequestData } from "fumadocs-openapi/requests";
import type { RouteLocale } from "@/lib/i18n/config";
import contract from "./advenia-openapi.json";
import manifest from "./openapi-manifest.json";
import { createAdveniaCodeUsageRegistry } from "./code-samples";
import { localizeOpenApiDocument, sliceOpenApiDocument } from "./document";
import type { OpenApiDocumentLike, OpenApiManifest, OpenApiOperationLike, HttpMethod } from "./reconcile";

const api = contract as unknown as OpenApiDocumentLike;
const catalog = manifest as OpenApiManifest;
const generators = createAdveniaCodeUsageRegistry().map();

// JSON Schema generators cannot infer these application-specific constraints.
const exampleValues: Record<string, string> = {
    month: "2026-06",
    country: "BR",
    timeZone: "America/Sao_Paulo",
    startTime: "09:00",
    endTime: "10:00",
    phone: "+5511988887777",
    fileName: "payload.bin",
    slug: "esperanca-central",
    email: "user@example.com",
};
function examples(method: HttpMethod, path: string, op: OpenApiOperationLike) {
    const url = new URL(path, api.servers![0].url);
    const request: RequestData = { method, path: {}, query: {}, cookie: {}, header: {} };
    for (const p of op.parameters ?? []) {
        if (!p.required) continue;
        const value = exampleValues[p.name] ?? String(sample(p.schema ?? {}));
        if (p.in === "query") url.searchParams.set(p.name, value);
        if (p.in === "path") url.pathname = url.pathname.replace("%7B" + p.name + "%7D", encodeURIComponent(value));
    }
    const auth = Object.keys(op.security?.[0] ?? {})[0];
    const scheme = api.components?.securitySchemes?.[auth];
    if (scheme?.in === "header") request.header[String(scheme.name)] = { value: "REPLACE_ME" };
    if (scheme?.scheme === "bearer") request.header.Authorization = { value: "Bearer REPLACE_ME" };
    const content = op.requestBody?.content as Record<string, { schema?: JsonSchema }> | undefined;
    if (content) {
        request.bodyMediaType = Object.keys(content)[0];
        const schema = content[request.bodyMediaType].schema;
        if (schema) {
            const resolved = JSON.parse(JSON.stringify(schema), (_, node) =>
                node?.$ref ? api.components?.schemas?.[node.$ref.split("/").pop()] : node,
            );
            const body = sample(resolved, { skipReadOnly: true, quiet: true });
            if (body && typeof body === "object") {
                for (const [key, value] of Object.entries(exampleValues)) {
                    if (Object.hasOwn(body, key)) Object.assign(body, { [key]: value });
                }
            }
            request.body = body;
        }
    }
    return Array.from(
        generators.values(),
        (g) =>
            `### ${g.label}\n\n\`\`\`${g.lang}\n${g.generate({ ...request, url: url.href }, { mediaAdapters: {}, custom: undefined })}\n\`\`\``,
    ).join("\n\n");
}

export function operationMarkdown(tag: string | undefined, locale: RouteLocale) {
    const entries = tag ? catalog.operations.filter((op) => op.tag === tag) : catalog.webhooks;
    return entries.map((entry) => {
        const { method } = entry;
        const webhook = "name" in entry;
        const key = webhook ? entry.name : entry.path;
        const sliced = sliceOpenApiDocument(api, webhook ? { webhooks: [entry] } : { operations: [entry] });
        const doc = localizeOpenApiDocument(sliced, locale);
        const op = (webhook ? doc.webhooks! : doc.paths)[key][method]!;
        const title = webhook ? key : method.toUpperCase() + " " + key;
        const id =
            (webhook ? "webhook-" : method + "-") +
            key
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");
        const detail = { paths: doc.paths, webhooks: doc.webhooks, components: doc.components };
        const body = [
            webhook ? "" : READ_ONLY_BANNER_COPY[locale].note,
            op.description,
            webhook ? "" : examples(method, key, op),
            "```json\n" + JSON.stringify(detail, null, 2) + "\n```",
        ]
            .filter(Boolean)
            .join("\n\n");
        return { id, title, description: op.summary!, body };
    });
}
