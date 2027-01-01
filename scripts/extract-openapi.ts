import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import {
    reconcileOpenApiContract,
    stableSerialize,
    type DiscoveredRouteHandler,
    type OpenApiDocumentLike,
} from "../src/lib/openapi/reconcile";
import { RELEASE_MANIFEST } from "../src/lib/release/manifest";

const { values } = parseArgs({
    options: {
        "source-repo": { type: "string", default: "/workspaces/advenia" },
        "out-dir": { type: "string", default: path.resolve(process.cwd(), "src/lib/openapi") },
    },
});

function walkRouteFiles(dir: string): string[] {
    if (!existsSync(dir)) return [];
    const results: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            results.push(...walkRouteFiles(full));
        } else if (entry.isFile() && entry.name === "route.ts") {
            results.push(full);
        }
    }
    return results.sort();
}

export function discoverRouteHandlers(snapshotRoot: string): DiscoveredRouteHandler[] {
    const apiRoot = path.join(snapshotRoot, "src/app/api");
    const routeFiles = walkRouteFiles(apiRoot);
    const handlers: DiscoveredRouteHandler[] = [];

    for (const fullPath of routeFiles) {
        const content = readFileSync(fullPath, "utf8");
        const relDir = "/" + path.relative(path.join(snapshotRoot, "src/app"), path.dirname(fullPath)).replace(/\\/g, "/");
        const apiPath = relDir.replace(/\[\.\.\.([^\]]+)\]/g, "{$1}").replace(/\[([^\]]+)\]/g, "{$1}");
        const relFile = path.relative(snapshotRoot, fullPath).replace(/\\/g, "/");

        const methods = new Set<string>();
        for (const match of content.matchAll(
            /export\s+(?:const|async\s+function|function)\s+(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/g,
        )) {
            if (match[1]) methods.add(match[1]);
        }
        for (const match of content.matchAll(/export\s+const\s+\{([^}]+)\}\s*=/g)) {
            const inner = match[1] ?? "";
            for (const m of inner.matchAll(/\b(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/g)) {
                if (m[1]) methods.add(m[1]);
            }
        }

        for (const method of [...methods].sort()) {
            handlers.push({ method, path: apiPath, filePath: relFile });
        }
    }

    return handlers;
}

function extractSnapshotOpenApi(
    sourceRepo: string,
    revision: string,
): {
    rawDocument: OpenApiDocumentLike;
    webhookEvents: Record<string, string>;
    discoveredRoutes: DiscoveredRouteHandler[];
} {
    if (!existsSync(sourceRepo)) {
        throw new Error(`Advenia source repository not found at "${sourceRepo}". Pass --source-repo <path>.`);
    }

    const tempDir = mkdtempSync(path.join(os.tmpdir(), "advenia-openapi-extract-"));
    try {
        // Export exact pinned revision via git archive without touching sourceRepo working tree
        const archive = execFileSync("git", ["-C", sourceRepo, "archive", revision], {
            maxBuffer: 256 * 1024 * 1024,
        });
        execFileSync("tar", ["-x", "-C", tempDir], { input: archive });

        const sourceNodeModules = path.join(sourceRepo, "node_modules");
        if (!existsSync(sourceNodeModules)) {
            throw new Error(`Expected dependencies installed at "${sourceNodeModules}". Run npm ci in the Advenia repo first.`);
        }
        symlinkSync(sourceNodeModules, path.join(tempDir, "node_modules"));

        const discoveredRoutes = discoverRouteHandlers(tempDir);

        const tsxBin = path.join(tempDir, "node_modules/.bin/tsx");
        const evalScript = `
import { generateOpenApiDocument } from "./src/lib/openapi/index";
import { WEBHOOK_EVENTS } from "./src/lib/webhooks/events";
async function run() {
    const rawDocument = await generateOpenApiDocument();
    process.stdout.write(JSON.stringify({ rawDocument, webhookEvents: WEBHOOK_EVENTS }));
}
run().catch((err) => { console.error(err); process.exit(1); });
`;
        const stdout = execFileSync(tsxBin, ["-e", evalScript], {
            cwd: tempDir,
            maxBuffer: 64 * 1024 * 1024,
            env: {
                ...process.env,
                SKIP_ENV_VALIDATION: "1",
                NODE_ENV: "production",
                NEXT_PUBLIC_APP_NAME: "Advenia",
                NEXT_PUBLIC_APP_URL: "https://advenia.example.org",
            },
            encoding: "utf8",
        });

        const parsed = JSON.parse(stdout) as {
            rawDocument: OpenApiDocumentLike;
            webhookEvents: Record<string, string>;
        };

        return {
            rawDocument: parsed.rawDocument,
            webhookEvents: parsed.webhookEvents,
            discoveredRoutes,
        };
    } finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
}

function main() {
    const sourceRepo = path.resolve(values["source-repo"]!);
    const outDir = path.resolve(values["out-dir"]!);
    const { releaseLabel, sourceRevision } = RELEASE_MANIFEST.product;

    const extracted = extractSnapshotOpenApi(sourceRepo, sourceRevision);
    const { document, manifest } = reconcileOpenApiContract({
        rawDocument: extracted.rawDocument,
        discoveredRoutes: extracted.discoveredRoutes,
        webhookEvents: extracted.webhookEvents,
        releaseLabel,
        sourceRevision,
        extractedAt: RELEASE_MANIFEST.verifiedAt,
    });

    const contractPath = path.join(outDir, "advenia-openapi.json");
    const manifestPath = path.join(outDir, "openapi-manifest.json");

    writeFileSync(contractPath, stableSerialize(document), "utf8");
    writeFileSync(manifestPath, stableSerialize(manifest), "utf8");

    console.log(
        `Extracted & reconciled Advenia OpenAPI (${releaseLabel}, rev ${sourceRevision.slice(0, 7)}): ` +
            `${manifest.operationCount} operations across ${manifest.tagCount} tags, ${manifest.webhookCount} outgoing webhooks, ` +
            `${manifest.excludedRoutes.length} documented exclusions. SHA-256: ${manifest.reconciledSha256}`,
    );
}

main();
