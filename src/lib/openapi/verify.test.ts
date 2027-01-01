import { describe, expect, it } from "vitest";
import { computeOpenApiChecksum, type OpenApiDocumentLike, type OpenApiManifest } from "./reconcile";
import { extractPublishedReferenceBindings, verifyOpenApiPublication } from "./verify";

const MINI_DOC: OpenApiDocumentLike = {
    openapi: "3.1.0",
    info: { title: "Advenia API", version: "0.1.0" },
    paths: {
        "/api/health": { get: { tags: ["Health"], summary: "Liveness", responses: { "200": { description: "OK" } } } },
        "/api/v1/me": { get: { tags: ["Users"], summary: "Current user", responses: { "200": { description: "OK" } } } },
    },
    webhooks: {
        "church.updated": { post: { tags: ["Outgoing Webhooks"], summary: "Church updated", responses: { "200": { description: "OK" } } } },
    },
};

function makeManifest(doc: OpenApiDocumentLike = MINI_DOC): OpenApiManifest {
    return {
        schemaVersion: 1,
        releaseLabel: "0.1.0",
        sourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
        extractedAt: "2026-12-16",
        rawSha256: "a".repeat(64),
        reconciledSha256: computeOpenApiChecksum(doc),
        operationCount: 2,
        webhookCount: 1,
        tagCount: 2,
        excludedRoutes: [],
        operations: [
            { method: "get", path: "/api/health", tag: "Health", summary: "Liveness" },
            { method: "get", path: "/api/v1/me", tag: "Users", summary: "Current user" },
        ],
        webhooks: [{ name: "church.updated", method: "post", summary: "Church updated" }],
    };
}

describe("extractPublishedReferenceBindings", () => {
    it("extracts tag and webhook group references from MDX pages", () => {
        const mdx = `
## Operations [#operations]

<ApiReferenceGroup tag="Health" locale="en" />
`;
        expect(extractPublishedReferenceBindings(mdx)).toEqual({
            tags: ["Health"],
            includesOutgoingWebhooks: false,
            listedOperations: [],
            listedWebhooks: [],
        });

        const whMdx = `<ApiReferenceWebhooks locale="pt" />`;
        expect(extractPublishedReferenceBindings(whMdx)).toEqual({
            tags: [],
            includesOutgoingWebhooks: true,
            listedOperations: [],
            listedWebhooks: [],
        });
    });
});

describe("verifyOpenApiPublication", () => {
    const validPages = [
        { locale: "en" as const, filePath: "content/docs/reference/health.mdx", body: `<ApiReferenceGroup tag="Health" locale="en" />` },
        { locale: "pt" as const, filePath: "content/docs/reference/health.pt.mdx", body: `<ApiReferenceGroup tag="Health" locale="pt" />` },
        { locale: "es" as const, filePath: "content/docs/reference/health.es.mdx", body: `<ApiReferenceGroup tag="Health" locale="es" />` },
        { locale: "en" as const, filePath: "content/docs/reference/users.mdx", body: `<ApiReferenceGroup tag="Users" locale="en" />` },
        { locale: "pt" as const, filePath: "content/docs/reference/users.pt.mdx", body: `<ApiReferenceGroup tag="Users" locale="pt" />` },
        { locale: "es" as const, filePath: "content/docs/reference/users.es.mdx", body: `<ApiReferenceGroup tag="Users" locale="es" />` },
        { locale: "en" as const, filePath: "content/docs/reference/outgoing-webhooks.mdx", body: `<ApiReferenceWebhooks locale="en" />` },
        {
            locale: "pt" as const,
            filePath: "content/docs/reference/outgoing-webhooks.pt.mdx",
            body: `<ApiReferenceWebhooks locale="pt" />`,
        },
        {
            locale: "es" as const,
            filePath: "content/docs/reference/outgoing-webhooks.es.mdx",
            body: `<ApiReferenceWebhooks locale="es" />`,
        },
    ];

    it("passes when manifest, checksum, operations, and webhooks match across all three locales", () => {
        const result = verifyOpenApiPublication({
            document: MINI_DOC,
            manifest: makeManifest(),
            expectedReleaseLabel: "0.1.0",
            expectedSourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
            referencePages: validPages,
        });

        expect(result.valid).toBe(true);
        expect(result.errors).toEqual([]);
        expect(result.checkedOperations).toBe(2);
        expect(result.checkedWebhooks).toBe(1);
    });

    it("reports missing operation and response translations while allowing literal error codes", () => {
        const document = structuredClone(MINI_DOC);
        const operation = document.paths["/api/v1/me"]!.get!;
        operation.description = "New operation prose.";
        operation.responses = {
            "200": { description: "New response prose." },
            "400": { description: "INVALID_IF_MATCH" },
            "404": { description: "UNKNOWN" },
        };
        const manifest = makeManifest(document);
        const { errors } = verifyOpenApiPublication({
            document,
            manifest,
            expectedReleaseLabel: manifest.releaseLabel,
            expectedSourceRevision: manifest.sourceRevision,
            referencePages: validPages,
            requireLocalizedProse: true,
        });

        for (const locale of ["pt", "es"]) {
            const prefix = `Missing ${locale} translation for GET /api/v1/me`;
            expect(errors).toContain(`${prefix} description.`);
            expect(errors).toContain(`${prefix} response 200.`);
            expect(errors).toContain(`${prefix} response 404.`);
            expect(errors).not.toContain(`${prefix} response 400.`);
        }
    });

    it("fails on stale checksum or mismatched pinned revision", () => {
        const manifest = makeManifest();
        manifest.reconciledSha256 = "0".repeat(64);
        manifest.sourceRevision = "deadbeef";

        const result = verifyOpenApiPublication({
            document: MINI_DOC,
            manifest,
            expectedReleaseLabel: "0.1.0",
            expectedSourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
            referencePages: validPages,
        });

        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes("checksum"))).toBe(true);
        expect(result.errors.some((e) => e.includes("revision"))).toBe(true);
    });

    it("fails when an operation tag or outgoing webhooks are missing, duplicated, or undocumented in any locale", () => {
        const brokenPages = [
            ...validPages.filter((p) => !(p.locale === "es" && p.filePath.includes("users"))),
            {
                locale: "pt" as const,
                filePath: "content/docs/reference/ghost.pt.mdx",
                body: `<ApiReferenceGroup tag="Ghost" locale="pt" />`,
            },
        ];

        const result = verifyOpenApiPublication({
            document: MINI_DOC,
            manifest: makeManifest(),
            expectedReleaseLabel: "0.1.0",
            expectedSourceRevision: "7f1fcc96cbf10f93fcabc3629d52612dba3a84b2",
            referencePages: brokenPages,
        });

        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes('locale "es"') && e.includes("GET /api/v1/me"))).toBe(true);
        expect(result.errors.some((e) => e.includes('unknown/stale OpenAPI tag "Ghost"'))).toBe(true);
    });
});
