"use client";

import { useMemo, type ReactNode } from "react";
import { every } from "./scene-clock";
import { useScene } from "./use-scene";

interface LitListProps {
    className?: string;
    ordered?: boolean;
    interval: number;
    items: readonly { key: string; className?: string; content: ReactNode }[];
}

/** A list whose items light up one after the other. */
export function LitList({ className, ordered = false, interval, items }: LitListProps) {
    const scenes = useMemo(
        () => [{ marks: every(items.length, interval, 1), length: items.length * interval + 60 }],
        [items.length, interval],
    );
    const [ref, scene] = useScene<HTMLDivElement>(scenes);
    const List = ordered ? "ol" : "ul";

    return (
        <div ref={ref} className={className}>
            <List>
                {items.map((item, index) => (
                    <li key={item.key} className={item.className} data-lit={(scene.playing && scene.step === index + 1) || undefined}>
                        {item.content}
                    </li>
                ))}
            </List>
        </div>
    );
}
