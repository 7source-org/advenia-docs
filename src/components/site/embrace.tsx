/* Background shapes drawn from the open hands of the Advenia symbol. Decoration only. */

const HAND_PATHS = [
    "M-60 60C-20 260 160 330 330 372 470 408 520 500 520 640H-60Z",
    "M-60 220C10 380 150 440 300 470 410 494 452 560 452 640H-60Z",
    "M-60 400C10 490 110 530 230 552 320 568 350 600 352 640H-60Z",
];

/** In a 600 by 400 box, from the back to the front. */
export const CORNER_PATHS = [
    "M600 20C560 210 440 270 310 292 200 312 160 350 160 400H600Z",
    "M600 150C560 270 480 310 390 326 310 340 280 366 280 400H600Z",
    "M600 270C570 330 520 350 470 360 420 370 400 382 400 400H600Z",
];

function Hand() {
    return HAND_PATHS.map((path, index) => (
        <g key={path} className={`embrace__layer embrace__layer--${index + 1}`}>
            <path d={path} />
        </g>
    ));
}

/** Two hands rising from the lower corners of a royal section. */
export function EmbraceHands() {
    return (
        <svg className="embrace" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" aria-hidden>
            <Hand />
            <g transform="translate(1440) scale(-1 1)">
                <Hand />
            </g>
        </svg>
    );
}

/** Two hands that meet under a picture. */
export function EmbraceCup() {
    return (
        <svg className="embrace" viewBox="0 0 600 500" preserveAspectRatio="xMidYMax slice" aria-hidden>
            <g className="embrace__back">
                <path d="M-20 110C10 300 130 360 230 384 280 398 294 440 294 500H-20Z" />
                <path d="M620 110C590 300 470 360 370 384 320 398 306 440 306 500H620Z" />
            </g>
            <g className="embrace__front">
                <path d="M-20 270C20 390 110 430 190 446 230 454 240 474 240 500H-20Z" />
                <path d="M620 270C580 390 490 430 410 446 370 454 360 474 360 500H620Z" />
            </g>
        </svg>
    );
}

/** One hand in the corner of a soft header. */
export function EmbraceCorner() {
    return (
        <svg className="embrace-corner" viewBox="0 0 600 400" preserveAspectRatio="xMaxYMax meet" aria-hidden>
            {CORNER_PATHS.map((path) => (
                <path key={path} d={path} />
            ))}
        </svg>
    );
}
