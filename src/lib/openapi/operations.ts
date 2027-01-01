import type { RouteLocale } from "@/lib/i18n/config";
import manifest from "./openapi-manifest.json";
import { toOperationId } from "./operation-id";
import { translateOpenApiPhrase } from "./prose-translations";
import { REFERENCE_GROUPS } from "./reference-catalog";

/** The operations or webhooks that a reference guide shows. Other guides have none. */
export function listOperations(pageId: string, locale: RouteLocale): Array<{ id: string; title: string }> {
    const group = REFERENCE_GROUPS.find((candidate) => candidate.pageId === pageId);
    if (!group) return [];
    if (group.kind === "webhooks") return manifest.webhooks.map(({ name }) => ({ id: toOperationId("webhook", name), title: name }));
    return manifest.operations
        .filter(({ tag }) => tag === group.openApiTag)
        .map(({ method, path, summary }) => ({
            id: toOperationId(method, path),
            title: translateOpenApiPhrase(summary, locale) ?? summary,
        }));
}
