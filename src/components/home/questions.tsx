import { ChevronDown } from "lucide-react";
import type { HomeContent } from "@/lib/home/types";

/** Keeps the address /#privacy, which other pages link to. */
const GROUP_IDS = ["about", "daily-use", "privacy", "installation"];

function Answer({ text }: { text: string }) {
    return <p>{text.split("*").map((part, index) => (index % 2 === 1 ? <i key={index}>{part}</i> : part))}</p>;
}

export function Questions({ content }: { content: HomeContent["questions"] }) {
    return (
        <section className="wrap questions" id="questions">
            <h2>{content.heading}</h2>
            {content.groups.map(({ title, items }, index) => (
                <div key={title} className="questions__group" id={GROUP_IDS[index]}>
                    <h3>{title}</h3>
                    <div>
                        {items.map(({ question, answer }) => (
                            <details key={question}>
                                <summary>
                                    {question}
                                    <ChevronDown className="icon" aria-hidden />
                                </summary>
                                <Answer text={answer} />
                            </details>
                        ))}
                    </div>
                </div>
            ))}
        </section>
    );
}
