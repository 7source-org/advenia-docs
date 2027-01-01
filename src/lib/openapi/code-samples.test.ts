import { describe, expect, it } from "vitest";
import { createAdveniaCodeUsageRegistry, REQUIRED_CODE_SAMPLE_LANGUAGES } from "./code-samples";

describe("createAdveniaCodeUsageRegistry", () => {
    it("registers exactly curl, js, ts, and python generators in order", () => {
        const registry = createAdveniaCodeUsageRegistry();
        const entries = [...registry.map().entries()];

        expect(entries.map(([id]) => id)).toEqual([...REQUIRED_CODE_SAMPLE_LANGUAGES]);
        expect(entries.map(([, gen]) => gen.label)).toEqual(["cURL", "JavaScript", "TypeScript", "Python"]);
    });

    it("generates copyable examples with safe environment-variable API key placeholders and typed TypeScript", () => {
        const registry = createAdveniaCodeUsageRegistry();
        const sampleRequest = {
            url: "https://advenia.example.org/api/v1/churches/chu_esperanca_central/services?month=2026-06",
            method: "get" as const,
            path: { id: { value: "chu_esperanca_central" } },
            query: { month: { values: ["2026-06"] } },
            header: { "x-api-key": { value: "string" } },
            cookie: { "better-auth.session_token": { value: "string" } },
        };

        const context = { mediaAdapters: {}, custom: undefined };
        const outputs = Object.fromEntries(
            [...registry.map().entries()].map(([id, generator]) => [id, generator.generate(sampleRequest, context)]),
        );

        expect(outputs.curl).toContain("https://advenia.example.org/api/v1/churches/chu_esperanca_central/services?month=2026-06");
        expect(outputs.curl).toContain("x-api-key: $ADVENIA_API_KEY");
        expect(outputs.curl).not.toContain("better-auth.session_token");

        expect(outputs.js).toContain("process.env.ADVENIA_API_KEY");
        expect(outputs.js).toContain("fetch(");
        expect(outputs.js).not.toContain("better-auth.session_token");

        expect(outputs.ts).toContain("process.env.ADVENIA_API_KEY");
        expect(outputs.ts).toContain("HeadersInit");
        expect(outputs.ts).toContain("Promise<");
        expect(outputs.ts).not.toContain("better-auth.session_token");

        expect(outputs.python).toContain('os.environ["ADVENIA_API_KEY"]');
        expect(outputs.python).toContain("requests.request(");
        expect(outputs.python).not.toContain("better-auth.session_token");
    });

    it("includes JSON request body serialization across all four languages for write operations", () => {
        const registry = createAdveniaCodeUsageRegistry();
        const sampleRequest = {
            url: "https://advenia.example.org/api/v1/churches/chu_esperanca_central/webhooks",
            method: "post" as const,
            path: { id: { value: "chu_esperanca_central" } },
            query: {},
            header: { "x-api-key": { value: "sk_example" } },
            cookie: {},
            bodyMediaType: "application/json" as const,
            body: {
                url: "https://integrator.example.org/webhooks/advenia",
                events: ["service.created"],
            },
        };

        const context = { mediaAdapters: {}, custom: undefined };
        for (const [id, generator] of registry.map().entries()) {
            const code = generator.generate(sampleRequest, context);
            expect(code, `Generator ${id} should include POST method`).toMatch(/POST/);
            expect(code, `Generator ${id} should include JSON payload field`).toContain("service.created");
        }
    });
});
