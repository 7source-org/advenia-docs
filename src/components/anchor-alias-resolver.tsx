"use client";

import { useEffect } from "react";
import { resolveAnchorAlias, type AnchorAliasMap } from "@/lib/i18n/redirects";

interface AnchorAliasResolverProps {
    aliases: AnchorAliasMap;
}

export function AnchorAliasResolver({ aliases }: AnchorAliasResolverProps) {
    useEffect(() => {
        if (Object.keys(aliases).length === 0) return;

        const applyAlias = () => {
            const targetId = resolveAnchorAlias(window.location.hash, aliases);
            if (!targetId) return;

            const nextUrl = `${window.location.pathname}${window.location.search}#${targetId}`;
            window.history.replaceState(null, "", nextUrl);

            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                targetElement.scrollIntoView();
            }
        };

        applyAlias();
        window.addEventListener("hashchange", applyAlias);
        return () => {
            window.removeEventListener("hashchange", applyAlias);
        };
    }, [aliases]);

    return null;
}
