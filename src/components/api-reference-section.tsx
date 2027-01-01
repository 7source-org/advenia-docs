import { READ_ONLY_BANNER_COPY } from "@/lib/openapi/notice";
import type { Document } from "fumadocs-openapi";
import type { RouteLocale } from "@/lib/i18n/config";
import adveniaOpenApiJson from "@/lib/openapi/advenia-openapi.json";
import openApiManifestJson from "@/lib/openapi/openapi-manifest.json";
import { localizeOpenApiDocument, sliceOpenApiDocument } from "@/lib/openapi/document";
import type { OpenApiDocumentLike, OpenApiManifest } from "@/lib/openapi/reconcile";
import { ReadOnlyOpenAPIPage } from "./api-reference-client";

const FULL_DOCUMENT = adveniaOpenApiJson as unknown as OpenApiDocumentLike;
const OPENAPI_MANIFEST = openApiManifestJson as unknown as OpenApiManifest;

function ReadOnlyNotice({ locale }: { locale: RouteLocale }) {
    const copy = READ_ONLY_BANNER_COPY[locale];
    return (
        <div
            data-api-reference-readonly="true"
            className="not-prose mb-6 rounded-lg border border-fd-border bg-fd-secondary/50 px-4 py-3 text-sm text-fd-foreground">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="font-semibold text-fd-primary">{copy.badge}</strong>
                <span className="font-mono text-xs text-fd-muted-foreground">
                    {copy.revisionLabel} {OPENAPI_MANIFEST.sourceRevision.slice(0, 7)} · sha256:{" "}
                    {OPENAPI_MANIFEST.reconciledSha256.slice(0, 12)}
                </span>
            </div>
            <p className="mt-1 text-fd-muted-foreground">{copy.note}</p>
        </div>
    );
}

export function ApiReferenceGroup({ tag, locale }: { tag: string; locale: RouteLocale }) {
    const operations = OPENAPI_MANIFEST.operations.filter((op) => op.tag === tag).map((op) => ({ method: op.method, path: op.path }));

    if (operations.length === 0) {
        throw new Error(`ApiReferenceGroup: no reconciled OpenAPI operations found for tag "${tag}".`);
    }

    const sliced = sliceOpenApiDocument(FULL_DOCUMENT, { operations });
    const localized = localizeOpenApiDocument(sliced, locale) as unknown as Document;

    return (
        <section data-api-reference-tag={tag}>
            <ReadOnlyNotice locale={locale} />
            <ReadOnlyOpenAPIPage payload={{ bundled: localized }} operations={operations} showTitle={true} showDescription={true} />
        </section>
    );
}

export function ApiReferenceWebhooks({ locale }: { locale: RouteLocale }) {
    const webhooks = OPENAPI_MANIFEST.webhooks.map((wh) => ({ method: wh.method, name: wh.name }));

    if (webhooks.length === 0) {
        throw new Error("ApiReferenceWebhooks: no reconciled outgoing webhooks found.");
    }

    const sliced = sliceOpenApiDocument(FULL_DOCUMENT, { webhooks });
    const localized = localizeOpenApiDocument(sliced, locale) as unknown as Document;

    return (
        <section data-api-reference-webhooks="true">
            <ReadOnlyNotice locale={locale} />
            <ReadOnlyOpenAPIPage payload={{ bundled: localized }} webhooks={webhooks} showTitle={true} showDescription={true} />
        </section>
    );
}
