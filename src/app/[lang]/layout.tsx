import type { ReactNode } from "react";
import { SiteProvider } from "@/components/site-provider";
import { ROUTE_LOCALES, toLanguageTag } from "@/lib/i18n/config";
import { requireRouteLocale } from "@/lib/i18n/locale-param";
import { getSiteRouteMap } from "@/lib/source";
import { fontSans } from "../fonts";
import "../globals.css";

interface LocaleLayoutProps {
    children: ReactNode;
    params: Promise<{ lang: string }>;
}

export function generateStaticParams() {
    return ROUTE_LOCALES.map((lang) => ({ lang }));
}

export default async function LocaleRootLayout({ children, params }: LocaleLayoutProps) {
    const lang = await requireRouteLocale(params);

    const routeMap = getSiteRouteMap();

    return (
        <html lang={toLanguageTag(lang)} className={fontSans.variable} suppressHydrationWarning>
            <body className="flex min-h-screen flex-col antialiased">
                <SiteProvider locale={lang} routeMap={routeMap}>
                    {children}
                </SiteProvider>
            </body>
        </html>
    );
}
