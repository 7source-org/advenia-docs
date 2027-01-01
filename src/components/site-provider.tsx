"use client";

import { RootProvider } from "fumadocs-ui/provider/next";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, type ReactNode } from "react";
import { isRouteLocale, type RouteLocale } from "@/lib/i18n/config";
import { buildLocalePreferenceCookie, resolveLocaleSwitchUrl, type PageRouteMap } from "@/lib/i18n/routing";
import { i18nUI } from "@/lib/i18n/translations";

interface SiteProviderProps {
    locale: RouteLocale;
    routeMap: PageRouteMap;
    children: ReactNode;
}

export function SiteProvider({ locale, routeMap, children }: SiteProviderProps) {
    const pathname = usePathname();
    const router = useRouter();

    const handleLocaleChange = useCallback(
        (nextLocale: string) => {
            if (!isRouteLocale(nextLocale)) return;

            const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
            document.cookie = buildLocalePreferenceCookie(nextLocale, { secure: isHttps });

            const hash = typeof window !== "undefined" ? window.location.hash : "";
            const search = typeof window !== "undefined" ? window.location.search : "";
            const destination = resolveLocaleSwitchUrl({
                routeMap,
                pathname: pathname || `/${locale}`,
                targetLocale: nextLocale,
                hash,
                search,
            });

            router.push(destination);
        },
        [locale, pathname, routeMap, router],
    );

    const i18nConfig = i18nUI.provider(locale);

    return (
        <RootProvider
            search={{ enabled: false }}
            theme={{
                defaultTheme: "system",
                enableSystem: true,
            }}
            i18n={{
                ...i18nConfig,
                onLocaleChange: handleLocaleChange,
            }}>
            {children}
        </RootProvider>
    );
}
