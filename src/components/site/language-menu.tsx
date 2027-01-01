"use client";

import { Check, Languages } from "lucide-react";
import { useI18n } from "fumadocs-ui/contexts/i18n";
import { useEffect, useRef } from "react";
import { usePageInEachLanguage } from "@/components/site-provider";
import { Flag } from "./flag";
import { getLocaleDisplayName, ROUTE_LOCALES, toLanguageTag, type RouteLocale } from "@/lib/i18n/config";

interface LanguageMenuProps {
    locale: RouteLocale;
    label: string;
    /** Shows the name of the current language beside the icon. */
    showName?: boolean;
}

export function LanguageMenu({ locale, label, showName = false }: LanguageMenuProps) {
    const menu = useRef<HTMLDetailsElement>(null);
    const { onChange } = useI18n();
    const hrefs = usePageInEachLanguage();

    useEffect(() => {
        const closeOutside = (event: PointerEvent) => {
            if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
        };
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || !menu.current?.open) return;
            menu.current.open = false;
            menu.current.querySelector("summary")?.focus();
        };
        document.addEventListener("pointerdown", closeOutside);
        document.addEventListener("keydown", closeOnEscape);
        return () => {
            document.removeEventListener("pointerdown", closeOutside);
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, []);

    return (
        <details ref={menu} className="language-menu">
            <summary className={showName ? "language-menu__named" : "round-button language-menu__button"} title={label}>
                <Languages className="icon" aria-hidden />
                <Flag locale={locale} />
                {showName && <span lang={toLanguageTag(locale)}>{getLocaleDisplayName(locale)}</span>}
                <span className="sr-only">{showName ? label : `${label}: ${getLocaleDisplayName(locale)}`}</span>
            </summary>
            <ul>
                {ROUTE_LOCALES.map((option) => (
                    <li key={option}>
                        <a
                            href={hrefs[option]}
                            hrefLang={toLanguageTag(option)}
                            lang={toLanguageTag(option)}
                            aria-current={option === locale ? "true" : undefined}
                            onClick={(event) => {
                                if (!onChange || event.metaKey || event.ctrlKey || event.shiftKey) return;
                                event.preventDefault();
                                if (menu.current) menu.current.open = false;
                                onChange(option);
                            }}>
                            <Flag locale={option} />
                            {getLocaleDisplayName(option)}
                            {option === locale && <Check className="icon" aria-hidden />}
                        </a>
                    </li>
                ))}
            </ul>
        </details>
    );
}
