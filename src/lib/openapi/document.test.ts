import { describe, expect, it } from "vitest";
import { localizeOpenApiDocument, sliceOpenApiDocument } from "./document";
import type { OpenApiDocumentLike } from "./reconcile";

const SAMPLE_DOC: OpenApiDocumentLike = {
    openapi: "3.1.0",
    info: {
        title: "Advenia API",
        version: "0.1.0",
        description: "Read-only reference for Advenia's versioned `/api/v1` contract.",
    },
    servers: [{ url: "https://advenia.example.org", description: "Replace with your Advenia Instance URL" }],
    components: {
        securitySchemes: {
            apiKey: { type: "apiKey", in: "header", name: "x-api-key", description: "Key created in the app" },
            bearerAuth: { type: "http", scheme: "bearer", description: "Metrics token" },
        },
        schemas: {
            ErrorResponse: { type: "object", properties: { error: { type: "object" } } },
            Service: {
                type: "object",
                properties: {
                    id: { type: "string" },
                    plan: { $ref: "#/components/schemas/ServicePlan" },
                },
            },
            ServicePlan: {
                type: "object",
                properties: { status: { type: "string" } },
            },
            UnusedSchema: {
                type: "object",
                properties: { unused: { type: "string" } },
            },
        },
    },
    paths: {
        "/api/v1/churches/{id}/services": {
            get: {
                tags: ["Services"],
                summary: "Read a month of the Church's Services",
                description: "Returns paginated Services for the Church.",
                security: [{ apiKey: [] }],
                responses: {
                    "200": {
                        description: "Calendar and Service list",
                        content: { "application/json": { schema: { $ref: "#/components/schemas/Service" } } },
                    },
                    "401": {
                        description: "Missing or invalid credentials",
                        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
                    },
                },
            },
        },
        "/api/metrics": {
            get: {
                tags: ["Health"],
                summary: "Prometheus metrics scrape endpoint",
                security: [{ bearerAuth: [] }],
                responses: { "200": { description: "Metrics" } },
            },
        },
    },
    webhooks: {
        "service.created": {
            post: {
                tags: ["Outgoing Webhooks"],
                summary: "Outgoing event `service.created`",
                description: "A dated Service was created in the Church.",
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    data: { $ref: "#/components/schemas/Service" },
                                },
                            },
                        },
                    },
                },
                responses: { "200": { description: "Acknowledged" } },
            },
        },
    },
};

describe("sliceOpenApiDocument", () => {
    it("keeps only requested operations and the transitive closure of referenced schemas", () => {
        const sliced = sliceOpenApiDocument(SAMPLE_DOC, {
            operations: [{ method: "get", path: "/api/v1/churches/{id}/services" }],
        });

        expect(Object.keys(sliced.paths)).toEqual(["/api/v1/churches/{id}/services"]);
        expect(sliced.webhooks).toEqual({});
        expect(Object.keys(sliced.components?.schemas ?? {}).sort()).toEqual(["ErrorResponse", "Service", "ServicePlan"]);
        expect(sliced.components?.schemas?.UnusedSchema).toBeUndefined();
    });

    it("keeps only requested webhooks and their referenced schemas", () => {
        const sliced = sliceOpenApiDocument(SAMPLE_DOC, {
            webhooks: [{ method: "post", name: "service.created" }],
        });

        expect(sliced.paths).toEqual({});
        expect(Object.keys(sliced.webhooks ?? {})).toEqual(["service.created"]);
        expect(Object.keys(sliced.components?.schemas ?? {}).sort()).toEqual(["Service", "ServicePlan"]);
    });
});

describe("localizeOpenApiDocument", () => {
    it("translates server descriptions, summaries, and standard response prose in pt and es while preserving literal API identifiers", () => {
        const ptDoc = localizeOpenApiDocument(SAMPLE_DOC, "pt");
        const esDoc = localizeOpenApiDocument(SAMPLE_DOC, "es");

        expect(ptDoc.servers?.[0]?.url).toBe("https://advenia.example.org");
        expect(ptDoc.servers?.[0]?.description).toContain("instalação");
        expect(esDoc.servers?.[0]?.description).toContain("instalación");

        expect(Object.keys(ptDoc.paths)).toEqual(Object.keys(SAMPLE_DOC.paths));
        expect(Object.keys(ptDoc.webhooks ?? {})).toEqual(["service.created"]);
        expect(ptDoc.paths["/api/v1/churches/{id}/services"]?.get?.responses?.["401"]).toEqual(
            expect.objectContaining({ description: expect.stringMatching(/Credenciais/) }),
        );
        expect(esDoc.paths["/api/v1/churches/{id}/services"]?.get?.responses?.["401"]).toEqual(
            expect.objectContaining({ description: expect.stringMatching(/Credenciales/) }),
        );
        // Literal schema property names must remain untouched
        expect(Object.keys((ptDoc.components?.schemas?.Service?.properties as Record<string, unknown>) ?? {})).toEqual(["id", "plan"]);
    });
});
