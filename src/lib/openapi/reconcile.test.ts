import { describe, expect, it } from "vitest";
import { computeOpenApiChecksum, reconcileOpenApiContract, type DiscoveredRouteHandler, type OpenApiDocumentLike } from "./reconcile";

function makeMinimalRawDocument(): OpenApiDocumentLike {
    return {
        openapi: "3.0.3",
        info: {
            title: "Advenia",
            version: "0.1.0",
            description: "Raw description",
        },
        servers: [{ url: "http://localhost:3000" }],
        components: {
            securitySchemes: {
                apiKey: {
                    type: "apiKey",
                    in: "header",
                    name: "x-api-key",
                    description: "Key created in the app",
                },
                sessionCookie: {
                    type: "apiKey",
                    in: "cookie",
                    name: "better-auth.session_token",
                    description: "Browser session",
                },
            },
            schemas: {
                ErrorResponse: {
                    type: "object",
                    properties: {
                        error: { type: "object" },
                    },
                },
                Church: { type: "object", properties: { id: { type: "string" } } },
                Person: { type: "object", properties: { id: { type: "string" } } },
                Position: { type: "object", properties: { id: { type: "string" } } },
                ServiceSeries: { type: "object", properties: { id: { type: "string" } } },
                Service: { type: "object", properties: { id: { type: "string" } } },
                Ministry: { type: "object", properties: { id: { type: "string" } } },
                MinistryLeader: { type: "object", properties: { personId: { type: "string" } } },
            },
        },
        paths: {
            "/api/health": {
                get: {
                    tags: ["Health"],
                    summary: "Liveness",
                    responses: { "200": { description: "OK" } },
                },
            },
            "/api/v1/me": {
                get: {
                    tags: ["Users"],
                    summary: "Read current profile",
                    security: [{ apiKey: [] }, { sessionCookie: [] }],
                    responses: { "200": { description: "Profile" } },
                },
            },
        },
    };
}

const SAMPLE_ROUTES: DiscoveredRouteHandler[] = [
    { method: "GET", path: "/api/health", filePath: "src/app/api/health/route.ts" },
    { method: "GET", path: "/api/v1/me", filePath: "src/app/api/v1/me/route.ts" },
    { method: "GET", path: "/api/metrics", filePath: "src/app/api/metrics/route.ts" },
    { method: "GET", path: "/api/docs", filePath: "src/app/api/docs/route.ts" },
    { method: "OPTIONS", path: "/api/v1/uploads", filePath: "src/app/api/v1/uploads/route.ts" },
    { method: "GET", path: "/api/auth/{all}", filePath: "src/app/api/auth/[...all]/route.ts" },
    { method: "POST", path: "/api/auth/{all}", filePath: "src/app/api/auth/[...all]/route.ts" },
];

describe("reconcileOpenApiContract", () => {
    it("upgrades the contract to 3.1.0, injects GET /api/metrics and outgoing webhooks, and computes deterministic checksums", () => {
        const result = reconcileOpenApiContract({
            rawDocument: makeMinimalRawDocument(),
            discoveredRoutes: SAMPLE_ROUTES,
            webhookEvents: {
                "church.updated": "The Church's settings or slug changed (data: Church)",
                "person.removed": "The Person was removed from the Church",
            },
            releaseLabel: "0.1.0",
            sourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
            extractedAt: "2026-12-17",
        });

        expect(result.document.openapi).toBe("3.1.0");
        expect(result.document.servers).toEqual([
            {
                url: "https://advenia.example.org",
                description: "Replace with your Advenia Instance URL",
            },
        ]);
        expect(result.document.paths["/api/metrics"]?.get).toBeDefined();
        expect(result.document.components?.securitySchemes?.bearerAuth).toBeDefined();
        expect(Object.keys(result.document.webhooks ?? {})).toEqual(["church.updated", "person.removed", "webhook.test"]);

        const churchWebhook = result.document.webhooks?.["church.updated"]?.post;
        expect(churchWebhook?.parameters?.map((p) => p.name)).toEqual([
            "webhook-id",
            "webhook-timestamp",
            "webhook-signature",
            "user-agent",
        ]);
        expect(result.manifest.operationCount).toBe(3);
        expect(result.manifest.webhookCount).toBe(3);
        expect(result.manifest.rawSha256).toHaveLength(64);
        expect(result.manifest.reconciledSha256).toBe(computeOpenApiChecksum(result.document));
        expect(result.manifest.excludedRoutes).toHaveLength(4);
    });

    it("replaces an example with the current product version", () => {
        const rawDocument = makeMinimalRawDocument();
        rawDocument.components = {
            ...rawDocument.components,
            schemas: { Instance: { type: "object", properties: { version: { type: "string", example: "0.1.0" } } } },
        };
        const { document } = reconcileOpenApiContract({
            rawDocument,
            discoveredRoutes: SAMPLE_ROUTES,
            webhookEvents: {},
            releaseLabel: "0.1.0",
            sourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
            extractedAt: "2026-12-17",
        });
        expect(document.components?.schemas?.Instance).toMatchObject({ properties: { version: { example: "1.2.3" } } });
    });

    it("throws when a released route handler is missing from the OpenAPI document and not explicitly excluded", () => {
        expect(() =>
            reconcileOpenApiContract({
                rawDocument: makeMinimalRawDocument(),
                discoveredRoutes: [
                    ...SAMPLE_ROUTES,
                    { method: "POST", path: "/api/v1/undocumented", filePath: "src/app/api/v1/undocumented/route.ts" },
                ],
                webhookEvents: {
                    "church.updated": "The Church's settings or slug changed (data: Church)",
                },
                releaseLabel: "0.1.0",
                sourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
                extractedAt: "2026-12-17",
            }),
        ).toThrow(/Undocumented route handlers/);
    });

    it("throws when an OpenAPI path has no corresponding route handler", () => {
        const doc = makeMinimalRawDocument();
        doc.paths["/api/v1/ghost"] = {
            get: { tags: ["Users"], summary: "Ghost", responses: { "200": { description: "OK" } } },
        };

        expect(() =>
            reconcileOpenApiContract({
                rawDocument: doc,
                discoveredRoutes: SAMPLE_ROUTES,
                webhookEvents: {
                    "church.updated": "The Church's settings or slug changed (data: Church)",
                },
                releaseLabel: "0.1.0",
                sourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
                extractedAt: "2026-12-17",
            }),
        ).toThrow(/Stale OpenAPI operations/);
    });
});
