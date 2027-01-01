import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { SHELL_CONTENT } from "@/lib/home/shell";
import type { RouteLocale } from "@/lib/i18n/config";
import { LanguageMenu } from "./language-menu";
import { StarLink } from "./star-link";
import { ThemeButton } from "./theme-button";

/** Header for the home and the other royal pages. It inherits the white text of the section around it. */
export function SiteHeader({ locale }: { locale: RouteLocale }) {
    const content = SHELL_CONTENT[locale].header;
    const sections = [
        { id: "situations", label: content.situations, wide: true },
        { id: "features", label: content.features },
        { id: "assistant", label: content.assistant },
        { id: "questions", label: content.questions },
    ];

    return (
        <div className="wrap site-header">
            <Link href={`/${locale}`} className="site-header__logo">
                <BrandLogo />
            </Link>
            <nav className="site-header__links" aria-label={content.navigation}>
                {sections.map(({ id, label, wide }) => (
                    <a key={id} className="site-header__section" data-wide={wide || undefined} href={`/${locale}#${id}`}>
                        {label}
                    </a>
                ))}
                <Link href={`/${locale}/docs`}>
                    <span className="site-header__long">{content.documentation}</span>
                    <span className="site-header__short">{content.documentationShort}</span>
                </Link>
            </nav>
            <StarLink locale={locale} />
            <div className="site-header__controls">
                <LanguageMenu locale={locale} label={content.language} hrefs={{ en: "/en", pt: "/pt", es: "/es" }} />
                <ThemeButton labels={{ light: content.lightTheme, dark: content.darkTheme }} />
            </div>
        </div>
    );
}
