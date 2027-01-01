import type { CaptureLocale } from "./policy";

const themes = ["light", "dark"] as const;

interface CaptureFrame {
    screenId: string;
    filePath: string;
    theme?: (typeof themes)[number];
    clip?: { x: number; y: number; width: number; height: number };
}

const showcaseFrames = [
    { source: "member-church-home", name: "start" },
    { source: "church-admin-services", name: "services" },
    { source: "church-admin-unified-schedule", name: "schedule", clip: { x: 0, y: 0, width: 1440, height: 800 } },
    { source: "church-admin-unified-schedule", name: "schedule-phone", clip: { x: 264, y: 316, width: 592, height: 474 } },
];

export const SHOWCASE_SCREENS = showcaseFrames.flatMap(({ name }) => themes.map((theme) => `${name}-${theme}`));

export function captureFrames(screenId: string, locale: CaptureLocale, showcase: boolean): CaptureFrame[] {
    if (!showcase) return [{ screenId, filePath: `${screenId}/${locale}.png` }];

    const frames = showcaseFrames.filter(({ source }) => source === screenId);
    return themes.flatMap((theme) =>
        frames.map(({ name, clip }) => ({
            screenId: `${name}-${theme}`,
            filePath: `${name}-${locale}-${theme}.png`,
            theme,
            clip,
        })),
    );
}

/** The month of the Sabbath and the one before it, so the Report holds past and upcoming Services. */
function reportPeriod(sabbathDate: string): string {
    const [year, month] = sabbathDate.split("-").map(Number) as [number, number];
    const day = (date: number) => new Date(date).toISOString().slice(0, 10);
    return new URLSearchParams({ from: day(Date.UTC(year, month - 2, 1)), to: day(Date.UTC(year, month, 0)) }).toString();
}

export function showcaseRoute(route: string, sabbathDate: string): string {
    if (route.endsWith("/services") || route.endsWith("/schedules")) return `${route}?month=${sabbathDate.slice(0, 7)}`;
    if (route.endsWith("/reports/participation")) return `${route}?${reportPeriod(sabbathDate)}`;
    return route;
}
