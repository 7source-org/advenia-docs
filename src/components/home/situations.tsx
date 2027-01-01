import { LitList } from "@/components/motion/lit-list";
import type { HomeContent } from "@/lib/home/types";
import { GroupChat } from "./group-chat";

export function Situations({ content }: { content: HomeContent["situations"] }) {
    return (
        <section className="wrap situations" id="situations">
            <h2>{content.heading}</h2>
            <div className="situations__body">
                <GroupChat groups={content.groups} />
                <LitList
                    className="situations__list"
                    interval={1100}
                    items={content.items.map(({ face, title, text }) => ({
                        key: title,
                        content: (
                            <>
                                <span className="situations__face" aria-hidden>
                                    {face}
                                </span>
                                <div>
                                    <b>{title}</b>
                                    <p>{text}</p>
                                </div>
                            </>
                        ),
                    }))}
                />
            </div>
        </section>
    );
}
