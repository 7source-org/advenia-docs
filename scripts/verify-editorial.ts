import { runWorkspaceEditorialChecks } from "../src/lib/editorial/workspace";

const result = runWorkspaceEditorialChecks(process.cwd());

if (!result.valid) {
    console.error("Editorial governance check failed:");
    for (const err of result.errors) {
        console.error(`  - ${err}`);
    }
    process.exit(1);
}

console.log(
    `Editorial governance passed: ${result.checkedPages} public localized pages, ${result.checkedScreenshots} verified screenshots, release "${result.releaseLabel}".`,
);
