"use client";

import { ChevronDown, List } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ContentsItem } from "@/lib/docs/contents";

function Links({ contents, current, onFollow }: { contents: ContentsItem[]; current?: string | null; onFollow?: () => void }) {
    const mark = (id: string) => (id === current ? "location" : undefined);
    return (
        <ul>
            {contents.map(({ id, title, items }) => (
                <li key={id} data-open={id === current || items.some((item) => item.id === current) || undefined}>
                    <a href={`#${id}`} aria-current={mark(id)} onClick={onFollow}>
                        {title}
                    </a>
                    {items.length > 0 && (
                        <ul>
                            {items.map((item) => (
                                <li key={item.id}>
                                    <a href={`#${item.id}`} aria-current={mark(item.id)} onClick={onFollow}>
                                        {item.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </li>
            ))}
        </ul>
    );
}

/** On small screens, the list opens at the start of the guide. */
export function ContentsMenu({ title, contents }: { title: string; contents: ContentsItem[] }) {
    const menu = useRef<HTMLDetailsElement>(null);
    return (
        <details ref={menu} className="contents-menu">
            <summary>
                <List className="icon" aria-hidden />
                <span>{title}</span>
                <ChevronDown className="icon chevron" aria-hidden />
            </summary>
            <Links contents={contents} onFollow={() => menu.current?.removeAttribute("open")} />
        </details>
    );
}

/** On large screens, the list stays beside the guide and follows the reading. */
export function ContentsAside({ title, contents }: { title: string; contents: ContentsItem[] }) {
    const aside = useRef<HTMLElement>(null);
    const current = useCurrentSection(contents);

    useEffect(() => {
        const box = aside.current;
        const link = box?.querySelector<HTMLElement>('[aria-current="location"]');
        if (!box || !link) return;
        const top = link.offsetTop;
        if (top < box.scrollTop + 40 || top > box.scrollTop + box.clientHeight - 60) box.scrollTop = top - box.clientHeight / 2;
    }, [current]);

    return (
        <aside ref={aside} className="contents-aside" aria-label={title}>
            <p>{title}</p>
            <Links contents={contents} current={current} />
        </aside>
    );
}

/** The last section above a line near the top. Near the end of the page the line goes down, to reach the short last sections. */
function useCurrentSection(contents: ContentsItem[]): string | null {
    const [current, setCurrent] = useState<string | null>(null);

    useEffect(() => {
        const ids = contents.flatMap(({ id, items }) => [id, ...items.map((item) => item.id)]);
        let frame = 0;
        const update = () => {
            frame = 0;
            const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
            const nearEnd = Math.max(0, 1 - left / (window.innerHeight * 0.4));
            const line = 150 + nearEnd * (window.innerHeight - 150);
            const passed = ids.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);
            setCurrent(passed.at(-1) ?? ids[0] ?? null);
        };
        const schedule = () => {
            frame ||= requestAnimationFrame(update);
        };
        schedule();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
        };
    }, [contents]);

    return current;
}
