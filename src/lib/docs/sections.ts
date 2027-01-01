import type * as PageTree from "fumadocs-core/page-tree";
import type { RouteLocale } from "@/lib/i18n/config";
import { source } from "@/lib/source";
import { getDocsCategories, type DocsSectionId } from "./navigation";

export interface DocsPageLink {
    title: string;
    url: string;
}

export interface DocsSection {
    id: DocsSectionId;
    title: string;
    /** In reading order. The first page is the overview of the section. */
    pages: DocsPageLink[];
}

function collectPages(nodes: readonly PageTree.Node[]): DocsPageLink[] {
    return nodes.flatMap((node) => {
        if (node.type === "page") return [{ title: String(node.name), url: node.url }];
        if (node.type === "folder") return collectPages(node.index ? [node.index, ...node.children] : node.children);
        return [];
    });
}

/** The page tree as the flat sections of the sidebar. A section without its overview page stops the build. */
export function getDocsSections(locale: RouteLocale): DocsSection[] {
    const folders = source
        .getPageTree(locale)
        .children.filter((node) => node.type === "folder")
        .map((folder) => collectPages([folder]));

    return getDocsCategories(locale).map(({ id, title, href }) => {
        const pages = folders.find((candidates) => candidates.some(({ url }) => url === href));
        if (pages?.[0]?.url !== href) throw new Error(`The "${id}" section in "${locale}" must start with ${href}.`);
        return { id, title, pages };
    });
}
