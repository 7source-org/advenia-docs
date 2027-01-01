"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "fumadocs-ui/provider/base";

/** CSS chooses the icon and the label, so the server output is right in both themes. */
export function ThemeButton({ labels }: { labels: { light: string; dark: string } }) {
    const { resolvedTheme, setTheme } = useTheme();
    return (
        <button type="button" className="round-button" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <span className="only-light">
                <Moon className="icon" aria-hidden />
                <span className="sr-only">{labels.dark}</span>
            </span>
            <span className="only-dark">
                <Sun className="icon" aria-hidden />
                <span className="sr-only">{labels.light}</span>
            </span>
        </button>
    );
}
