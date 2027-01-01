import { every, type Scene } from "@/components/motion/scene-clock";
import type { HomeContent, RoleId } from "@/lib/home/types";

export type SeatStatus = "confirmed" | "declined" | "waiting";
export type BoardNoteKind = "ready" | "sent" | "calendar" | "alert" | "swap" | "generating";

export interface Seat {
    role: RoleId;
    /** Null while the seat is still empty. */
    person: string | null;
    status: SeatStatus;
}

interface BoardMoment {
    seats: Seat[];
    note: { kind: BoardNoteKind; text: string };
}

/** Order in which the seats answer. */
const ANSWERS = [1, 0, 4, 2, 3];
const ANSWERS_AFTER_GENERATING = [2, 0, 1, 4, 3];
const REPLACED_SEAT = 4;
/** In the third story, five names appear and then the notices go out. */
const STEPS_BEFORE_ANSWERS = 6;

export const BOARD_SCENES: readonly Scene[] = [
    // The team answers, one by one.
    { marks: [...every(5, 900, 1300), 5400], length: 9000 },
    // Someone declines and a colleague takes the place.
    { marks: [2200, 4900, 7400], length: 11000 },
    // Advenia suggests the names, and then the team answers.
    { marks: [...every(5, 450, 1100), 3900, ...every(5, 700, 5000), 8300], length: 11500 },
];

/** What the board shows at one step of a story. Any step past the end is the finished board. */
export function tellBoard(board: HomeContent["board"], scene: number, step: number): BoardMoment {
    const seats = board.days[scene].team.map(({ role, person }): Seat => ({ role, person, status: "confirmed" }));
    const waitFor = (order: readonly number[], answered: number) =>
        order.slice(Math.max(0, answered)).forEach((seat) => (seats[seat].status = "waiting"));
    const ready = { kind: "ready", text: board.ready } as const;
    const sent = { kind: "sent", text: board.sent } as const;

    if (scene === 0) {
        waitFor(ANSWERS, step);
        return { seats, note: step > ANSWERS.length ? ready : sent };
    }

    if (scene === 1) {
        const { person, asked, fine, declined, requested, accepted } = board.replacement;
        const moments: (Omit<Seat, "role"> & BoardMoment["note"])[] = [
            { person, status: "confirmed", kind: "calendar", text: fine },
            { person, status: "declined", kind: "alert", text: declined },
            { person: asked, status: "waiting", kind: "swap", text: requested },
        ];
        const moment = moments[step];
        if (!moment) return { seats, note: { kind: "ready", text: accepted } };
        seats[REPLACED_SEAT] = { ...seats[REPLACED_SEAT], person: moment.person, status: moment.status };
        return { seats, note: { kind: moment.kind, text: moment.text } };
    }

    waitFor(ANSWERS_AFTER_GENERATING, step - STEPS_BEFORE_ANSWERS);
    seats.slice(step).forEach((seat) => (seat.person = null));
    if (step < STEPS_BEFORE_ANSWERS) return { seats, note: { kind: "generating", text: board.generating } };
    return { seats, note: step > STEPS_BEFORE_ANSWERS + ANSWERS.length ? ready : sent };
}
