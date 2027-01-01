import { parseArgs } from "node:util";
import { waitForSite } from "../src/lib/verification/http-checks";
import { deploymentHeaders } from "./deployment-context";
import { verifyInBrowser } from "./site/browser";
import { verifyPages } from "./site/pages";
import { startLocalSite } from "./site/server";

/** Checks the finished site: the local production build, or a deployment with --base-url. */
async function main() {
    const { values } = parseArgs({
        options: { "base-url": { type: "string" } },
    });
    const local = values["base-url"] ? null : await startLocalSite();
    const baseUrl = local?.baseUrl ?? new URL(values["base-url"]!).origin;
    try {
        const site = { baseUrl, headers: deploymentHeaders(baseUrl) };
        await waitForSite(site);
        const results = await Promise.allSettled([verifyPages(site), verifyInBrowser(baseUrl)]);
        for (const result of results) {
            if (result.status === "fulfilled") console.log(result.value);
            else console.error(result.reason instanceof Error ? result.reason.message : result.reason);
        }
        if (results.some(({ status }) => status === "rejected")) process.exitCode = 1;
        else console.log(`Site check passed for ${baseUrl}.`);
    } finally {
        await local?.stop();
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
