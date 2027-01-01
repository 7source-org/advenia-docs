"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeButton } from "@/components/site/theme-button";
import type { DocsContent } from "@/lib/docs/content-types";
import type { DocsSection } from "@/lib/docs/sections";
import type { RouteLocale } from "@/lib/i18n/config";
import { Dialog } from "./dialog";
import { SearchButton } from "./search";
import { Sidebar } from "./sidebar";

interface DocsShellProps {
    locale: RouteLocale;
    content: Pick<DocsContent, "home" | "groups" | "guides" | "overview" | "menu" | "search">;
    themeLabels: { light: string; dark: string };
    sections: DocsSection[];
    /** The star link and the language menu. */
    controls: ReactNode;
    children: ReactNode;
}

export function DocsShell({ locale, content, themeLabels, sections, controls, children }: DocsShellProps) {
    const pathname = usePathname();
    // The menu belongs to the page where it was opened, so a new page closes it.
    const [menuPage, setMenuPage] = useState<string | null>(null);

    const logo = (
        <Link className="docs-logo" href={`/${locale}`}>
            <BrandLogo />
            <span className="sr-only">{content.home}</span>
        </Link>
    );
    const sidebar = (
        <>
            <div className="docs-side__top">
                {logo}
                <ThemeButton labels={themeLabels} />
            </div>
            <SearchButton className="docs-side__search">
                <span>{content.search.open}</span>
                <kbd>Ctrl K</kbd>
            </SearchButton>
            <Sidebar sections={sections} content={content} />
            <div className="docs-side__bottom">{controls}</div>
        </>
    );

    return (
        <div className="site docs">
            <aside className="docs-side" data-sidebar-scroll>
                {sidebar}
            </aside>
            <header className="docs-top">
                {logo}
                <SearchButton className="round-button">
                    <span className="sr-only">{content.search.open}</span>
                </SearchButton>
                <button type="button" className="round-button" onClick={() => setMenuPage(pathname)}>
                    <Menu className="icon" aria-hidden />
                    <span className="sr-only">{content.menu.open}</span>
                </button>
            </header>
            <Dialog
                open={menuPage === pathname}
                onClose={() => setMenuPage(null)}
                label={content.guides}
                closeLabel={content.menu.close}
                className="docs-drawer">
                <div className="docs-drawer__content" data-sidebar-scroll>
                    {sidebar}
                </div>
            </Dialog>
            <main className="docs-main">{children}</main>
        </div>
    );
}
