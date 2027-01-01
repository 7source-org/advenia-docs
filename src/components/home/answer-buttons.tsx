import { Check } from "lucide-react";

interface AnswerButtonsProps {
    accept: string;
    accepted: string;
    decline: string;
    pressed: boolean;
    answered: boolean;
}

/** A drawing of the two buttons in a notice. They are not controls of this page. */
export function AnswerButtons({ accept, accepted, decline, pressed, answered }: AnswerButtonsProps) {
    if (answered) {
        return (
            <div className="answer">
                <span className="answer__done pop">
                    <Check className="icon" aria-hidden />
                    {accepted}
                </span>
            </div>
        );
    }
    return (
        <div className="answer">
            <span className="answer__accept" data-pressed={pressed || undefined}>
                {accept}
            </span>
            <span className="answer__decline">{decline}</span>
        </div>
    );
}
