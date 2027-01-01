import { createHash } from "node:crypto";

export const HTTP_METHODS = ["get", "post", "put", "patch", "delete", "head", "options"] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];

export interface OpenApiParameterLike {
    name: string;
    in: string;
    required?: boolean;
    description?: string;
    schema?: Record<string, unknown>;
}

export interface OpenApiOperationLike {
    tags?: string[];
    summary?: string;
    description?: string;
    operationId?: string;
    security?: Array<Record<string, string[]>>;
    parameters?: OpenApiParameterLike[];
    requestBody?: Record<string, unknown>;
    responses: Record<string, unknown>;
    deprecated?: boolean;
}

export type OpenApiPathItemLike = Partial<Record<HttpMethod, OpenApiOperationLike>> & {
    parameters?: OpenApiParameterLike[];
};

export interface OpenApiDocumentLike {
    openapi: string;
    info: {
        title: string;
        version: string;
        description?: string;
    };
    servers?: Array<{ url: string; description?: string }>;
    components?: {
        securitySchemes?: Record<string, Record<string, unknown>>;
        schemas?: Record<string, Record<string, unknown>>;
        [key: string]: unknown;
    };
    paths: Record<string, OpenApiPathItemLike>;
    webhooks?: Record<string, OpenApiPathItemLike>;
    tags?: Array<{ name: string; description?: string }>;
}

export interface DiscoveredRouteHandler {
    method: string;
    path: string;
    filePath: string;
}

export interface ExcludedRouteRecord {
    method: string;
    path: string;
    filePath: string;
    reason: string;
}

export interface ManifestOperationRecord {
    method: HttpMethod;
    path: string;
    tag: string;
    summary: string;
}

export interface ManifestWebhookRecord {
    name: string;
    method: "post";
    summary: string;
}

export interface OpenApiManifest {
    schemaVersion: 1;
    releaseLabel: string;
    sourceRevision: string;
    extractedAt: string;
    rawSha256: string;
    reconciledSha256: string;
    operationCount: number;
    webhookCount: number;
    tagCount: number;
    excludedRoutes: ExcludedRouteRecord[];
    operations: ManifestOperationRecord[];
    webhooks: ManifestWebhookRecord[];
}

export interface ReconcileOpenApiInput {
    rawDocument: OpenApiDocumentLike;
    discoveredRoutes: readonly DiscoveredRouteHandler[];
    webhookEvents: Record<string, string>;
    releaseLabel: string;
    sourceRevision: string;
    extractedAt: string;
}

export interface ReconcileOpenApiResult {
    document: OpenApiDocumentLike;
    manifest: OpenApiManifest;
}

export const PLACEHOLDER_SERVER_URL = "https://advenia.example.org";
export const PLACEHOLDER_SERVER_DESCRIPTION = "Replace with your Advenia Instance URL";
export const OUTGOING_WEBHOOK_DELIVERY_NOTE_EN =
    "Signed using Standard Webhooks (`webhook-id`, `webhook-timestamp`, `webhook-signature`). Respond with any `2xx` status within 10 seconds; non-2xx responses and timeouts are retried up to 7 times with exponential backoff (8 total attempts).";
export const WEBHOOK_TEST_DESCRIPTION_EN =
    "Sent only when a Church administrator clicks Send test event or calls `POST /api/v1/churches/{id}/webhooks/{webhookId}/test` (delivered even if the endpoint is paused; never part of subscriptions).";

const EXPLICIT_ROUTE_EXCLUSIONS: ReadonlyArray<{
    method: string;
    normalizedPath: string;
    reason: string;
}> = [
    {
        method: "GET",
        normalizedPath: "/api/docs",
        reason: "Serves the raw OpenAPI JSON when API_DOCS_ENABLED=true (disabled by default in production); not a product data endpoint.",
    },
    {
        method: "OPTIONS",
        normalizedPath: "/api/v1/uploads",
        reason: "Browser CORS preflight handler for direct streaming uploads.",
    },
    {
        method: "GET",
        normalizedPath: "/api/auth/{param}",
        reason: "Internal Better Auth browser authentication callback/session endpoints.",
    },
    {
        method: "POST",
        normalizedPath: "/api/auth/{param}",
        reason: "Internal Better Auth browser sign-in/sign-out/recovery endpoints.",
    },
];

export function normalizePathParams(apiPath: string): string {
    return apiPath.replace(/\{[^}]+\}/g, "{param}");
}

export function stableSerialize(value: unknown): string {
    return `${JSON.stringify(value, null, 4)}\n`;
}

