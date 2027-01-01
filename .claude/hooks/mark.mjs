// When format.mjs last looked at the files, one mark per session: several sessions may work in this repository.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const folder = path.join(tmpdir(), "advenia-docs-claude-hooks");
const markOf = (session) => path.join(folder, `${String(session ?? "unknown").replace(/[^\w-]/g, "")}.mark`);

/** Milliseconds, or 0 when the session has no mark yet. */
export function readMark(session) {
    try {
        return Number(readFileSync(markOf(session), "utf8")) || 0;
    } catch {
        return 0;
    }
}

export function writeMark(session) {
    mkdirSync(folder, { recursive: true });
    writeFileSync(markOf(session), String(Date.now()));
}
