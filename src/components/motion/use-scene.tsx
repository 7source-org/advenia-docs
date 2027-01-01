"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { FINISHED_POSITION, FIRST_POSITION, nextPosition, type Scene, type ScenePosition } from "./scene-clock";

interface Motion {
    playing: boolean;
    toggle: () => void;
}

const MotionContext = createContext<Motion>({ playing: false, toggle: () => {} });

const CALM_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToCalm(onChange: () => void) {
    const query = window.matchMedia(CALM_QUERY);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

/** Holds the one paused state of the page. The server and visitors who prefer reduced motion get finished scenes. */
export function MotionProvider({ className, children }: { className?: string; children: ReactNode }) {
    const calm = useSyncExternalStore(
        subscribeToCalm,
        () => window.matchMedia(CALM_QUERY).matches,
        () => true,
    );
    const [choice, setChoice] = useState<boolean | null>(null);
    const playing = choice ?? !calm;

    return (
        <MotionContext value={{ playing, toggle: () => setChoice(!playing) }}>
            <div className={className} data-motion={playing ? "playing" : "paused"}>
                {children}
            </div>
        </MotionContext>
    );
}

export function useMotion(): Motion {
    return useContext(MotionContext);
}

export interface SceneState extends ScenePosition {
    playing: boolean;
    /** Whether the scene has passed a mark. Always true while paused. */
    reached: (mark: number) => boolean;
    /** Attributes for an element that appears at a mark. They are absent while paused, so nothing stays hidden. */
    appearsAt: (mark: number) => { "data-appear"?: "waiting" | "shown" };
}

/** Plays the scenes in a loop while the element is on screen. Pass a list that keeps its identity between renders. */
export function useScene<T extends HTMLElement>(scenes: readonly Scene[]): [RefObject<T | null>, SceneState] {
    const { playing } = useMotion();
    const ref = useRef<T>(null);
    const [visible, setVisible] = useState(false);
    const [position, setPosition] = useState(FINISHED_POSITION);
    const running = playing && visible;

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const observer = new IntersectionObserver((entries) => setVisible(entries[entries.length - 1].isIntersecting), {
            threshold: 0.15,
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!running) return;
        let timer: ReturnType<typeof setTimeout>;
        const show = (current: ScenePosition) => {
            setPosition(current);
            const next = nextPosition(scenes, current);
            timer = setTimeout(() => show(next.position), next.wait);
        };
        timer = setTimeout(() => show(FIRST_POSITION), 0);
        return () => {
            clearTimeout(timer);
            setPosition(FINISHED_POSITION);
        };
    }, [running, scenes]);

    const current = running ? position : FINISHED_POSITION;
    const { marks } = scenes[current.scene];
    const elapsed = current.step > marks.length ? Number.POSITIVE_INFINITY : (marks[current.step - 1] ?? 0);
    const reached = (mark: number) => elapsed >= mark;
    return [
        ref,
        {
            ...current,
            playing: running,
            reached,
            appearsAt: (mark) => (running ? { "data-appear": reached(mark) ? "shown" : "waiting" } : {}),
        },
    ];
}
