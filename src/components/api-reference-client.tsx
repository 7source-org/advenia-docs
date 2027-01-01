"use client";

import { createOpenAPIPage } from "fumadocs-openapi/ui";
import { createAdveniaCodeUsageRegistry } from "@/lib/openapi/code-samples";

/**
 * Strictly read-only Fumadocs OpenAPI renderer:
 * - playground is explicitly disabled so reader credentials are never requested and live requests are never executed
 * - code samples supply copyable cURL, JavaScript, TypeScript, and Python snippets using environment variable placeholders
 */
export const ReadOnlyOpenAPIPage = createOpenAPIPage({
    playground: {
        enabled: false,
    },
    codeUsages: createAdveniaCodeUsageRegistry(),
    showResponseSchema: true,
});
