import { CalendarDays, Plus, UserRound, Users } from "lucide-react";
import type { HomeContent } from "@/lib/home/types";
import { KnowledgeBoard } from "./knowledge-board";

const FACT_ICONS = [Plus, Users, CalendarDays, UserRound];

export function Knowledge({ content, assistantName }: { content: HomeContent["knowledge"]; assistantName: string }) {
    const { heading, lead, notes, asks, questions, facts } = content;
    return (
        <section className="wrap knowledge" id="knowledge">
            <h2>{heading}</h2>
            <p className="lead">{lead}</p>
            <KnowledgeBoard content={{ notes, asks, questions }} assistantName={assistantName} />
            <ul className="knowledge__facts">
                {facts.map(({ title, text }, index) => {
                    const Icon = FACT_ICONS[index];
                    return (
                        <li key={title}>
                            <Icon className="icon" aria-hidden />
                            <div>
                                <b>{title}</b>
                                <p>{text}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
