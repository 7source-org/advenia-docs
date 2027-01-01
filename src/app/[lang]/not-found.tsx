"use client";

import { useI18n } from "fumadocs-ui/contexts/i18n";
import { BrandLogo } from "@/components/brand-logo";
import { EmbraceHands } from "@/components/site/embrace";
import { LanguageMenu } from "@/components/site/language-menu";
import { ThemeButton } from "@/components/site/theme-button";
import { NOT_FOUND_CONTENT } from "@/lib/home/not-found";
import { SHELL_CONTENT } from "@/lib/home/shell";
import { DEFAULT_ROUTE_LOCALE, isRouteLocale } from "@/lib/i18n/config";
import "@/styles/site.css";
import "@/styles/not-found.css";

/**
 * Next.js gives this page no parameters, so the language comes from the layout around it.
 *
 * The links load a full page: Next.js can lose a click on this page while it still prefetches them.
 */
export default function LocaleNotFound() {
    const { locale: layoutLocale } = useI18n();
    const locale = isRouteLocale(layoutLocale) ? layoutLocale : DEFAULT_ROUTE_LOCALE;
    const content = NOT_FOUND_CONTENT[locale];
    const { lightTheme, darkTheme, language } = SHELL_CONTENT[locale].header;

    return (
        <div className="site not-found">
            <title>{`${content.title} | Advenia`}</title>
            <header className="wrap site-header">
                <a href={`/${locale}`} className="site-header__logo">
                    <BrandLogo />
                </a>
                <div className="site-header__controls">
                    <LanguageMenu locale={locale} label={language} />
                    <ThemeButton labels={{ light: lightTheme, dark: darkTheme }} />
                </div>
            </header>
            <main className="wrap">
                <h1>{content.title}</h1>
                <p>{content.text}</p>
                <div className="not-found__actions">
                    <a className="button button--white" href={`/${locale}/docs`}>
                        {content.documentation}
                    </a>
                    <a className="button button--outline" href={`/${locale}`}>
                        {content.home}
                    </a>
                </div>
            </main>
            <EmbraceHands />
        </div>
    );
}
