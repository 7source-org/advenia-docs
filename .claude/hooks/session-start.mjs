// SessionStart hook: sets the mark format.mjs counts from.
import { readMark, writeMark } from "./mark.mjs";

let input = "";
for await (const chunk of process.stdin) input += chunk;
const { session_id: session } = JSON.parse(input || "{}");

// Also runs on resume and after a compaction: keep the mark of a session under way
if (!readMark(session)) writeMark(session);