export function computeOpenApiChecksum(document: OpenApiDocumentLike): string {
    return createHash("sha256").update(stableSerialize(document)).digest("hex");
}

function upgradeSchemaNodeTo31(node: unknown): unknown {
    if (Array.isArray(node)) {
        return node.map((item) => upgradeSchemaNodeTo31(item));
    }
    if (!node || typeof node !== "object") {
        return node;
    }

    const record = node as Record<string, unknown>;
    const copy: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(record)) {
        if (key === "nullable") continue;
        copy[key] = upgradeSchemaNodeTo31(value);
    }

    if (record.nullable === true) {
        if (typeof copy.type === "string") {
            copy.type = [copy.type, "null"];
        } else if (Array.isArray(copy.type) && !copy.type.includes("null")) {
            copy.type = [...copy.type, "null"];
        } else if (typeof copy.$ref === "string") {
            const ref = copy.$ref;
            delete copy.$ref;
            copy.anyOf = [{ $ref: ref }, { type: "null" }];
        } else if (Array.isArray(copy.anyOf)) {
            copy.anyOf = [...copy.anyOf, { type: "null" }];
        } else if (Array.isArray(copy.oneOf)) {
            copy.oneOf = [...copy.oneOf, { type: "null" }];
        }
    }

    return copy;
}

function buildMetricsOperation(): OpenApiOperationLike {
    return {
        tags: ["Health"],
        summary: "Prometheus metrics scrape endpoint",
        description:
            "Exposes Prometheus process and HTTP duration metrics in OpenMetrics/Prometheus text format. Callers must send `Authorization: Bearer <METRICS_TOKEN>`. In production, an Instance without `METRICS_TOKEN` answers 401 to everyone.",
        security: [{ bearerAuth: [] }, {}],
        responses: {
            "200": {
                description: "Prometheus metrics exposition text",
                content: {
                    "text/plain": {
                        schema: {
                            type: "string",
                            example:
                                "# HELP http_request_duration_seconds Duration of HTTP requests in seconds\n# TYPE http_request_duration_seconds histogram\n",
                        },
                    },
                },
            },
            "401": {
                description: "Missing or invalid bearer token, or METRICS_TOKEN not configured in production",
                content: {
                    "text/plain": {
                        schema: {
                            type: "string",
                            example: "Unauthorized",
                        },
                    },
                },
            },
        },
    };
}

function buildReconciledWebhookSchemas(): Record<string, Record<string, unknown>> {
    const announcedHoursSchema = {
        type: "object",
        required: ["localDate", "startTime", "endTime", "endsNextDay"],
        properties: {
            localDate: { type: "string", example: "2026-06-13", description: "Church-local date (`YYYY-MM-DD`)." },
            startTime: { type: "string", example: "09:00", description: "Church-local start time (`HH:MM`)." },
            endTime: { type: "string", example: "11:30", description: "Church-local end time (`HH:MM`)." },
            endsNextDay: { type: "boolean", example: false, description: "Whether the Service ends on the next local calendar day." },
        },
    };

    return {
        PersonCreatedWebhookData: {
            allOf: [
                { $ref: "#/components/schemas/Person" },
                {
                    type: "object",
                    properties: {
                        mergedFromPersonId: {
                            type: "string",
                            description:
                                "Present when an existing login accepted an Invitation and merged a Church-only Person record; the replaced ID is no longer found.",
                        },
                    },
                },
            ],
        },
        PersonRemovedWebhookData: {
            type: "object",
            required: ["personId", "churchId"],
            properties: {
                personId: { type: "string", description: "Identifier of the Person removed from the Church." },
                churchId: { type: "string", description: "Identifier of the Church where removal occurred." },
            },
        },
        SchedulePublishedWebhookData: {
            type: "object",
            required: ["scheduleId", "serviceId", "ministryId", "publishedAt", "confirmationDeadline", "republished"],
            properties: {
                scheduleId: { type: "string" },
                serviceId: { type: "string" },
                ministryId: { type: "string" },
                publishedAt: { type: "string", format: "date-time" },
                confirmationDeadline: {
                    type: ["string", "null"],
                    description: "Church-local confirmation deadline date (`YYYY-MM-DD`) or `null`.",
                },
                republished: { type: "boolean", description: "`true` when the Schedule was already published and republished." },
            },
        },
        ScheduleRescheduledWebhookData: {
            type: "object",
            required: ["scheduleId", "serviceId", "ministryId", "from", "to", "publishedAt", "confirmationDeadline"],
            properties: {
                scheduleId: { type: "string" },
                serviceId: { type: "string" },
                ministryId: { type: "string" },
                from: announcedHoursSchema,
                to: announcedHoursSchema,
                publishedAt: { type: ["string", "null"], format: "date-time" },
                confirmationDeadline: {
                    type: ["string", "null"],
                    description: "Church-local confirmation deadline date (`YYYY-MM-DD`) or `null`.",
                },
            },
        },
        ScheduleRemovedWebhookData: {
            type: "object",
            required: ["scheduleId", "serviceId", "ministryId"],
            properties: {
                scheduleId: { type: "string" },
                serviceId: { type: "string" },
                ministryId: { type: "string" },
            },
        },
        AssignmentWebhookData: {
            type: "object",
            required: ["scheduleId", "serviceId", "ministryId", "assignmentId", "positionId"],
            properties: {
                scheduleId: { type: "string" },
                serviceId: { type: "string" },
                ministryId: { type: "string" },
                assignmentId: { type: "string" },
                positionId: { type: "string" },
            },
        },
        AssignmentMovedWebhookData: {
            type: "object",
            required: ["scheduleId", "serviceId", "ministryId", "assignmentId", "fromPositionId", "positionId"],
            properties: {
                scheduleId: { type: "string" },
                serviceId: { type: "string" },
                ministryId: { type: "string" },
                assignmentId: { type: "string" },
                fromPositionId: { type: "string" },
                positionId: { type: "string" },
            },
        },
        MinistryLeaderWebhookData: {
            type: "object",
            required: ["ministryId", "leader"],
            properties: {
                ministryId: { type: "string" },
                leader: { $ref: "#/components/schemas/MinistryLeader" },
            },
        },
        MinistryPersonWebhookData: {
            type: "object",
            required: ["ministryId", "person"],
            properties: {
                ministryId: { type: "string" },
                person: { $ref: "#/components/schemas/MinistryLeader" },
            },
        },
        WebhookTestData: {
            type: "object",
            required: ["endpointId", "message"],
            properties: {
                endpointId: { type: "string", description: "Identifier of the target webhook endpoint." },
                message: { type: "string", example: "Test event" },
            },
        },
    };
}

