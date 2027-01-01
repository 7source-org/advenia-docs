// PostToolUse hook (Edit|Write|Bash): formats what Claude changed, same as lint-staged does, and tells Claude the lint
// errors `--fix` can't solve while the change is fresh, instead of at the commit.
// A shell command doesn't say which files it wrote: they are the uncommitted files modified since this session's last run
// (the first one counts from session-start.mjs). Receives the event JSON on stdin. Never blocks: failures are ignored.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { readMark, writeMark } from "./mark.mjs";

let input = "";
for await (const chunk of process.stdin) input += chunk;

const { tool_name: tool, tool_input: toolInput = {}, tool_response: toolResponse = {}, session_id: session } = JSON.parse(input || "{}");
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

function uncommitted() {
    try {
        const args = ["ls-files", "-z", "--modified", "--others", "--exclude-standard"];
        const listed = execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
        return [...new Set(listed.split("\0").filter(Boolean))].map((file) => path.join(root, file));
    } catch {
        return [];
    }
}

const mark = readMark(session);
const candidates = tool === "Bash" ? (mark ? uncommitted() : []) : [toolResponse.filePath ?? toolInput.file_path];
// Project files only (nothing in node_modules or outside the repository)
const files = candidates.filter(
    (file) =>
        file &&
        existsSync(file) &&
        statSync(file).isFile() &&
        !path.relative(root, file).startsWith("..") &&
        !file.includes("node_modules") &&
        (tool !== "Bash" || statSync(file).mtimeMs > mark),
);

const run = (bin, args) => {
    try {
        return execFileSync(path.join(root, "node_modules", ".bin", bin), args, {
            cwd: root,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
        });
    } catch (error) {
        return error.stdout ?? "";
    }
};

// A command that touches many files (a checkout, a generator) is left to `npm run check:fix`
if (files.length && files.length <= 40) {
    const before = new Map(files.map((file) => [file, readFileSync(file, "utf8")]));
    const code = files.filter((file) => /\.(ts|tsx|mjs)$/.test(file));
    const errors = code.length ? run("eslint", ["--fix", "--quiet", "--no-warn-ignored", ...code]).trim() : "";
    run("prettier", ["--write", "--ignore-unknown", ...files]);

    const formatted = files.filter((file) => readFileSync(file, "utf8") !== before.get(file)).map((file) => path.relative(root, file));
    const notes = [
        // After an Edit or Write, Claude Code itself tells that the file changed
        tool === "Bash" && formatted.length && `Formatted after your command: ${formatted.join(", ")}`,
        errors && `Lint errors left to fix:\n${errors.slice(0, 4000)}`,
    ].filter(Boolean);
    if (notes.length) {
        console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: notes.join("\n\n") } }));
    }
}
writeMark(session);
