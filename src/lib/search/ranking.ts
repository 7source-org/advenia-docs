import type { RouteLocale } from "@/lib/i18n/config";
import { DOCS_CONTENT } from "@/lib/docs/content";

interface RankableResult {
    type: string;
    content: string;
    url: string;
}

/** Everyday words for the guides that solve an everyday task. They are the same words as in the documentation home. */
export function getTaskLabels(pageId: string, locale: RouteLocale): string[] {
    const { hub, taskGroups } = DOCS_CONTENT[locale];
    const starts = hub.starts.map(({ title, pageId: target }) => ({ label: title, pageId: target }));
    return [...starts, ...taskGroups.flatMap(({ tasks }) => tasks)].filter((task) => task.pageId === pageId).map(({ label }) => label);
}

const FILLER_WORDS = new Set(
    "a an and as at con da das de del do dos e el em en for how i in la las los me meu mi minha my na no o of on os para por que se the to um uma un una y".split(
        " ",
    ),
);

function toPlainWords(text: string): string[] {
    return text
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean);
}

/** Cuts the ending, so "trocar" also meets "troca" and "travel" also meets "traveling". */
function toStem(word: string): string {
    if (word.length > 5) return word.slice(0, Math.max(4, word.length - 2));
    return word.length > 4 ? word.slice(0, 4) : word;
}

const TITLE_START = 7;
const TITLE_MATCH = 5;
const TASK_MATCH = 4;
const REFERENCE_PENALTY = 4;

/**
 * Puts first the guides whose title or everyday task has the words of the query, and API pages after guides.
 * Each page keeps its own matches below it, and equal pages keep the order of the search engine.
 */
export function rankResults<Result extends RankableResult>(
    query: string,
    results: readonly Result[],
    tasksByUrl: ReadonlyMap<string, readonly string[]>,
    isReference: (url: string) => boolean,
): Result[] {
    const stems = toPlainWords(query)
        .filter((word) => !FILLER_WORDS.has(word))
        .map(toStem);
    const groups: Array<{ score: number; results: Result[] }> = [];

    for (const result of results) {
        if (result.type !== "page" && groups.length > 0) {
            groups.at(-1)!.results.push(result);
            continue;
        }
        const title = toPlainWords(result.content);
        const task = toPlainWords((tasksByUrl.get(result.url) ?? []).join(" "));
        const matches = (words: string[], stem: string) => words.some((word) => word.startsWith(stem));
        const scoreOf = (stem: string) => {
            if (title[0]?.startsWith(stem)) return TITLE_START;
            if (matches(title, stem)) return TITLE_MATCH;
            return matches(task, stem) ? TASK_MATCH : 0;
        };
        const score = stems.reduce((sum, stem) => sum + scoreOf(stem), isReference(result.url) ? -REFERENCE_PENALTY : 0);
        groups.push({ score, results: [result] });
    }

    return groups.sort((a, b) => b.score - a.score).flatMap((group) => group.results);
}
