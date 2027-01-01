import { toLanguageTag, type RouteLocale } from "@/lib/i18n/config";

export interface ScreenshotAnnotation {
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

export function AnnotatedScreenshot({ screenId, locale, alt, caption, annotations = [] }: AnnotatedScreenshotProps) {
    const productLocale = toLanguageTag(locale);
    const src = `/images/guides/${screenId}/${productLocale}.png`;

    return (
        <figure data-annotated-screenshot={screenId}>
            {/* A native img keeps the localized screenshots out of the image optimizer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} width={1440} height={900} loading="lazy" />
            <figcaption>
                <p>{caption}</p>
                {annotations.length > 0 ? (
                    <ol>
                        {annotations.map((item) => (
                            <li key={item.number}>
                                <strong>{item.label}:</strong> {item.description}
                            </li>
                        ))}
                    </ol>
                ) : null}
            </figcaption>
        </figure>
    );
}
