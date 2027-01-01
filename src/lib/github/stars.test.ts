import { afterEach, describe, expect, it, vi } from "vitest";
import { readStarCount } from "./stars";

function respondWith(response: Response | Error) {
    vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
            if (response instanceof Error) throw response;
            return response;
        }),
    );
}

afterEach(() => vi.unstubAllGlobals());

describe("readStarCount", () => {
    it("returns the number GitHub reports, including zero", async () => {
        respondWith(Response.json({ stargazers_count: 0 }));
        await expect(readStarCount()).resolves.toBe(0);
    });

    it.each([
        ["GitHub refuses the request", new Response("rate limited", { status: 403 })],
        ["the network fails", new Error("offline")],
        ["the answer has no count", Response.json({ message: "moved" })],
    ])("returns null when %s", async (_, response) => {
        respondWith(response);
        await expect(readStarCount()).resolves.toBeNull();
    });
});
