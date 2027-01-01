import { ChevronRight, ClipboardList, DoorOpen, Server } from "lucide-react";
import Link from "next/link";
import { EmbraceCorner } from "@/components/site/embrace";
import { Tile, type Tone } from "@/components/site/tile";
import { DOCS_CONTENT } from "@/lib/docs/content";
import { getDocsSections } from "@/lib/docs/sections";
import type { RouteLocale } from "@/lib/i18n/config";
import { getDocsPath } from "@/lib/source";
import { SearchButton } from "./search";
import { SECTION_ICONS } from "./section-icons";

const START_ICONS = { tour: ClipboardList, invitation: DoorOpen, server: Server };
const TONES: Tone[] = ["blue", "green", "red", "navy"];

export function DocsHub({ locale }: { locale: RouteLocale }) {
    const { hub, taskGroups, search } = DOCS_CONTENT[locale];
    const sections = new Map(getDocsSections(locale).map((section) => [section.id, section]));
    const overviewOf = (id: Parameters<typeof sections.get>[0]) => sections.get(id)!.pages[0]!.url;

    return (
        <>
            <header className="docs-hub__header">
                <EmbraceCorner />
                <h1>{hub.title}</h1>
                <p>{hub.lead}</p>
                <SearchButton className="docs-hub__search">
                    <span className="sr-only">{search.open}</span>
                    <span className="docs-hub__example">{search.example}</span>
                    <kbd>Ctrl K</kbd>
                </SearchButton>
            </header>
            <div className="docs-hub">
                <h2 id="start">{hub.start}</h2>
                <div className="docs-hub__starts">
                    {hub.starts.map(({ icon, title, text, pageId }) => {
                        const Icon = START_ICONS[icon];
                        return (
                            <Link key={pageId} href={getDocsPath(pageId, locale)}>
                                <Icon className="icon" aria-hidden />
                                <b>{title}</b>
                                <span>{text}</span>
                            </Link>
                        );
                    })}
                </div>
                <h2 id="tasks">{hub.tasks}</h2>
                <div className="docs-hub__tasks">
                    {taskGroups.map(({ section, title, tasks }, index) => (
                        <section key={section}>
                            <h3>
                                <Tile icon={SECTION_ICONS[section]} tone={TONES[index]} />
                                {title}
                            </h3>
                            <ul>
                                {tasks.map(({ label, pageId }) => (
                                    <li key={pageId}>
                                        <Link href={getDocsPath(pageId, locale)}>
                                            {label}
                                            <ChevronRight className="icon" aria-hidden />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            <Link className="docs-hub__all" href={overviewOf(section)}>
                                {hub.allGuides}
                                <span className="sr-only">: {sections.get(section)!.title}</span>
                            </Link>
                        </section>
                    ))}
                </div>
                <h2 id="look-up">{hub.consult}</h2>
                <div className="link-cards link-cards--three">
                    {hub.consultCards.map(({ section, text }) => {
                        const Icon = SECTION_ICONS[section];
                        return (
                            <Link key={section} href={overviewOf(section)}>
                                <b>
                                    <Icon className="icon" aria-hidden />
                                    {sections.get(section)!.title}
                                </b>
                                <span>{text}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </>
    );
}
