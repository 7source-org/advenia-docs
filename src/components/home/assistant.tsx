import { BookOpen, HeartHandshake, Send, ShieldCheck } from "lucide-react";
import type { HomeContent } from "@/lib/home/types";
import { AssistantChat } from "./assistant-chat";

const FACT_ICONS = [Send, ShieldCheck, BookOpen, HeartHandshake];

export function Assistant({ content }: { content: HomeContent["assistant"] }) {
    return (
        <section className="assistant" id="assistant">
            <div className="wrap assistant__body">
                <div>
                    <h2>{content.heading}</h2>
                    <p className="lead">{content.lead}</p>
                    <ul className="assistant__facts">
                        {content.facts.map(({ title, text }, index) => {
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
                </div>
                <AssistantChat content={content} />
            </div>
        </section>
    );
}