function webhookDataSchemaForEvent(eventType: string): Record<string, unknown> {
    switch (eventType) {
        case "church.updated":
        case "church.deactivated":
        case "church.reactivated":
            return { $ref: "#/components/schemas/Church" };
        case "person.created":
            return { $ref: "#/components/schemas/PersonCreatedWebhookData" };
        case "church.administrator_added":
        case "church.administrator_removed":
        case "person.updated":
        case "person.deactivated":
        case "person.reactivated":
            return { $ref: "#/components/schemas/Person" };
        case "person.removed":
            return { $ref: "#/components/schemas/PersonRemovedWebhookData" };
        case "position.created":
        case "position.updated":
        case "position.archived":
            return { $ref: "#/components/schemas/Position" };
        case "service-series.created":
        case "service-series.updated":
        case "service-series.paused":
        case "service-series.resumed":
            return { $ref: "#/components/schemas/ServiceSeries" };
        case "service.created":
        case "service.updated":
        case "service.cancelled":
        case "service.reopened":
        case "service.deleted":
        case "service.time_resolved":
            return { $ref: "#/components/schemas/Service" };
        case "schedule.published":
            return { $ref: "#/components/schemas/SchedulePublishedWebhookData" };
        case "schedule.rescheduled":
            return { $ref: "#/components/schemas/ScheduleRescheduledWebhookData" };
        case "schedule.removed":
            return { $ref: "#/components/schemas/ScheduleRemovedWebhookData" };
        case "assignment.added":
        case "assignment.removed":
            return { $ref: "#/components/schemas/AssignmentWebhookData" };
        case "assignment.moved":
            return { $ref: "#/components/schemas/AssignmentMovedWebhookData" };
        case "ministry.created":
        case "ministry.updated":
        case "ministry.deleted":
            return { $ref: "#/components/schemas/Ministry" };
        case "ministry.leader_added":
        case "ministry.leader_removed":
            return { $ref: "#/components/schemas/MinistryLeaderWebhookData" };
        case "ministry.person_added":
        case "ministry.person_removed":
            return { $ref: "#/components/schemas/MinistryPersonWebhookData" };
        case "webhook.test":
            return { $ref: "#/components/schemas/WebhookTestData" };
        default:
            throw new Error(`No reconciled webhook data schema defined for outgoing event "${eventType}".`);
    }
}

