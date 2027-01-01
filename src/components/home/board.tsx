"use client";

import {
    AudioLines,
    Bell,
    BookOpen,
    CalendarDays,
    Check,
    DoorOpen,
    HandHeart,
    Monitor,
    Music,
    Repeat2,
    Send,
    WandSparkles,
    X,
    type LucideIcon,
} from "lucide-react";
import { useScene } from "@/components/motion/use-scene";
import { Tile, type Tone } from "@/components/site/tile";
import { fill } from "@/lib/home/fill";
import type { HomeContent, RoleId } from "@/lib/home/types";
import { BOARD_SCENES, tellBoard, type BoardNoteKind, type SeatStatus } from "./board-story";

const ROLES: Record<RoleId, { icon: LucideIcon; tone: Tone }> = {
    welcome: { icon: DoorOpen, tone: "green" },
    music: { icon: Music, tone: "blue" },
    preaching: { icon: BookOpen, tone: "navy" },
    sound: { icon: AudioLines, tone: "red" },
    projection: { icon: Monitor, tone: "blue" },
    streaming: { icon: Monitor, tone: "blue" },
    prayer: { icon: HandHeart, tone: "navy" },
};

const NOTES: Record<BoardNoteKind, LucideIcon> = {
    ready: Check,
    sent: Send,
    calendar: CalendarDays,
    alert: Bell,
    swap: Repeat2,
    generating: WandSparkles,
};

function SeatMark({ status }: { status: SeatStatus }) {
    if (status === "confirmed") return <Check className="icon" aria-hidden />;
    if (status === "declined") return <X className="icon" aria-hidden />;
    return (
        <>
            <i />
            <i />
            <i />
        </>
    );
}

export function Board({ content }: { content: HomeContent["board"] }) {
    const [ref, { scene, step, playing }] = useScene<HTMLDivElement>(BOARD_SCENES);
    const day = content.days[scene];
    const { seats, note } = tellBoard(content, scene, step);
    const confirmed = seats.filter((seat) => seat.status === "confirmed").length;
    const complete = confirmed === seats.length;
    const pop = playing ? "pop" : undefined;
    const NoteIcon = NOTES[note.kind];

    return (
        <div ref={ref} className="board">
            <div className="board__head">
                <div>
                    <CalendarDays className="icon" aria-hidden />
                    <b key={scene} className={pop}>
                        {day.service} <small>{day.date}</small>
                    </b>
                </div>
                <span className="board__count" data-complete={complete || undefined}>
                    {complete && <Check className="icon" aria-hidden />}
                    {complete ? content.allConfirmed : fill(content.someConfirmed, { count: confirmed, total: seats.length })}
                </span>
            </div>
            <div className="board__team">
                {seats.map(({ role, person, status }, index) => (
                    <div key={`${scene}-${index}`} className="seat" data-status={status}>
                        <Tile {...ROLES[role]} />
                        <small>{content.roles[role]}</small>
                        {person === null ? (
                            <b className="seat__empty" />
                        ) : (
                            <b key={person} className={pop}>
                                {person}
                            </b>
                        )}
                        <span key={status} className={`seat__mark ${pop ?? ""}`}>
                            <SeatMark status={status} />
                        </span>
                    </div>
                ))}
            </div>
            <div className="board__note">
                <NoteIcon className="icon" aria-hidden />
                <span key={note.text} className={pop}>
                    {note.text}
                </span>
            </div>
        </div>
    );
}
