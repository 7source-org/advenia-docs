"use client";

import type { DefaultSearchDialogProps } from "fumadocs-ui/components/dialog/search-default";
import { SearchProvider } from "fumadocs-ui/contexts/search";
import type { ReactNode } from "react";

interface DocsSearchProviderProps {
    children: ReactNode;
}

export function DocsSearchProvider({ children }: DocsSearchProviderProps) {
    return (
        <SearchProvider<DefaultSearchDialogProps>
            options={{
                api: "/api/search",
            }}>
            {children}
        </SearchProvider>
    );
}
