"use client";

import { Check, Info, Send, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useScene } from "@/components/motion/use-scene";
import type { Exchange, HomeContent } from "@/lib/home/types";
import { answerPieces, planConversation, TYPING_INTERVAL, type AnswerPiece } from "./conversation-story";

export function AssistantMark() {
    return (
        <span className="assistant-mark">
            <Sparkles className="icon" aria-hidden />
        </span>
    );
}

export function ThinkingDots() {
    return (
        <div className="bubble thinking pop">
            <i />
            <i />
            <i />
        </div>
    );
}

function TypedText({ text }: { text: string }) {
    const [length, setLength] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setLength((current) => Math.min(current + 1, text.length)), TYPING_INTERVAL);
        return () => clearInterval(timer);
    }, [text]);
    return text.slice(0, length);
}

function Piece({ piece, pop }: { piece: AnswerPiece; pop?: string }) {
    if (piece.kind === "text") return <span className={pop}>{piece.text}</span>;
    const Icon = piece.kind === "done" ? Check : Info;
    return (
        <span className={`outcome ${pop ?? ""}`} data-kind={piece.kind}>
            <Icon className="icon" aria-hidden />
            <span>{piece.text}</span>
        </span>
    );
}

function Answer({ exchange, pieces, pop }: { exchange: Exchange; pieces: number; pop?: string }) {
    return (
        <div className={`bubble bubble--answer ${pop ?? ""}`}>
            {answerPieces(exchange)
                .slice(0, pieces)
                .map((piece, index) => (
                    <Piece key={piece.text} piece={piece} pop={index > 0 ? pop : undefined} />
                ))}
        </div>
    );
}

export function AssistantChat({ content }: { content: HomeContent["assistant"] }) {
    const { conversations } = content;
    const plans = useMemo(() => conversations.map(planConversation), [conversations]);
    const scenes = useMemo(() => plans.map((plan) => plan.scene), [plans]);
    const [ref, { scene, step, playing }] = useScene<HTMLDivElement>(scenes);
    const messages = useRef<HTMLDivElement>(null);

    const { caption, exchanges } = conversations[scene];
    const moment = playing ? plans[scene].moments[Math.min(step, plans[scene].moments.length) - 1] : undefined;
    const typing = moment?.phase === "typing" ? exchanges[moment.exchange].question : null;
    const pop = playing ? "pop" : undefined;
    let visible = exchanges;
    if (playing) visible = moment ? exchanges.slice(0, moment.exchange + (typing === null ? 1 : 0)) : [];

    useEffect(() => {
        messages.current?.scrollTo({ top: playing ? messages.current.scrollHeight : 0, behavior: playing ? "smooth" : "instant" });
    }, [playing, scene, step]);

    return (
        <figure className="assistant-chat">
            <div className="chat-head">
                <AssistantMark />
                <div>
                    <b>{content.name}</b>
                    <small>{content.role}</small>
                </div>
            </div>
            <div ref={ref}>
                {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- lets the keyboard scroll the conversation */}
                <div ref={messages} className="chat" role="region" aria-label={caption} tabIndex={0}>
                    {visible.map((exchange, index) => {
                        const current = moment?.exchange === index ? moment : undefined;
                        return (
                            <div key={`${scene}-${index}`} className="exchange">
                                <p className={`bubble bubble--mine ${pop ?? ""}`}>{exchange.question}</p>
                                {current?.phase === "thinking" && <ThinkingDots />}
                                {(!current || current.phase === "answer") && (
                                    <Answer exchange={exchange} pieces={current?.pieces ?? Number.POSITIVE_INFINITY} pop={pop} />
                                )}
                            </div>
                        );
                    })}
                </div>
                <div className="assistant-chat__compose" aria-hidden>
                    <span data-empty={typing === null || undefined}>
                        {typing === null ? content.placeholder : <TypedText key={typing} text={typing} />}
                    </span>
                    <Send className="icon" />
                </div>
            </div>
            <figcaption>{caption}</figcaption>
        </figure>
    );
}
