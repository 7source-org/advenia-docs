import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { generateDocs, compareDocs } from "../src/lib/docs/machine";
import { ROUTE_LOCALES } from "../src/lib/i18n/config";

function publishedFiles() {
    const files = new Map<string, string>();
    for (const locale of ROUTE_LOCALES) {
        const directory = join("public", locale, "markdown");
        const documents = existsSync(directory) ? readdirSync(directory).filter((name) => name.endsWith(".md")) : [];
        for (const name of ["llms.txt", "llms-full.txt", ...documents.map((name) => "markdown/" + name)]) {
            const path = `${locale}/${name}`;
            const file = join("public", path);
            if (existsSync(file)) files.set(path, readFileSync(file, "utf8"));
        }
    }
    return files;
}

const existing = publishedFiles();
if (process.argv.includes("--write") || (!existing.size && process.argv.includes("--initialize"))) {
    const generated = generateDocs();
    for (const [path, text] of generated) {
        const file = join("public", path);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, text);
    }
    for (const path of existing.keys()) if (!generated.has(path)) unlinkSync(join("public", path));
}
const published = publishedFiles();
const mismatches = compareDocs(published);
if (mismatches.length) throw new Error("Run npm run generate:docs to refresh missing, extra or stale files: " + mismatches.join(", "));
console.log("Verified " + published.size + " machine-readable Docs files.");
