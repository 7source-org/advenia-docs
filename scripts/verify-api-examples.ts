import { randomBytes } from "node:crypto";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { cpSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { RELEASE_MANIFEST } from "../src/lib/release/manifest";

const SOURCE_REPO = "/workspaces/advenia";
const PINNED_REV = RELEASE_MANIFEST.product.sourceRevision;
const DB_NAME = `advenia_verify_${randomBytes(8).toString("hex")}`;
const DB_URL = `postgresql://postgres:postgres@dind:5432/${DB_NAME}`;

async function getFreePort(): Promise<number> {
    return new Promise((resolve, reject) => {
        const srv = net.createServer();
        srv.unref();
        srv.on("error", reject);
        srv.listen(0, "127.0.0.1", () => {
            const addr = srv.address();
            if (!addr || typeof addr === "string") return reject(new Error("no port"));
            const port = addr.port;
            srv.close(() => resolve(port));
        });
    });
}

function assert(cond: unknown, msg: string): asserts cond {
    if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function waitForHealth(baseUrl: string, timeoutMs = 180_000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        try {
            const r = await fetch(`${baseUrl}/api/health`);
            if (r.status === 200) return;
        } catch {
            // wait
        }
        await new Promise((r) => setTimeout(r, 300));
    }
    throw new Error(`Timed out waiting for Advenia ${PINNED_REV.slice(0, 7)} at ${baseUrl}`);
}

function guideExample(guide: string, language: string, index = 0): string {
    const snippets = ["", ".pt", ".es"].map((suffix) => {
        const file = path.join("content/docs/developers-integrations", guide + suffix + ".mdx");
        const source = readFileSync(file, "utf8");
        const snippet = source.split("```" + language + "\n")[index + 1]?.split("\n```")[0];
        assert(snippet, `Missing ${language} snippet in ${file}`);
        return language === "bash"
            ? snippet
                  .replace(/^#.*/gm, "")
                  .replace(/"description": "[^"]+"/, '"description": "Calendar sync"')
                  .trim()
            : snippet;
    });
    assert(new Set(snippets).size === 1, `Localized ${language} snippets differ in ${guide}`);
    return snippets[0]!;
}

async function main() {
    const tempDir = mkdtempSync("/workspaces/.api_examples-e2e-");
    const port = await getFreePort();
    const baseUrl = `http://127.0.0.1:${port}`;
    let serverChild: ChildProcess | null = null;
    let receiverServer: http.Server | null = null;

    const appEnv: NodeJS.ProcessEnv = {
        ...process.env,
        NODE_ENV: "development",
        NEXT_PUBLIC_APP_URL: baseUrl,
        NEXT_PUBLIC_APP_NAME: "Advenia",
        DATABASE_URL: DB_URL,
        BETTER_AUTH_SECRET: "api_examples-verification-secret-at-least-32-chars-long",
        BETTER_AUTH_URL: baseUrl,
        AUTH_ADMIN_EMAILS: "inst.admin@esperanca.example",
        STORAGE_S3_ENDPOINT: "http://dind:8333",
        STORAGE_S3_REGION: "us-east-1",
        STORAGE_S3_BUCKET: "advenia",
        STORAGE_S3_ACCESS_KEY_ID: "test",
        STORAGE_S3_SECRET_ACCESS_KEY: "test",
        STORAGE_S3_FORCE_PATH_STYLE: "true",
        EMAIL_TRANSPORT: "smtp",
        SMTP_HOST: "dind",
        SMTP_PORT: "1025",
        EMAIL_FROM: "Advenia <no-reply@esperanca.example>",
        JOBS_WORKER_ENABLED: "true",
        WEBHOOKS_ALLOW_LOCAL_URLS: "true",
        RATE_LIMIT_ENABLED: "false",
    };

    try {
        console.log(`1. Creating isolated database ${DB_NAME}...`);
        execFileSync("docker", ["exec", "advenia-postgres-1", "psql", "-U", "postgres", "-c", `CREATE DATABASE ${DB_NAME};`]);

        console.log(`2. Extracting pinned Advenia snapshot (${PINNED_REV.slice(0, 7)}) to ${tempDir}...`);
        const archive = execFileSync("git", ["-C", SOURCE_REPO, "archive", PINNED_REV], { maxBuffer: 256 * 1024 * 1024 });
        execFileSync("tar", ["-x", "-C", tempDir], { input: archive });

        // Hard-link node_modules on the same ext4 filesystem (0 extra disk, zero symlinks outside project root)
        // and copy @prisma cleanly so `prisma generate` builds the exact pinned revision client without touching /workspaces/advenia.
        const srcNm = path.join(SOURCE_REPO, "node_modules");
        const dstNm = path.join(tempDir, "node_modules");
        execFileSync("cp", ["-al", srcNm, dstNm]);
        rmSync(path.join(dstNm, ".prisma"), { recursive: true, force: true });
        rmSync(path.join(dstNm, "@prisma"), { recursive: true, force: true });
        cpSync(path.join(srcNm, "@prisma"), path.join(dstNm, "@prisma"), { recursive: true });

        console.log("3. Generating the pinned Prisma client and running migrations...");
        execFileSync(path.join(tempDir, "node_modules/.bin/prisma"), ["generate"], {
            cwd: tempDir,
            env: appEnv,
            stdio: "pipe",
        });
        execFileSync(path.join(tempDir, "node_modules/.bin/prisma"), ["migrate", "deploy"], {
            cwd: tempDir,
            env: appEnv,
            stdio: "pipe",
        });

        console.log("4. Seeding representative users, Churches, Service, and API keys via the pinned app services...");
        const seedScript = path.join(tempDir, "_seed_api_examples.ts");
        writeFileSync(
            seedScript,
            `
import { auth } from "./src/lib/auth";
import { db } from "./src/lib/db";

async function run() {
    const instAdmin = await auth.api.signUpEmail({
        body: { name: "Carlos Admin", email: "inst.admin@esperanca.example", password: "Password123!" },
    });
    const churchAdmin = await auth.api.signUpEmail({
        body: { name: "Daniela Mendes", email: "daniela.mendes@esperanca.example", password: "Password123!" },
    });
    const member = await auth.api.signUpEmail({
        body: { name: "Tiago Nunes", email: "tiago.nunes@esperanca.example", password: "Password123!" },
    });

    const esperanca = await db.church.create({
        data: {
            name: "Esperança Central Church",
            slug: "esperanca-central",
            country: "BR",
            defaultLanguage: "en",
            timeZone: "America/Sao_Paulo",
        },
    });
    const otherChurch = await db.church.create({
        data: {
            name: "Other Church",
            slug: "other-church",
            country: "BR",
            defaultLanguage: "en",
            timeZone: "America/Sao_Paulo",
        },
    });

    const danielaPerson = await db.person.findFirstOrThrow({ where: { userId: churchAdmin.user.id } });
    const tiagoPerson = await db.person.findFirstOrThrow({ where: { userId: member.user.id } });

    await db.link.create({
        data: { churchId: esperanca.id, personId: danielaPerson.id, churchAdministrator: true, active: true },
    });
    await db.link.create({
        data: { churchId: esperanca.id, personId: tiagoPerson.id, churchAdministrator: false, active: true },
    });

    await db.service.create({
        data: {
            churchId: esperanca.id,
            name: "Sabbath Morning Service",
            localDate: "2026-06-13",
            startTime: "09:00",
            endTime: "11:30",
            endsNextDay: false,
            startsAt: new Date("2026-06-13T12:00:00.000Z"),
            endsAt: new Date("2026-06-13T14:30:00.000Z"),
            timeZone: "America/Sao_Paulo",
        },
    });

    const readKey = await auth.api.createApiKey({
        body: { name: "Website read key", userId: churchAdmin.user.id, expiresIn: 90 * 24 * 3600, permissions: { api: ["read"] } },
    });
    const writeKey = await auth.api.createApiKey({
        body: { name: "Integration write key", userId: churchAdmin.user.id, expiresIn: 90 * 24 * 3600, permissions: { api: ["read", "write"] } },
    });
    const memberReadKey = await auth.api.createApiKey({
        body: { name: "Member read key", userId: member.user.id, expiresIn: 30 * 24 * 3600, permissions: { api: ["read"] } },
    });

    process.stdout.write(JSON.stringify({
        esperancaId: esperanca.id,
        otherChurchId: otherChurch.id,
        readKey: readKey.key,
        writeKey: writeKey.key,
        memberReadKey: memberReadKey.key,
        instAdminId: instAdmin.user.id,
    }));
}
run().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
`,
            "utf8",
        );

        const seedOut = execFileSync(path.join(tempDir, "node_modules/.bin/tsx"), [seedScript], {
            cwd: tempDir,
            env: appEnv,
            encoding: "utf8",
        });
        const seeded = JSON.parse(seedOut.trim().split("\n").at(-1)!) as {
            esperancaId: string;
            otherChurchId: string;
            readKey: string;
            writeKey: string;
            memberReadKey: string;
        };
        console.log("   Seeded Esperança Central:", seeded.esperancaId);

        console.log(`5. Starting Advenia ${PINNED_REV.slice(0, 7)} dev server on ${baseUrl}...`);
        serverChild = spawn(path.join(tempDir, "node_modules/.bin/next"), ["dev", "-H", "127.0.0.1", "-p", String(port)], {
            cwd: tempDir,
            env: appEnv,
            stdio: ["ignore", "pipe", "pipe"],
            detached: true,
        });
        let stderr = "";
        let stdout = "";
        serverChild.stderr?.on("data", (d) => {
            stderr += String(d);
        });
        serverChild.stdout?.on("data", (d) => {
            stdout += String(d);
        });
        try {
            await waitForHealth(baseUrl);
        } catch (err) {
            console.error("Server stdout:\n", stdout.slice(-2000));
            console.error("Server stderr:\n", stderr.slice(-2000));
            throw err;
        }
        console.log("   Server healthy!");

        const exampleEnv: NodeJS.ProcessEnv = {
            ...process.env,
            ADVENIA_URL: baseUrl,
            ADVENIA_API_KEY: seeded.readKey,
            ADVENIA_WRITE_API_KEY: seeded.writeKey,
            ADVENIA_MEMBER_API_KEY: seeded.memberReadKey,
            ADVENIA_CHURCH_ID: seeded.esperancaId,
            ADVENIA_OTHER_CHURCH_ID: seeded.otherChurchId,
            ADVENIA_MONTH: "2026-06",
        };

        // --- A. Test cURL examples ---
        console.log("6. Testing cURL examples...");
        const basics = "api-basics-and-keys";
        const runShell = (code: string, env = exampleEnv) => execFileSync("bash", ["-eu", "-c", code], { env, encoding: "utf8" }).trim();
        const meCurl = JSON.parse(runShell(guideExample(basics, "bash", 1)));
        assert(meCurl.email === "daniela.mendes@esperanca.example" && meCurl.authenticatedVia === "apiKey", "cURL /me");
        assert(JSON.stringify(meCurl.scopes) === JSON.stringify(["read"]), "cURL /me read scope");

        const [contexts, services] = guideExample(basics, "bash", 3).split(/\n{2,}/);
        const contextsCurl = JSON.parse(runShell(contexts!));
        assert(
            contextsCurl.data.some((c: { id: string }) => c.id === seeded.esperancaId),
            "cURL church-contexts",
        );

        const servicesCurl = JSON.parse(runShell(services!));
        assert(servicesCurl.month === "2026-06" && servicesCurl.pagination.total === 1, "cURL services 2026-06");

        const emptyResult = runShell(guideExample("authentication-permissions-and-errors", "bash"));
        assert(emptyResult.endsWith("HTTP 200"), "cURL empty month status");
        const emptyCurl = JSON.parse(emptyResult.split("\nHTTP ")[0]!);
        assert(emptyCurl.data.length === 0 && emptyCurl.pagination.total === 0, "cURL valid empty list");

        for (const [language, extension] of [
            ["js", "mjs"],
            ["ts", "mts"],
            ["python", "py"],
        ] as const) {
            for (const [index, expected] of ["apiKey", "2026-06: 1"].entries()) {
                const file = path.join(tempDir, `_example.${extension}`);
                writeFileSync(file, guideExample(basics, language, index));
                const output = execFileSync(language === "python" ? "python3" : "node", [file], { env: exampleEnv, encoding: "utf8" });
                assert(output.includes(expected), `${language} profile or monthly Services example`);
            }
        }

        // --- B. Test JavaScript (Node 24) examples ---
        console.log("7. Testing JavaScript examples...");
        const jsFile = path.join(tempDir, "_test_js.mjs");
        writeFileSync(
            jsFile,
            `
${guideExample("authentication-permissions-and-errors", "js")}
const r1 = await classifyServicesCall(process.env.ADVENIA_URL, process.env.ADVENIA_CHURCH_ID, "2026-06", "sk_invalid_123");
const r2 = await classifyServicesCall(process.env.ADVENIA_URL, process.env.ADVENIA_CHURCH_ID, "2026-06", process.env.ADVENIA_MEMBER_API_KEY);
const r3 = await classifyServicesCall(process.env.ADVENIA_URL, process.env.ADVENIA_OTHER_CHURCH_ID, "2026-06", process.env.ADVENIA_API_KEY);
const r4 = await classifyServicesCall(process.env.ADVENIA_URL, process.env.ADVENIA_CHURCH_ID, "2030-01", process.env.ADVENIA_API_KEY);
const r5 = await classifyServicesCall(process.env.ADVENIA_URL, process.env.ADVENIA_CHURCH_ID, "2026-06", process.env.ADVENIA_API_KEY);
console.log(JSON.stringify({ r1, r2, r3, r4, r5 }));
`,
        );
        const jsRes = JSON.parse(execFileSync("node", [jsFile], { env: exampleEnv, encoding: "utf8" }));
        assert(jsRes.r1.outcome === "invalid_credentials" && jsRes.r1.code === "UNAUTHORIZED", "JS 401");
        assert(jsRes.r2.outcome === "insufficient_permissions" && jsRes.r2.code === "FORBIDDEN", "JS 403");
        assert(jsRes.r3.outcome === "church_out_of_reach" && jsRes.r3.code === "CHURCH_NOT_FOUND", "JS 404");
        assert(jsRes.r4.outcome === "valid_empty_list" && jsRes.r4.total === 0, "JS empty 200");
        assert(jsRes.r5.outcome === "services_loaded" && jsRes.r5.total === 1, "JS loaded 200");

        // --- C. Test TypeScript examples ---
        console.log("8. Testing TypeScript examples...");
        const tsFile = path.join(tempDir, "_test_ts.ts");
        writeFileSync(
            tsFile,
            `
${guideExample("authentication-permissions-and-errors", "ts")}
async function run() {
    const out = {
        r1: await fetchServicesSafely(process.env.ADVENIA_URL!, process.env.ADVENIA_CHURCH_ID!, "2026-06", "sk_bad"),
        r2: await fetchServicesSafely(process.env.ADVENIA_URL!, process.env.ADVENIA_CHURCH_ID!, "2026-06", process.env.ADVENIA_MEMBER_API_KEY!),
        r3: await fetchServicesSafely(process.env.ADVENIA_URL!, process.env.ADVENIA_CHURCH_ID!, "2030-01", process.env.ADVENIA_API_KEY!),
        r4: await fetchServicesSafely(process.env.ADVENIA_URL!, process.env.ADVENIA_CHURCH_ID!, "2026-06", process.env.ADVENIA_API_KEY!),
    };
    console.log(JSON.stringify(out));
}
void run();
`,
        );
        const tsRes = JSON.parse(execFileSync(path.resolve("node_modules/.bin/tsx"), [tsFile], { env: exampleEnv, encoding: "utf8" }));
        assert(tsRes.r1.outcome === "invalid_credentials", "TS 401");
        assert(tsRes.r2.outcome === "insufficient_permissions", "TS 403");
        assert(tsRes.r3.outcome === "valid_empty_list", "TS empty");
        assert(tsRes.r4.outcome === "services_loaded", "TS loaded");

        // --- D. Test Python examples ---
        console.log("9. Testing Python examples...");
        const pyFile = path.join(tempDir, "_test_py.py");
        writeFileSync(
            pyFile,
            `
import os
${guideExample("authentication-permissions-and-errors", "python")}
print(json.dumps({
    "r1": classify_services_call(os.environ["ADVENIA_URL"], os.environ["ADVENIA_CHURCH_ID"], "2026-06", "sk_bad"),
    "r2": classify_services_call(os.environ["ADVENIA_URL"], os.environ["ADVENIA_CHURCH_ID"], "2026-06", os.environ["ADVENIA_MEMBER_API_KEY"]),
    "r3": classify_services_call(os.environ["ADVENIA_URL"], os.environ["ADVENIA_OTHER_CHURCH_ID"], "2026-06", os.environ["ADVENIA_API_KEY"]),
    "r4": classify_services_call(os.environ["ADVENIA_URL"], os.environ["ADVENIA_CHURCH_ID"], "2030-01", os.environ["ADVENIA_API_KEY"]),
    "r5": classify_services_call(os.environ["ADVENIA_URL"], os.environ["ADVENIA_CHURCH_ID"], "2026-06", os.environ["ADVENIA_API_KEY"]),
}))
`,
        );
        const pyRes = JSON.parse(execFileSync("python3", [pyFile], { env: exampleEnv, encoding: "utf8" }));
        assert(pyRes.r1.outcome === "invalid_credentials" && pyRes.r1.code === "UNAUTHORIZED", "Py 401");
        assert(pyRes.r2.outcome === "insufficient_permissions" && pyRes.r2.code === "FORBIDDEN", "Py 403");
        assert(pyRes.r3.outcome === "church_out_of_reach" && pyRes.r3.code === "CHURCH_NOT_FOUND", "Py 404");
        assert(pyRes.r4.outcome === "valid_empty_list" && pyRes.r4.total === 0, "Py empty 200");
        assert(pyRes.r5.outcome === "services_loaded" && pyRes.r5.total === 1, "Py loaded 200");

        // --- E. Verify read-only key fails on write with 403 INSUFFICIENT_SCOPE ---
        const scopeRes = await fetch(`${baseUrl}/api/v1/churches/${seeded.esperancaId}/webhooks`, {
            method: "POST",
            headers: { "x-api-key": seeded.readKey, "Content-Type": "application/json" },
            body: JSON.stringify({ url: "http://127.0.0.1:9999/hook", events: ["service.created"] }),
        });
        assert(scopeRes.status === 403, `Expected 403 for read-only key write, got ${scopeRes.status}`);
        const scopeBody = (await scopeRes.json()) as { error: { code: string } };
        assert(scopeBody.error.code === "INSUFFICIENT_SCOPE", `Expected INSUFFICIENT_SCOPE, got ${scopeBody.error.code}`);

        // --- F. Test real signed webhook delivery + verification across JS, TS, Python, and cURL+openssl ---
        console.log("10. Testing real signed Church webhook delivery, signature verification (JS/TS/Py/cURL), failure & redeliver...");
        const receiverPort = await getFreePort();
        const received: Array<{ headers: http.IncomingHttpHeaders; rawBody: string }> = [];
        let receiverStatus = 200;

        receiverServer = http.createServer((req, res) => {
            const chunks: Buffer[] = [];
            req.on("data", (c) => chunks.push(c));
            req.on("end", () => {
                received.push({ headers: req.headers, rawBody: Buffer.concat(chunks).toString("utf8") });
                res.statusCode = receiverStatus;
                res.end(receiverStatus === 200 ? "ok" : "simulated failure");
            });
        });
        await new Promise<void>((resolve) => receiverServer!.listen(receiverPort, "127.0.0.1", resolve));

        const createCommand = guideExample("church-webhooks", "bash").replace(
            "https://integrator.example.org",
            `http://127.0.0.1:${receiverPort}`,
        );
        const createdWh = JSON.parse(runShell(createCommand)) as { id: string; secret: string };
        assert(createdWh.secret.startsWith("whsec_"), "Webhook secret starts with whsec_");

        // Trigger real webhook.test
        const testWhRes = await fetch(`${baseUrl}/api/v1/churches/${seeded.esperancaId}/webhooks/${createdWh.id}/test`, {
            method: "POST",
            headers: { "x-api-key": seeded.writeKey },
        });
        assert(
            testWhRes.status === 202 || testWhRes.status === 204 || testWhRes.status === 200,
            `Test webhook status: ${testWhRes.status}`,
        );

        // Poll until job worker delivers the signed webhook
        const pollStart = Date.now();
        while (received.length < 1 && Date.now() - pollStart < 15_000) {
            await new Promise((r) => setTimeout(r, 200));
        }
        assert(received.length >= 1, "Did not receive live webhook.test delivery from Advenia worker");

        const liveDelivery = received[0]!;
        const whId = String(liveDelivery.headers["webhook-id"] ?? "");
        const whTs = String(liveDelivery.headers["webhook-timestamp"] ?? "");
        const whSig = String(liveDelivery.headers["webhook-signature"] ?? "");
        const whUa = String(liveDelivery.headers["user-agent"] ?? "");
        assert(whId.startsWith("evt_"), `Expected evt_ webhook-id, got ${whId}`);
        assert(whUa === "Advenia-Webhooks/1", `Expected Advenia-Webhooks/1, got ${whUa}`);

        // Verify live Advenia signature using our JS, TS, and Python verification snippets (valid + tampered)
        for (const language of ["js", "ts"]) {
            const verifyJsFile = path.join(tempDir, "_verify_wh.m" + language);
            writeFileSync(
                verifyJsFile,
                `
${guideExample("church-webhooks", language)}
const input = JSON.parse(process.argv[2]);
console.log(JSON.stringify({
    valid: verifyAdveniaWebhook(input),
    tamperedBody: verifyAdveniaWebhook({ ...input, rawBody: input.rawBody + " " }),
    wrongSecret: verifyAdveniaWebhook({ ...input, secret: "whsec_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=" }),
}));
`,
            );
            const jsVerify = JSON.parse(
                execFileSync(
                    "node",
                    [
                        verifyJsFile,
                        JSON.stringify({
                            secret: createdWh.secret,
                            id: whId,
                            timestamp: whTs,
                            rawBody: liveDelivery.rawBody,
                            signatureHeader: whSig,
                        }),
                    ],
                    { encoding: "utf8" },
                ),
            );
            assert(
                jsVerify.valid === true && jsVerify.tamperedBody === false && jsVerify.wrongSecret === false,
                `${language} webhook verify`,
            );
        }

        const verifyPyFile = path.join(tempDir, "_verify_wh.py");
        writeFileSync(
            verifyPyFile,
            `
import json, sys
${guideExample("church-webhooks", "python")}
inp = json.loads(sys.argv[1])
print(json.dumps({
    "valid": verify_advenia_webhook(inp["secret"], inp["id"], inp["timestamp"], inp["rawBody"].encode("utf-8"), inp["signatureHeader"]),
    "tampered": verify_advenia_webhook(inp["secret"], inp["id"], inp["timestamp"], (inp["rawBody"] + " ").encode("utf-8"), inp["signatureHeader"]),
}))
`,
        );
        const pyVerify = JSON.parse(
            execFileSync(
                "python3",
                [
                    verifyPyFile,
                    JSON.stringify({
                        secret: createdWh.secret,
                        id: whId,
                        timestamp: whTs,
                        rawBody: liveDelivery.rawBody,
                        signatureHeader: whSig,
                    }),
                ],
                { encoding: "utf8" },
            ),
        );
        assert(pyVerify.valid === true && pyVerify.tampered === false, "Python webhook verify");

        // Verify cURL + openssl signing command matches our verifier!
        const signing = guideExample("church-webhooks", "bash", 1)
            .split("\n")
            .filter((line) => line.startsWith("KEY_HEX=") || line.startsWith("SIG="))
            .join("\n");
        const curlSignOut = runShell(signing + '\nprintf %s "$SIG"', {
            ...exampleEnv,
            ADVENIA_WEBHOOK_SECRET: createdWh.secret,
            WEBHOOK_EVENT_ID: whId,
            WEBHOOK_TS: whTs,
            RAW_BODY: liveDelivery.rawBody,
        });
        assert(curlSignOut === whSig, `cURL openssl signature mismatch: ${curlSignOut} !== ${whSig}`);

        // Inspect deliveries history -> succeeded
        const deliveriesRes = await fetch(
            `${baseUrl}/api/v1/churches/${seeded.esperancaId}/webhooks/${createdWh.id}/deliveries?page=1&pageSize=10`,
            { headers: { "x-api-key": seeded.readKey } },
        );
        const deliveriesBody = (await deliveriesRes.json()) as {
            data: Array<{ id: string; status: string; responseStatus: number | null; lastError: string | null }>;
        };
        assert(
            deliveriesBody.data[0]?.status === "succeeded" && deliveriesBody.data[0]?.responseStatus === 200,
            "Delivery succeeded in history",
        );

        // Simulate receiver 500 failure, verify error captured, then fix receiver and redeliver!
        receiverStatus = 500;
        await fetch(`${baseUrl}/api/v1/churches/${seeded.esperancaId}/webhooks/${createdWh.id}/test`, {
            method: "POST",
            headers: { "x-api-key": seeded.writeKey },
        });
        const failPollStart = Date.now();
        while (received.length < 2 && Date.now() - failPollStart < 15_000) {
            await new Promise((r) => setTimeout(r, 200));
        }
        await new Promise((r) => setTimeout(r, 500));
        const failDeliveries = (await (
            await fetch(`${baseUrl}/api/v1/churches/${seeded.esperancaId}/webhooks/${createdWh.id}/deliveries?page=1&pageSize=10`, {
                headers: { "x-api-key": seeded.readKey },
            })
        ).json()) as { data: Array<{ id: string; status: string; responseStatus: number | null; lastError: string | null }> };
        const failedRow = failDeliveries.data[0]!;
        assert(
            failedRow.responseStatus === 500 && (failedRow.lastError ?? "").includes("HTTP 500"),
            "Failure diagnostic captured HTTP 500",
        );

        // Fix receiver and redeliver
        receiverStatus = 200;
        const redeliverRes = await fetch(
            `${baseUrl}/api/v1/churches/${seeded.esperancaId}/webhooks/${createdWh.id}/deliveries/${failedRow.id}/redeliver`,
            { method: "POST", headers: { "x-api-key": seeded.writeKey } },
        );
        assert(redeliverRes.status === 202 || redeliverRes.status === 204 || redeliverRes.status === 200, "Redeliver accepted");

        const redelStart = Date.now();
        let recovered = false;
        while (Date.now() - redelStart < 15_000) {
            const after = (await (
                await fetch(`${baseUrl}/api/v1/churches/${seeded.esperancaId}/webhooks/${createdWh.id}/deliveries?page=1&pageSize=10`, {
                    headers: { "x-api-key": seeded.readKey },
                })
            ).json()) as { data: Array<{ id: string; status: string; responseStatus: number | null }> };
            const row = after.data.find((d) => d.id === failedRow.id);
            if (row?.status === "succeeded" && row.responseStatus === 200) {
                recovered = true;
                break;
            }
            await new Promise((r) => setTimeout(r, 250));
        }
        assert(recovered, "Redelivered webhook recovered to succeeded");

        console.log(`Verified cURL, JS, TS, Python and webhook examples against Advenia ${PINNED_REV.slice(0, 7)}.`);
        if (stderr.includes("FATAL")) console.warn("Server stderr excerpt:", stderr.slice(-400));
    } finally {
        if (receiverServer) {
            await new Promise<void>((resolve) => receiverServer!.close(() => resolve()));
        }
        if (serverChild?.pid) {
            try {
                process.kill(-serverChild.pid, "SIGTERM");
            } catch {
                // ignore
            }
            await new Promise((r) => setTimeout(r, 1000));
            try {
                process.kill(-serverChild.pid, "SIGKILL");
            } catch {
                // ignore
            }
        }
        rmSync(tempDir, { recursive: true, force: true });
        try {
            execFileSync("docker", [
                "exec",
                "advenia-postgres-1",
                "psql",
                "-U",
                "postgres",
                "-c",
                `DROP DATABASE IF EXISTS ${DB_NAME} WITH (FORCE);`,
            ]);
        } catch {
            // ignore cleanup error
        }
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
