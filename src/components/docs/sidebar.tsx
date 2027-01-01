"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { DocsContent } from "@/lib/docs/content-types";
import type { DocsSectionId } from "@/lib/docs/navigation";
import type { DocsSection } from "@/lib/docs/sections";
import { SECTION_ICONS } from "./section-icons";

const GROUPS: Array<{ id: keyof DocsContent["groups"]; sections: DocsSectionId[] }> = [
    { id: "use", sections: ["getting-started", "members", "ministry-leaders", "church-administrators"] },
    { id: "build", sections: ["instance-administrators", "developers-integrations", "contributors"] },
    { id: "consult", sections: ["reference", "troubleshooting", "glossary"] },
];

interface SidebarProps {
    sections: DocsSection[];
    content: Pick<DocsContent, "groups" | "guides" | "overview">;
}

export function Sidebar({ sections, content }: SidebarProps) {
    const pathname = usePathname();
    const nav = useRef<HTMLElement>(null);

    useEffect(() => {
        const current = nav.current?.querySelector<HTMLElement>("[aria-current]");
        const scroller = nav.current?.closest<HTMLElement>("[data-sidebar-scroll]");
        if (!current || !scroller) return;
        const top = current.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        if (top < 0 || top > scroller.clientHeight - 60) scroller.scrollTop += top - scroller.clientHeight / 2;
    }, [pathname]);

    return (
        <nav ref={nav} className="docs-nav" aria-label={content.guides}>
            {GROUPS.map((group) => (
                <div key={group.id}>
                    <p className="docs-nav__group">{content.groups[group.id]}</p>
                    {sections
                        .filter(({ id }) => group.sections.includes(id))
                        .map((section) => (
                            <SidebarSection key={section.id} section={section} pathname={pathname} overview={content.overview} />
                        ))}
                </div>
            ))}
        </nav>
    );
}

function SidebarSection({ section, pathname, overview }: { section: DocsSection; pathname: string; overview: string }) {
    const Icon = SECTION_ICONS[section.id];
    const isCurrentSection = section.pages.some(({ url }) => url === pathname);

    if (section.pages.length === 1) {
        return (
            <Link className="docs-nav__section" href={section.pages[0]!.url} aria-current={isCurrentSection ? "page" : undefined}>
                <Icon className="icon" aria-hidden />
                <span>{section.title}</span>
            </Link>
        );
    }

    return (
        // The key opens the section again when the reader arrives from another one.
        <details key={String(isCurrentSection)} open={isCurrentSection}>
            <summary className="docs-nav__section">
                <Icon className="icon" aria-hidden />
                <span>{section.title}</span>
                <ChevronDown className="icon chevron" aria-hidden />
            </summary>
            <ul>
                {section.pages.map(({ title, url }, index) => (
                    <li key={url}>
                        <Link href={url} prefetch={false} aria-current={url === pathname ? "page" : undefined}>
                            {index === 0 ? overview : title}
                        </Link>
                    </li>
                ))}
            </ul>
        </details>
    );
}
