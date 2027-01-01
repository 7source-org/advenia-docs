import { Check } from "lucide-react";
import { LitList } from "@/components/motion/lit-list";
import type { HomeContent } from "@/lib/home/types";
import { CostDrawing } from "./cost-drawings";

const PARTS = [
    { id: "system", price: "free" },
    { id: "server", price: "paid" },
    { id: "address", price: "paid" },
    { id: "mail", price: "paid" },
    { id: "extras", price: "optional" },
] as const;

export function Cost({ content }: { content: HomeContent["cost"] }) {
    return (
        <section className="cost" id="cost">
            <div className="wrap">
                <h2>{content.heading}</h2>
                <p className="lead">{content.lead}</p>
            </div>
            <div className="cost__street">
                <LitList
                    className="wrap"
                    interval={2600}
                    items={PARTS.map(({ id, price }) => {
                        const part = content.parts[id];
                        return {
                            key: id,
                            content: (
                                <>
                                    <CostDrawing part={id} domain={content.domain} />
                                    <div>
                                        <span className="cost__price" data-price={price}>
                                            {part.price}
                                        </span>
                                        <h3>{part.title}</h3>
                                        <p>{part.text}</p>
                                        {part.tip && (
                                            <p className="cost__tip">
                                                <Check className="icon" aria-hidden />
                                                <span>{part.tip}</span>
                                            </p>
                                        )}
                                    </div>
                                </>
                            ),
                        };
                    })}
                />
            </div>
        </section>
    );
}