const OUTGOING_WEBHOOK_HEADERS: OpenApiParameterLike[] = [
    {
        name: "webhook-id",
        in: "header",
        required: true,
        description: "Unique event identifier (`evt_<uuid>`). Use this value for signature verification and idempotent deduplication.",
        schema: { type: "string", example: "evt_0195f0c0-1111-7222-8333-444444444444" },
    },
    {
        name: "webhook-timestamp",
        in: "header",
        required: true,
        description: "Unix timestamp in seconds when Advenia signed the delivery attempt.",
        schema: { type: "string", example: "1781352000" },
    },
    {
        name: "webhook-signature",
        in: "header",
        required: true,
        description:
            'Standard Webhooks signature (`v1,<base64 HMAC-SHA256>` over `"<webhook-id>.<webhook-timestamp>.<rawBody>"` using the base64 key after `whsec_`).',
        schema: { type: "string", example: "v1,K5oZfzN95Z9UVu1EsfQmfVNQgiboXUuerGslCantuoo=" },
    },
    {
        name: "user-agent",
        in: "header",
        required: true,
        description: "Advenia outgoing webhook user-agent identifier (`<AppName>-Webhooks/1`).",
        schema: { type: "string", example: "Advenia-Webhooks/1" },
    },
];

function buildWebhookPathItem(eventType: string, description: string): OpenApiPathItemLike {
    const isTestEvent = eventType === "webhook.test";
    const summary = isTestEvent ? "Test webhook event (`webhook.test`)" : `Outgoing event \`${eventType}\``;

    return {
        post: {
            tags: ["Outgoing Webhooks"],
            summary,
            description: `${description}\n\n${OUTGOING_WEBHOOK_DELIVERY_NOTE_EN}`,
            parameters: OUTGOING_WEBHOOK_HEADERS,
            requestBody: {
                required: true,
                description: `JSON delivery envelope for \`${eventType}\`.`,
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            required: ["type", "timestamp", "churchId", "data"],
                            properties: {
                                type: {
                                    type: "string",
                                    enum: [eventType],
                                    example: eventType,
                                },
                                timestamp: {
                                    type: "string",
                                    format: "date-time",
                                    example: "2026-06-13T12:00:00.000Z",
                                },
                                churchId: {
                                    type: "string",
                                    description: "Identifier of the Church that owns this event.",
                                    example: "chu_esperanca_central",
                                },
                                data: webhookDataSchemaForEvent(eventType),
                            },
                        },
                    },
                },
            },
            responses: {
                "200": {
                    description: "Any `2xx` response within 10 seconds acknowledges delivery and stops retries.",
                },
            },
        },
    };
}

/** The site describes Advenia without a version, so an example of the version field must not look like the current one. */
function hideProductVersion(document: OpenApiDocumentLike, releaseLabel: string) {
    for (const schema of Object.values(document.components?.schemas ?? {})) {
        const version = (schema as { properties?: { version?: { example?: unknown } } }).properties?.version;
        if (version?.example === releaseLabel) version.example = "1.2.3";
    }
}

