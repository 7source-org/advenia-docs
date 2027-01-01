import { toLanguageTag, type RouteLocale } from "@/lib/i18n/config";

export const DOCS_CORRECTION_TEMPLATE = "docs-correction.yml";
export const DEFAULT_DOCS_REPO_URL = "https://github.com/7source-org/advenia-docs";

export interface GitHubCorrectionUrlInput {
    pageId: string;
    pageUrl: string;
    locale: RouteLocale;
    pageTitle?: string;
    repoUrl?: string;
}

export interface ParsedGitHubCorrectionUrl {
    template: string;
    pageId: string;
    pageUrl: string;
    language: string;
    title: string;
}

export function getDocsRepositoryUrl(): string {
    const configured = process.env.NEXT_PUBLIC_DOCS_REPO_URL?.trim();
    return (configured && configured.length > 0 ? configured : DEFAULT_DOCS_REPO_URL).replace(/\/+$/, "");
}

export function buildGitHubCorrectionUrl(input: GitHubCorrectionUrlInput): string {
    const repoBase = (input.repoUrl ?? getDocsRepositoryUrl()).replace(/\/+$/, "");
    let parsedRepo: URL;
    try {
        parsedRepo = new URL(repoBase);
    } catch {
        throw new Error(`Invalid docs repository URL: ${repoBase}`);
    }

    if (parsedRepo.protocol !== "https:") {
        throw new Error(`Docs repository URL must use HTTPS: ${repoBase}`);
    }

    const languageTag = toLanguageTag(input.locale);
    const issueUrl = new URL(`${repoBase}/issues/new`);
    issueUrl.searchParams.set("template", DOCS_CORRECTION_TEMPLATE);
    issueUrl.searchParams.set("page_id", input.pageId);
    issueUrl.searchParams.set("page_url", input.pageUrl);
    issueUrl.searchParams.set("language", languageTag);
    if (input.pageTitle && input.pageTitle.trim().length > 0) {
        issueUrl.searchParams.set("title", `[Docs][${languageTag}] ${input.pageTitle.trim()}`);
    }

    return issueUrl.toString();
}

export function parseGitHubCorrectionUrl(href: string): ParsedGitHubCorrectionUrl | null {
    let parsed: URL;
    try {
        parsed = new URL(href);
    } catch {
        return null;
    }

    if (parsed.protocol !== "https:" || !parsed.pathname.endsWith("/issues/new")) {
        return null;
    }

    const template = parsed.searchParams.get("template");
    const pageId = parsed.searchParams.get("page_id");
    const pageUrl = parsed.searchParams.get("page_url");
    const language = parsed.searchParams.get("language");
    const title = parsed.searchParams.get("title") ?? "";

    if (!template || !pageId || !pageUrl || !language) {
        return null;
    }

    return {
        template,
        pageId,
        pageUrl,
        language,
        title,
    };
}

export function isDocsCorrectionIssueUrl(href: string, repoUrl: string = getDocsRepositoryUrl()): boolean {
    const cleanRepo = repoUrl.replace(/\/+$/, "");
    if (!href.startsWith(`${cleanRepo}/issues/new?`)) {
        return false;
    }
    const parsed = parseGitHubCorrectionUrl(href);
    return parsed !== null && parsed.template === DOCS_CORRECTION_TEMPLATE;
}

export function extractIssueTemplateFieldIds(yamlContent: string): string[] {
    const ids: string[] = [];
    const regex = /^\s*id:\s*([a-zA-Z0-9_-]+)\s*$/gm;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(yamlContent)) !== null) {
        if (match[1]) {
            ids.push(match[1]);
        }
    }
    return ids;
}
