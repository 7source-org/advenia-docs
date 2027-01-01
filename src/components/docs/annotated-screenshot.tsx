"use client";

import { Search } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { DocsContent } from "@/lib/docs/content-types";
import { toLanguageTag, type RouteLocale } from "@/lib/i18n/config";
import { Dialog } from "./dialog";

interface ScreenshotAnnotation {
    number: number;
    /** Horizontal position as percentage of image width (0-100). */
    x: number;
    /** Vertical position as percentage of image height (0-100). */
    y: number;
    label: string;
    description: string;
}

export interface AnnotatedScreenshotProps {
    screenId: string;
    locale: RouteLocale;
    alt: string;
    caption: string;
    annotations?: ScreenshotAnnotation[];
}

interface FigureProps extends AnnotatedScreenshotProps {
    content: DocsContent["figure"];
}

export function AnnotatedScreenshot(props: FigureProps) {
    const [enlarged, setEnlarged] = useState(false);
    const { content } = props;
    return (
        <>
            <Screenshot {...props} onEnlarge={() => setEnlarged(true)} />
            <Dialog
                open={enlarged}
                onClose={() => setEnlarged(false)}
                label={content.enlarged}
                closeLabel={content.close}
                className="docs-viewer">
                <Screenshot {...props} />
            </Dialog>
        </>
    );
}

/** A pin near the edge moves inside, so the frame does not cut it. */
const toPinPosition = (percentage: number) => `clamp(var(--pin-room), ${percentage}%, 100% - var(--pin-room))`;

function Screenshot({ screenId, locale, alt, caption, annotations = [], content, onEnlarge }: FigureProps & { onEnlarge?: () => void }) {
    const [current, setCurrent] = useState<number | null>(null);
    const point = annotations.find(({ number }) => number === current);
    const toggle = (number: number) => setCurrent((previous) => (previous === number ? null : number));
    const zoom = point ? ({ transformOrigin: `${point.x}% ${point.y}%` } satisfies CSSProperties) : undefined;

    return (
        <figure className="screen" data-annotated-screenshot={screenId} data-zoomed={point ? true : undefined}>
            <div className="screen__frame">
                <div className="screen__image" style={zoom}>
                    {/* A native img keeps the localized screenshots out of the image optimizer. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={`/images/guides/${screenId}/${toLanguageTag(locale)}.png`}
                        alt={alt}
                        width={1440}
                        height={900}
                        loading="lazy"
                    />
                    {/* A shortcut for the mouse. Near pins can be too close on a phone, so the list below is the real control. */}
                    {annotations.map(({ number, x, y }) => (
                        <button
                            key={number}
                            type="button"
                            className="screen__pin"
                            style={{ left: toPinPosition(x), top: toPinPosition(y) }}
                            data-current={number === current || undefined}
                            aria-hidden
                            tabIndex={-1}
                            onClick={() => toggle(number)}>
                            {number}
                        </button>
                    ))}
                </div>
            </div>
            <figcaption>
                <div className="screen__caption">
                    <p>{caption}</p>
                    {onEnlarge && (
                        <button type="button" className="screen__enlarge" onClick={onEnlarge}>
                            <Search className="icon" aria-hidden />
                            {content.enlarge}
                        </button>
                    )}
                </div>
                {annotations.length > 0 && (
                    <ol>
                        {annotations.map(({ number, label, description }) => (
                            <li key={number}>
                                <button type="button" aria-pressed={number === current} onClick={() => toggle(number)}>
                                    <span className="screen__number">{number}</span>
                                    <span>
                                        <b>{label}</b> {description}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ol>
                )}
            </figcaption>
        </figure>
    );
}