export function reconcileOpenApiContract(input: ReconcileOpenApiInput): ReconcileOpenApiResult {
    const rawSha256 = computeOpenApiChecksum(input.rawDocument);
    const upgraded = upgradeSchemaNodeTo31(input.rawDocument) as OpenApiDocumentLike;

    const paths: Record<string, OpenApiPathItemLike> = {};
    for (const [apiPath, pathItem] of Object.entries(upgraded.paths)) {
        const reconciledItem: OpenApiPathItemLike = pathItem.parameters ? { parameters: pathItem.parameters } : {};
        for (const method of HTTP_METHODS) {
            const op = pathItem[method];
            if (!op) continue;
            const responses =
                apiPath.startsWith("/api/v1/") && !op.responses["429"]
                    ? {
                          ...op.responses,
                          "429": {
                              description: "Rate limit exceeded",
                              content: {
                                  "application/json": {
                                      schema: { $ref: "#/components/schemas/ErrorResponse" },
                                  },
                              },
                          },
                      }
                    : op.responses;
            reconciledItem[method] = { ...op, responses };
        }
        paths[apiPath] = reconciledItem;
    }

    const hasMetricsRoute = input.discoveredRoutes.some(
        (route) => route.method.toUpperCase() === "GET" && normalizePathParams(route.path) === "/api/metrics",
    );
    if (hasMetricsRoute && !paths["/api/metrics"]?.get) {
        paths["/api/metrics"] = {
            ...(paths["/api/metrics"] ?? {}),
            get: buildMetricsOperation(),
        };
    }

    const securitySchemes: Record<string, Record<string, unknown>> = {
        ...(upgraded.components?.securitySchemes ?? {}),
    };
    if (hasMetricsRoute && !securitySchemes.bearerAuth) {
        securitySchemes.bearerAuth = {
            type: "http",
            scheme: "bearer",
            description: "Instance-level `METRICS_TOKEN` configured for `/api/metrics` Prometheus scraping.",
        };
    }

    const schemas: Record<string, Record<string, unknown>> = {
        ...(upgraded.components?.schemas ?? {}),
        ...buildReconciledWebhookSchemas(),
    };

    const allWebhookEntries: Array<[string, string]> = [
        ...Object.entries(input.webhookEvents),
        ["webhook.test", WEBHOOK_TEST_DESCRIPTION_EN],
    ];
    const webhooks: Record<string, OpenApiPathItemLike> = {};
    for (const [eventType, description] of allWebhookEntries) {
        webhooks[eventType] = buildWebhookPathItem(eventType, description);
    }

    const document: OpenApiDocumentLike = {
        ...upgraded,
        openapi: "3.1.0",
        info: {
            ...upgraded.info,
            title: "Advenia API",
            description:
                "Read-only reference for Advenia's versioned `/api/v1` contract, operational health/metrics endpoints, and outgoing Standard Webhooks. Authenticate `/api/v1` requests with a personal API key in the `x-api-key` header.",
        },
        servers: [
            {
                url: PLACEHOLDER_SERVER_URL,
                description: PLACEHOLDER_SERVER_DESCRIPTION,
            },
        ],
        components: {
            ...upgraded.components,
            securitySchemes,
            schemas,
        },
        paths,
        webhooks,
    };

    // Reconcile operations against discovered route handlers
    const operations: ManifestOperationRecord[] = [];
    const openApiKeys = new Set<string>();
    const tagSet = new Set<string>();

    for (const [apiPath, pathItem] of Object.entries(document.paths).sort(([a], [b]) => a.localeCompare(b))) {
        for (const method of HTTP_METHODS) {
            const operation = pathItem[method];
            if (!operation) continue;
            const tag = operation.tags?.[0] ?? "General";
            tagSet.add(tag);
            operations.push({
                method,
                path: apiPath,
                tag,
                summary: operation.summary ?? `${method.toUpperCase()} ${apiPath}`,
            });
            openApiKeys.add(`${method.toUpperCase()} ${normalizePathParams(apiPath)}`);
        }
    }

    const discoveredKeys = new Set<string>();
    const excludedRoutes: ExcludedRouteRecord[] = [];
    const undocumentedRoutes: DiscoveredRouteHandler[] = [];

    for (const route of input.discoveredRoutes) {
        const method = route.method.toUpperCase();
        const normalizedPath = normalizePathParams(route.path);
        const key = `${method} ${normalizedPath}`;
        discoveredKeys.add(key);

        if (openApiKeys.has(key)) continue;

        const exclusion = EXPLICIT_ROUTE_EXCLUSIONS.find(
            (candidate) => candidate.method === method && candidate.normalizedPath === normalizedPath,
        );
        if (exclusion) {
            excludedRoutes.push({
                method,
                path: route.path,
                filePath: route.filePath,
                reason: exclusion.reason,
            });
        } else {
            undocumentedRoutes.push(route);
        }
    }

    if (undocumentedRoutes.length > 0) {
        const list = undocumentedRoutes.map((r) => `${r.method.toUpperCase()} ${r.path} (${r.filePath})`).join(", ");
        throw new Error(`Undocumented route handlers found in Advenia source: ${list}`);
    }

    const staleOperations = operations.filter((op) => !discoveredKeys.has(`${op.method.toUpperCase()} ${normalizePathParams(op.path)}`));
    if (staleOperations.length > 0) {
        const list = staleOperations.map((op) => `${op.method.toUpperCase()} ${op.path}`).join(", ");
        throw new Error(`Stale OpenAPI operations with no matching route handler: ${list}`);
    }

    const webhookRecords: ManifestWebhookRecord[] = allWebhookEntries.map(([name]) => ({
        name,
        method: "post",
        summary: webhooks[name]?.post?.summary ?? name,
    }));

    hideProductVersion(document, input.releaseLabel);

    const reconciledSha256 = computeOpenApiChecksum(document);
    const manifest: OpenApiManifest = {
        schemaVersion: 1,
        releaseLabel: input.releaseLabel,
        sourceRevision: input.sourceRevision,
        extractedAt: input.extractedAt,
        rawSha256,
        reconciledSha256,
        operationCount: operations.length,
        webhookCount: webhookRecords.length,
        tagCount: tagSet.size,
        excludedRoutes,
        operations,
        webhooks: webhookRecords,
    };

    return { document, manifest };
}
