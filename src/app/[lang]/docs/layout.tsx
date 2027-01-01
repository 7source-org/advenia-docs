import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { DocsSearchProvider } from "@/components/docs-search-provider";
import { requireRouteLocale } from "@/lib/i18n/locale-param";
import { source } from "@/lib/source";

interface DocumentationLayoutProps {
    children: ReactNode;
    params: Promise<{ lang: string }>;
}

export default async function DocumentationLayout({ children, params }: DocumentationLayoutProps) {
    const lang = await requireRouteLocale(params);

    return (
        <DocsSearchProvider>
            <DocsLayout tree={source.getPageTree(lang)} nav={{ title: <BrandLogo />, url: `/${lang}` }}>
                {children}
            </DocsLayout>
        </DocsSearchProvider>
    );
}
