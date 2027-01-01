import type { LucideIcon } from "lucide-react";

export type Tone = "blue" | "green" | "red" | "navy";

export function Tile({ icon: Icon, tone = "blue" }: { icon: LucideIcon; tone?: Tone }) {
    return (
        <span className="tile" data-tone={tone}>
            <Icon className="icon" aria-hidden />
        </span>
    );
}

export function Avatar({ name, tone = "blue" }: { name: string; tone?: Tone }) {
    const initials = name
        .split(" ")
        .slice(0, 2)
        .map((word) => word[0])
        .join("");
    return (
        <span className="avatar" data-tone={tone} aria-hidden>
            {initials}
        </span>
    );
}
