import { Sparkles } from "lucide-react";
import { PauseButton } from "@/components/motion/pause-button";
import { EmbraceHands } from "@/components/site/embrace";
import { SiteHeader } from "@/components/site/site-header";
import type { HomeContent } from "@/lib/home/types";
import type { RouteLocale } from "@/lib/i18n/config";
import { Board } from "./board";

export function Hero({ locale, content }: { locale: RouteLocale; content: HomeContent }) {
    const { hero, board, motion } = content;
    return (
        <div className="hero">
            <header>
                <SiteHeader locale={locale} />
            </header>
            <div className="wrap hero__text">
                <h1>{hero.title}</h1>
                <p>{hero.lead}</p>
                <div className="hero__actions">
                    <a className="button button--white" href="#features">
                        {hero.seeFeatures}
                    </a>
                    <a className="button button--outline" href="#assistant">
                        <Sparkles className="icon" aria-hidden />
                        {hero.meetAssistant}
                    </a>
                </div>
            </div>
            <div className="wrap hero__board">
                <Board content={board} />
                <PauseButton labels={motion} />
            </div>
            <EmbraceHands />
        </div>
    );
}
