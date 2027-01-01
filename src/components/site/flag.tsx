import type { ReactNode } from "react";
import type { RouteLocale } from "@/lib/i18n/config";

// Simplified for a height of 16px. Emoji flags are not an option: Windows shows them as letters.
const drawings: Record<RouteLocale, ReactNode> = {
    en: (
        <>
            <path fill="#fff" d="M0 0h24v16H0z" />
            <path stroke="#b22234" strokeWidth="1.23" d="M0 .62h24M0 3.08h24M0 5.54h24M0 8h24M0 10.46h24M0 12.92h24M0 15.38h24" />
            <path fill="#3c3b6e" d="M0 0h10.5v8.6H0z" />
            <path
                stroke="#fff"
                strokeLinecap="round"
                strokeWidth="1.1"
                d="M1.6 1.6h0M4 1.6h0M6.4 1.6h0M8.8 1.6h0M2.8 4.3h0M5.2 4.3h0M7.6 4.3h0M1.6 7h0M4 7h0M6.4 7h0M8.8 7h0"
            />
        </>
    ),
    pt: (
        <>
            <path fill="#009b3a" d="M0 0h24v16H0z" />
            <path fill="#fedf00" d="m12 2 9 6-9 6-9-6z" />
            <circle cx="12" cy="8" r="3.4" fill="#002776" />
            <path fill="none" stroke="#fff" strokeWidth=".8" d="M8.8 7.2c2.3-.5 4.8.1 6.4 1.8" />
        </>
    ),
    es: (
        <>
            <path fill="#aa151b" d="M0 0h24v16H0z" />
            <path fill="#f1bf00" d="M0 4h24v8H0z" />
            <path fill="#aa151b" d="M6 6h3.2v2.6a1.6 1.6 0 0 1-3.2 0z" />
        </>
    ),
};

/** The flag that stands for a language. Decorative: the name of the language is always beside it or on its button. */
export function Flag({ locale }: { locale: RouteLocale }) {
    return (
        <svg aria-hidden viewBox="0 0 24 16" className="flag">
            {drawings[locale]}
        </svg>
    );
}
