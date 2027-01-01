"use client";

import { ArrowRight, AudioLines, Check, DoorOpen, Music, WandSparkles } from "lucide-react";
import type { ReactNode } from "react";
import { every, type Scene } from "@/components/motion/scene-clock";
import { useScene } from "@/components/motion/use-scene";
import { Avatar, Tile, type Tone } from "@/components/site/tile";
import { fill } from "@/lib/home/fill";
import type { HomeContent } from "@/lib/home/types";
import { AnswerButtons } from "./answer-buttons";

const LIT_TIME = 2400;
const LIT_MARKS = every(5, LIT_TIME);
const MINISTRY_MARKS = every(3, 500, 300);
const DAY_MARKS = every(5, 260, 2650);
const NAME_MARKS = [5300, 5900];
const PRESS_MARK = 8300;
const CONFIRMED_MARK = 8650;
const REPLACEMENT_MARK = 10300;
const UPDATED_MARK = 11100;

const SCENES: Scene[] = [
    {
        marks: [
            1,
            ...LIT_MARKS.slice(1),
            ...MINISTRY_MARKS,
            ...DAY_MARKS,
            ...NAME_MARKS,
            PRESS_MARK,
            CONFIRMED_MARK,
            REPLACEMENT_MARK,
            UPDATED_MARK,
            LIT_MARKS[4] + LIT_TIME,
        ].sort((a, b) => a - b),
        length: 14200,
    },
];

const MINISTRIES = [
    { icon: AudioLines, tone: "blue" as Tone, leader: "Rafael" },
    { icon: Music, tone: "green" as Tone, leader: "Camila" },
    { icon: DoorOpen, tone: "navy" as Tone, leader: "Mateus" },
];
const SABBATHS = [2, 9, 16, 23, 30];

export function Steps({ content }: { content: HomeContent["steps"] }) {
    const [ref, { playing, reached, appearsAt }] = useScene<HTMLOListElement>(SCENES);
    const { pictures } = content;

    const drawings: ReactNode[] = [
        <div key="ministries" className="card card--mini">
            {MINISTRIES.map(({ icon, tone, leader }, index) => (
                <div key={leader} className="card__line" {...appearsAt(MINISTRY_MARKS[index])}>
                    <Tile icon={icon} tone={tone} />
                    <div>
                        <b>{pictures.ministries[index]}</b>
                        <small>{fill(pictures.leader, { name: leader })}</small>
                    </div>
                </div>
            ))}
        </div>,
        <div key="services" className="card card--mini">
            <b>{pictures.service}</b>
            <small>{pictures.serviceTime}</small>
            <div className="steps__days">
                {SABBATHS.map((day, index) => (
                    <span key={day} {...appearsAt(DAY_MARKS[index])}>
                        {day}
                    </span>
                ))}
            </div>
        </div>,
        <div key="people" className="card card--mini">
            <div className="card__top">
                <b>{pictures.month}</b>
                <span className="steps__generate">
                    <WandSparkles className="icon" aria-hidden />
                    {pictures.generate}
                </span>
            </div>
            {pictures.suggestions.map(([name, date], index) => (
                <div key={name} className="card__line" {...appearsAt(NAME_MARKS[index])}>
                    <Avatar name={name} tone={index === 0 ? "green" : "blue"} />
                    <div>
                        <b>{name}</b>
                        <small>{date}</small>
                    </div>
                </div>
            ))}
        </div>,
        <div key="reply" className="card card--mini">
            <b>{pictures.notice}</b>
            <small>{pictures.noticeDetail}</small>
            <AnswerButtons
                accept={pictures.confirm}
                accepted={pictures.confirmed}
                decline={pictures.decline}
                pressed={playing && reached(PRESS_MARK)}
                answered={playing && reached(CONFIRMED_MARK)}
            />
        </div>,
        <div key="swap" className="card card--mini">
            <div className="steps__swap">
                <Avatar name="Lucas Ferreira" tone="red" />
                <ArrowRight className="icon" aria-hidden />
                <span {...appearsAt(REPLACEMENT_MARK)}>
                    <Avatar name="Tiago Nunes" tone="green" />
                </span>
            </div>
            <b>{pictures.swapped}</b>
            <span className="chip" data-tone="confirmed" {...appearsAt(UPDATED_MARK)}>
                <Check className="icon" aria-hidden />
                {pictures.updated}
            </span>
        </div>,
    ];

    return (
        <section className="steps" id="steps">
            <div className="wrap">
                <h2>{content.heading}</h2>
                <ol ref={ref}>
                    {content.items.map(({ title, text }, index) => {
                        const lit = playing && reached(Math.max(1, LIT_MARKS[index])) && !reached(LIT_MARKS[index] + LIT_TIME);
                        return (
                            <li key={title} data-lit={lit || undefined}>
                                <div className="steps__picture">{drawings[index]}</div>
                                <h3>
                                    <span className="steps__number">{index + 1}</span>
                                    {title}
                                </h3>
                                <p>{text}</p>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
