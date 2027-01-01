import { readFileSync, writeFileSync } from "node:fs";
import { computeCanonicalSourceHash } from "../src/lib/editorial/parity";
import { loadWorkspaceEditorialDocuments } from "../src/lib/editorial/workspace";

/** Run after changing an English guide and its translations together. It marks the translations as current. */
const pages = loadWorkspaceEditorialDocuments("content/docs");
const hashes = new Map(pages.filter((page) => page.locale === "en").map((page) => [page.pageId, computeCanonicalSourceHash(page)]));

for (const page of pages.filter((candidate) => candidate.locale !== "en")) {
    const hash = hashes.get(page.pageId);
    if (!hash || hash === page.sourceHash) continue;
    const text = readFileSync(page.filePath, "utf8");
    writeFileSync(page.filePath, text.replace(/^sourceHash: .*$/m, `sourceHash: "${hash}"`));
    console.log(page.filePath);
}
