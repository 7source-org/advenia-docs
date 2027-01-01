import { z } from "zod";
import rawRegistry from "./redirects.json";
import { normalizePathname } from "./routing";

const RedirectEntrySchema = z.object({
    source: z.string().startsWith("/"),
    destination: z.string().startsWith("/"),
    permanent: z.literal(true),
    reason: z.string().min(1),
});

const RedirectRegistrySchema = z.object({
    redirects: z.array(RedirectEntrySchema),
    anchorAliases: z.record(z.string(), z.record(z.string(), z.string().min(1))),
});

export type PermanentRedirect = z.infer<typeof RedirectEntrySchema>;
export type AnchorAliasMap = Record<string, string>;

const registry = RedirectRegistrySchema.parse(rawRegistry);

const redirectByNormalizedSource = new Map<string, PermanentRedirect>(
    registry.redirects.map((entry) => [normalizePathname(entry.source), entry]),
);

export function getPermanentRedirects(): readonly PermanentRedirect[] {
    return registry.redirects;
}

export function resolvePermanentRedirect(pathname: string): PermanentRedirect | null {
    return redirectByNormalizedSource.get(normalizePathname(pathname)) ?? null;
}

export function getAnchorAliasesForPage(pageId: string, pageAliases?: ReadonlyArray<{ from: string; to: string }>): AnchorAliasMap {
    const combined: AnchorAliasMap = { ...(registry.anchorAliases[pageId] ?? {}) };
    if (pageAliases) {
        for (const alias of pageAliases) {
            combined[alias.from] = alias.to;
        }
    }
    return combined;
}

export function resolveAnchorAlias(fragment: string, aliases: AnchorAliasMap): string | null {
    const cleaned = fragment.replace(/^#/, "").trim();
    if (!cleaned) return null;
    return aliases[cleaned] ?? null;
}
