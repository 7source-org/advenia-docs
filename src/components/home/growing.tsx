import { BookOpen, DoorOpen, Smartphone } from "lucide-react";
import { Tile, type Tone } from "@/components/site/tile";
import type { HomeContent } from "@/lib/home/types";

const LOOKS = [
    { icon: Smartphone, tone: "green" as Tone },
    { icon: DoorOpen, tone: "blue" as Tone },
    { icon: BookOpen, tone: "blue" as Tone },
];

export function Growing({ content }: { content: HomeContent["growing"] }) {
    return (
        <section className="wrap growing" id="news">
            <div className="growing__panel">
                <div>
                    <h2>{content.heading}</h2>
                    <p>{content.text}</p>
                </div>
                <ul>
                    {content.items.map(({ title, status }, index) => (
                        <li key={title}>
                            <Tile {...LOOKS[index]} />
                            <div>
                                <b>{title}</b>
                                <small>{status}</small>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
