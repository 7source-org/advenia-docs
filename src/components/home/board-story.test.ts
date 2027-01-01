import { describe, expect, it } from "vitest";
import { HOME_CONTENT } from "@/lib/home/content";
import { BOARD_SCENES, tellBoard } from "./board-story";

const board = HOME_CONTENT.en.board;
const FINISHED = Number.POSITIVE_INFINITY;
const SICK_SEAT = 4;

describe("tellBoard", () => {
    it.each([0, 1, 2])("ends story %i with the whole team confirmed", (scene) => {
        const { seats } = tellBoard(board, scene, FINISHED);
        expect(seats.map((seat) => seat.status)).toEqual(Array(5).fill("confirmed"));
        expect(seats.map((seat) => seat.person)).toEqual(board.days[scene].team.map(({ person }) => person));
    });

    it("collects one answer per step in the first story", () => {
        const confirmed = [0, 1, 2, 3, 4, 5].map(
            (step) => tellBoard(board, 0, step).seats.filter((seat) => seat.status === "confirmed").length,
        );
        expect(confirmed).toEqual([0, 1, 2, 3, 4, 5]);
    });

    it("replaces the person who declines in the second story", () => {
        const seat = (step: number) => tellBoard(board, 1, step).seats[SICK_SEAT];
        expect(seat(0)).toMatchObject({ person: "Lucas", status: "confirmed" });
        expect(seat(1)).toMatchObject({ person: "Lucas", status: "declined" });
        expect(seat(2)).toMatchObject({ person: "Tiago?", status: "waiting" });
        expect(seat(3)).toMatchObject({ person: "Tiago", status: "confirmed" });
    });

    it("fills the empty seats one by one in the third story", () => {
        const named = [0, 1, 5].map((step) => tellBoard(board, 2, step).seats.filter((seat) => seat.person !== null).length);
        expect(named).toEqual([0, 1, 5]);
    });

    it("has a scene for each day", () => {
        expect(BOARD_SCENES).toHaveLength(board.days.length);
    });
});
