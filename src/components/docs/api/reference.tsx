import { Lock } from "lucide-react";
import { DOCS_CONTENT } from "@/lib/docs/content";
import { READ_ONLY_BANNER_COPY } from "@/lib/openapi/notice";
import type { Document } from "fumadocs-openapi";
import type { RouteLocale } from "@/lib/i18n/config";
import adveniaOpenApiJson from "@/lib/openapi/advenia-openapi.json";
import openApiManifestJson from "@/lib/openapi/openapi-manifest.json";
import { localizeOpenApiDocument, sliceOpenApiDocument } from "@/lib/openapi/document";
import type { OpenApiDocumentLike, OpenApiManifest } from "@/lib/openapi/reconcile";
import { Operations } from "./operations";

const FULL_DOCUMENT = adveniaOpenApiJson as unknown as OpenApiDocumentLike;
const OPENAPI_MANIFEST = openApiManifestJson as unknown as OpenApiManifest;

function ReadOnlyNotice({ locale }: { locale: RouteLocale }) {
    return (
        <p className="callout" data-api-reference-readonly="true">
            <Lock className="icon" aria-hidden />
            <span>{READ_ONLY_BANNER_COPY[locale].note}</span>
        </p>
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
        <div className="operations" data-api-reference-tag={tag}>
            <ReadOnlyNotice locale={locale} />
            <Operations payload={{ bundled: localized }} operations={operations} code={DOCS_CONTENT[locale].code} />
        </div>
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
        <div className="operations" data-api-reference-webhooks="true">
            <ReadOnlyNotice locale={locale} />
            <Operations payload={{ bundled: localized }} webhooks={webhooks} code={DOCS_CONTENT[locale].code} />
        </div>
    );
}
