"use client";

import { Pause, Play } from "lucide-react";
import { useMotion } from "./use-scene";

export function PauseButton({ labels }: { labels: { pause: string; play: string } }) {
    const { playing, toggle } = useMotion();
    return (
        <button type="button" className="pause-button" onClick={toggle}>
            {playing ? <Pause className="icon" aria-hidden /> : <Play className="icon" aria-hidden />}
            {playing ? labels.pause : labels.play}
        </button>
    );
}
