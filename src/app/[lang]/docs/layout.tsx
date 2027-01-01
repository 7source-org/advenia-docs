import type { ReactNode } from "react";
import { SearchProvider } from "@/components/docs/search";
import { DocsShell } from "@/components/docs/shell";
import { LanguageMenu } from "@/components/site/language-menu";
import { StarLink } from "@/components/site/star-link";
import { DOCS_CONTENT } from "@/lib/docs/content";
import { getDocsSections } from "@/lib/docs/sections";
import { SHELL_CONTENT } from "@/lib/home/shell";
import { requireRouteLocale } from "@/lib/i18n/locale-param";
import { getDocsPath } from "@/lib/source";
import "@/styles/site.css";
import "@/styles/docs.css";

interface DocumentationLayoutProps {
    children: ReactNode;
    params: Promise<{ lang: string }>;
}

const POPULAR_GUIDES = ["members-swap-schedule", "members-view-schedule", "ministry-leaders-drafts-conflicts-publishing", "installation"];

export default async function DocumentationLayout({ children, params }: DocumentationLayoutProps) {
    const locale = await requireRouteLocale(params);
    const content = DOCS_CONTENT[locale];
    const { lightTheme, darkTheme, language } = SHELL_CONTENT[locale].header;
    const sections = getDocsSections(locale);

    return (
        <SearchProvider
            locale={locale}
            content={content.search}
            sections={sections}
            popular={POPULAR_GUIDES.map((pageId) => getDocsPath(pageId, locale))}
            troubleshootingUrl={getDocsPath("troubleshooting-index", locale)}>
            <DocsShell
                locale={locale}
                content={{
                    home: content.home,
                    groups: content.groups,
                    guides: content.guides,
                    overview: content.overview,
                    menu: content.menu,
                    search: content.search,
                }}
                themeLabels={{ light: lightTheme, dark: darkTheme }}
                sections={sections}
                controls={
                    <>
                        <StarLink locale={locale} />
                        <LanguageMenu locale={locale} label={language} showName />
                    </>
                }>
                {children}
            </DocsShell>
        </SearchProvider>
    );
}
