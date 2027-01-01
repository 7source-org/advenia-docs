"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { resolveAnchorAlias, type AnchorAliasMap } from "@/lib/i18n/redirects";

/** Takes the reader to the section in the address, also from an old name or inside a part that is closed. */
export function SectionTarget({ aliases }: { aliases: AnchorAliasMap }) {
    const pathname = usePathname();

    useEffect(() => {
        const reveal = () => {
            const { hash, pathname: path, search } = window.location;
            if (!hash) return;
            const alias = resolveAnchorAlias(hash, aliases);
            if (alias) window.history.replaceState(null, "", `${path}${search}#${alias}`);

            const target = document.getElementById(alias ?? new URLSearchParams(`id=${hash.slice(1)}`).get("id") ?? "");
            const closed = target?.closest<HTMLDetailsElement>("details:not([open])");
            if (!target || (!alias && !closed)) return;
            for (let part = target.closest("details"); part; part = part.parentElement?.closest("details") ?? null) part.open = true;
            target.scrollIntoView();
        };

        reveal();
        window.addEventListener("hashchange", reveal);
        return () => window.removeEventListener("hashchange", reveal);
    }, [aliases, pathname]);

    return null;
}
