"use client";

import { Maximize2 } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { DocsContent } from "@/lib/docs/content-types";
import { cropAround, type MarkBox, type ScreenMarks } from "@/lib/capture/marks";
import { toLanguageTag, type RouteLocale } from "@/lib/i18n/config";
import { Dialog } from "./dialog";

interface ScreenshotAnnotation {
    /** The name of a measured element in `SCREEN_TARGETS`. */
    target: string;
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
    marks: ScreenMarks;
}

const WIDTH = 1440;

/** Places a mark inside an image that shows the `area` of the screen. */
function within([x, y, width, height]: MarkBox, area: MarkBox): CSSProperties {
    const [left, top, areaWidth, areaHeight] = area;
    return {
        left: `${(100 * (x - left)) / areaWidth}%`,
        top: `${(100 * (y - top)) / areaHeight}%`,
        width: `${(100 * width) / areaWidth}%`,
        height: `${(100 * height) / areaHeight}%`,
    };
}

export function AnnotatedScreenshot({ screenId, locale, alt, caption, annotations = [], content, marks }: FigureProps) {
    const [enlarged, setEnlarged] = useState(false);
    const folder = `/images/guides/${screenId}/${toLanguageTag(locale)}`;
    const points = annotations.map((annotation) => ({ ...annotation, mark: marks.targets[annotation.target]! }));
    const page = { width: WIDTH, height: marks.height };

    // Native img elements keep the localized screenshots out of the image optimizer.
    const screen = (
        <div className="screen__frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${folder}.png`} alt={alt} width={WIDTH} height={marks.height} loading="lazy" />
            {points.map(({ target, mark }, index) => (
                <span key={target} className="screen__mark" style={within(mark, [0, 0, WIDTH, marks.height])} aria-hidden>
                    <span className="screen__number" data-side={numberSide(mark)}>
                        {index + 1}
                    </span>
                </span>
            ))}
        </div>
    );

    return (
        <>
            <figure className="screen" data-annotated-screenshot={screenId}>
                <figcaption>{caption}</figcaption>
                {points.length === 0 ? (
                    screen
                ) : (
                    <ol>
                        {points.map(({ target, label, description, mark }, index) => {
                            const crop = cropAround(mark, page);
                            return (
                                <li key={target}>
                                    <div className="screen__crop">
                                        {/* The text beside it says what the close-up shows. */}
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={`${folder}-${target}.webp`} alt="" width={crop[2]} height={crop[3]} loading="lazy" />
                                        <span className="screen__mark" style={within(mark, crop)} aria-hidden />
                                    </div>
                                    <div className="screen__text">
                                        <span className="screen__number" aria-hidden>
                                            {index + 1}
                                        </span>
                                        <p>
                                            <b>{label}</b> {description}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                )}
                <button type="button" className="screen__enlarge" onClick={() => setEnlarged(true)}>
                    <Maximize2 className="icon" aria-hidden />
                    {points.length === 0 ? content.enlarge : content.whole}
                </button>
            </figure>
            <Dialog
                open={enlarged}
                onClose={() => setEnlarged(false)}
                label={content.enlarged}
                closeLabel={content.close}
                className="docs-viewer">
                <figure className="screen">
                    {screen}
                    {points.length > 0 && (
                        <ol className="screen__legend">
                            {points.map(({ target, label, description }, index) => (
                                <li key={target} className="screen__text">
                                    <span className="screen__number" aria-hidden>
                                        {index + 1}
                                    </span>
                                    <p>
                                        <b>{label}</b> {description}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    )}
                </figure>
            </Dialog>
        </>
    );
}

/** The number stays outside its mark, on a side with room, so it never covers the text. */
function numberSide([x, , width]: MarkBox): "left" | "right" | "inside" {
    if (x >= 60) return "left";
    return x + width <= WIDTH - 60 ? "right" : "inside";
}
