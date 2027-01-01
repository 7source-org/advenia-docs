"use client";

import { Users } from "lucide-react";
import { every, type Scene } from "@/components/motion/scene-clock";
import { useScene } from "@/components/motion/use-scene";
import { Tile } from "@/components/site/tile";
import type { HomeContent } from "@/lib/home/types";

const MESSAGE_MARKS = every(9, 1100, -100);
const SCENES: Scene[] = Array.from({ length: 3 }, () => ({ marks: MESSAGE_MARKS.slice(1), length: 13800 }));

export function GroupChat({ groups }: { groups: HomeContent["situations"]["groups"] }) {
    const [ref, { scene, playing, appearsAt }] = useScene<HTMLDivElement>(SCENES);
    const { name, members, messages } = groups[scene];

    return (
        <div ref={ref} className="phone-chat">
            <div className="chat-head">
                <Tile icon={Users} tone="green" />
                <div>
                    <b key={name} className={playing ? "pop" : undefined}>
                        {name}
                    </b>
                    <small>{members}</small>
                </div>
            </div>
            <div className="chat">
                {messages.map(({ from, text }, index) => (
                    <p key={`${scene}-${index}`} className={from ? "bubble" : "bubble bubble--mine"} {...appearsAt(MESSAGE_MARKS[index])}>
                        {from && <b>{from}</b>}
                        {text}
                    </p>
                ))}
            </div>
        </div>
    );
}
