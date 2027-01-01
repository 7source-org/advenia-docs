"use client";

import { AudioLines, BookOpen, CalendarDays, Clock, FileText, Globe, HandHeart } from "lucide-react";
import type { Scene } from "@/components/motion/scene-clock";
import { useScene } from "@/components/motion/use-scene";
import { Tile, type Tone } from "@/components/site/tile";
import { fill } from "@/lib/home/fill";
import type { HomeContent } from "@/lib/home/types";
import { AssistantMark, ThinkingDots } from "./assistant-chat";

const NOTE_LOOKS = [
    { icon: Clock, tone: "blue" as Tone },
    { icon: FileText, tone: "navy" as Tone },
    { icon: CalendarDays, tone: "green" as Tone },
    { icon: HandHeart, tone: "blue" as Tone },
    { icon: Globe, tone: "navy" as Tone },
    { icon: AudioLines, tone: "red" as Tone },
];

const THINKING_MARK = 900;
const FOUND_MARK = 1500;
const ANSWER_MARK = 2700;
const SCENES: Scene[] = Array.from({ length: 4 }, () => ({ marks: [THINKING_MARK, FOUND_MARK, ANSWER_MARK], length: 7600 }));

interface KnowledgeBoardProps {
    content: Pick<HomeContent["knowledge"], "notes" | "asks" | "questions">;
    assistantName: string;
}

export function KnowledgeBoard({ content, assistantName }: KnowledgeBoardProps) {
    const [ref, { scene, playing, reached }] = useScene<HTMLDivElement>(SCENES);
    const { person, question, answer, note } = content.questions[scene];
    const pop = playing ? "pop" : "";

    return (
        <div className="knowledge__board">
            <ul className="notes">
                {content.notes.map(({ title, text, source, highlight }, index) => (
                    <li key={title} data-found={(reached(FOUND_MARK) && index === note) || undefined}>
                        <Tile {...NOTE_LOOKS[index]} />
                        <b>{title}</b>
                        <p>{text}</p>
                        <small data-highlight={highlight}>{source}</small>
                    </li>
                ))}
            </ul>
            <div ref={ref} className="knowledge__chat">
                <div className="chat-head">
                    <AssistantMark />
                    <div>
                        <b>{assistantName}</b>
                        <small>{fill(content.asks, { name: person })}</small>
                    </div>
                </div>
                <div className="chat">
                    <p key={scene} className={`bubble bubble--mine ${pop}`}>
                        {question}
                    </p>
                    {reached(THINKING_MARK) && !reached(ANSWER_MARK) && <ThinkingDots />}
                    {reached(ANSWER_MARK) && (
                        <div className={`bubble bubble--answer ${pop}`}>
                            <span>{answer}</span>
                            <span className="knowledge__source">
                                <BookOpen className="icon" aria-hidden />
                                {content.notes[note].title}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
