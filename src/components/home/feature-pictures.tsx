"use client";

import { UserRound } from "lucide-react";
import { every, type Scene } from "@/components/motion/scene-clock";
import { useScene } from "@/components/motion/use-scene";
import { Tile } from "@/components/site/tile";
import type { HomeContent, RequestScene, ResponsesScene, SheetScene } from "@/lib/home/types";
import { AnswerButtons } from "./answer-buttons";

const repeat = (scene: Scene): Scene[] => [scene, scene, scene];

/** When each row of the list gets its answer. The second person is the first to reply. */
const REPLY_MARKS = [2600, 1300, 3900];
const RESPONSE_SCENES = repeat({ marks: [1300, 2600, 3900], length: 7200 });

interface ResponsesPictureProps {
    scenes: readonly ResponsesScene[];
    statuses: HomeContent["features"]["statuses"];
    published: string;
}

export function ResponsesPicture({ scenes, statuses, published }: ResponsesPictureProps) {
    const [ref, { scene, playing, reached }] = useScene<HTMLDivElement>(RESPONSE_SCENES);
    const { ministry, service, people } = scenes[scene];
    const pop = playing ? "pop" : "";

    return (
        <div ref={ref} className="card">
            <div key={scene} className={`card__top ${pop}`}>
                <div>
                    <b>{ministry}</b>
                    <small>{service}</small>
                </div>
                <span className="chip">{published}</span>
            </div>
            <div className="card__rows">
                {people.map(({ name, role, status }, index) => {
                    const shown = reached(REPLY_MARKS[index]) ? status : "pending";
                    return (
                        <div key={name}>
                            <Tile icon={UserRound} />
                            <div>
                                <b>{name}</b>
                                <small>{role}</small>
                            </div>
                            <span key={shown} className={`chip ${shown === "pending" ? "" : pop}`} data-tone={shown}>
                                {statuses[shown]}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const PRESS_MARK = 1900;
const ANSWERED_MARK = 2250;
const REQUEST_SCENES = repeat({ marks: [PRESS_MARK, ANSWERED_MARK], length: 5600 });

interface RequestPictureProps {
    scenes: readonly RequestScene[];
    waiting: string;
    decline: string;
}

export function RequestPicture({ scenes, waiting, decline }: RequestPictureProps) {
    const [ref, { scene, playing, reached }] = useScene<HTMLDivElement>(REQUEST_SCENES);
    const request = scenes[scene];
    // Stopped, the picture keeps the two buttons, which say more than the answer.
    const answered = playing && reached(ANSWERED_MARK);

    return (
        <div ref={ref} className="card">
            <div key={scene} className={`card__top ${playing ? "pop" : ""}`}>
                <div>
                    <b>{request.title}</b>
                    <small>{request.date}</small>
                </div>
                <span key={String(answered)} className={answered ? "chip pop" : "chip"} data-tone={answered ? "confirmed" : "pending"}>
                    {answered ? request.status : waiting}
                </span>
            </div>
            <p className="card__text">
                {request.context}
                <b>{request.role}</b>
            </p>
            <AnswerButtons
                accept={request.action}
                accepted={request.done}
                decline={decline}
                pressed={playing && reached(PRESS_MARK)}
                answered={answered}
            />
        </div>
    );
}

const ROW_MARKS = every(6, 380, 400);
const SHEET_SCENES = repeat({ marks: ROW_MARKS, length: 7400 });

export function SheetPicture({ scenes, church }: { scenes: readonly SheetScene[]; church: string }) {
    const [ref, { scene, playing, appearsAt }] = useScene<HTMLDivElement>(SHEET_SCENES);
    const { service, date, rows } = scenes[scene];

    return (
        <div ref={ref} className="card card--sheet">
            <small>{church}</small>
            <strong key={service} className={playing ? "pop" : undefined}>
                {service}
            </strong>
            <small>{date}</small>
            <dl>
                {rows.map(([role, person], index) => (
                    <div key={`${scene}-${role}`} {...appearsAt(ROW_MARKS[index])}>
                        <dt>{role}</dt>
                        <dd>{person}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
