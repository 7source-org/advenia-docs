export function parseCustomSlugs(slug: string | undefined): string[] | undefined {
    if (slug === undefined) return undefined;
    const trimmed = slug.trim();
    if (trimmed === "" || trimmed === "/") return [];
    return trimmed
        .split("/")
        .map((segment) => segment.trim())
        .filter(Boolean);
}

export function isInternalDocPath(filePath: string): boolean {
    return filePath.split("/").some((segment) => segment.startsWith("_") || segment.startsWith("."));
}

export function isPublicDocPage(page: { path: string; data: { draft?: boolean } }): boolean {
    return !page.data.draft && !isInternalDocPath(page.path);
}
