import { afterEach, describe, expect, it, vi } from "vitest";
import { waitForSite } from "./http-checks";

const SITE = { baseUrl: "https://site.test" };

function answerWith(...answers: Array<() => Response>) {
    const fetchMock = vi.fn(async () => (answers.length > 1 ? answers.shift()! : answers[0])());
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
}

const waitingPage = () => new Response("<!DOCTYPE html>", { headers: { "content-type": "text/html; charset=utf-8" } });
const notFound = () => new Response("DEPLOYMENT_NOT_FOUND", { status: 404, headers: { "content-type": "text/plain" } });
const robots = () => new Response("User-Agent: *", { headers: { "content-type": "text/plain; charset=utf-8" } });

describe("waitForSite", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("waits while the host answers with its own pages", async () => {
        const fetchMock = answerWith(notFound, waitingPage, robots);
        await waitForSite(SITE, { intervalMs: 1 });
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it("fails when the site never answers", async () => {
        answerWith(waitingPage);
        await expect(waitForSite(SITE, { timeoutMs: 20, intervalMs: 1 })).rejects.toThrow("did not serve the site");
    });
});
