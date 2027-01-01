import { describe, expect, it } from "vitest";
import { FIRST_POSITION, FINISHED_POSITION, nextPosition, type Scene } from "./scene-clock";

const scenes: Scene[] = [
    { marks: [100, 250], length: 400 },
    { marks: [50], length: 90 },
];

describe("nextPosition", () => {
    it("waits for the time between two marks", () => {
        expect(nextPosition(scenes, FIRST_POSITION)).toEqual({ wait: 100, position: { scene: 0, step: 1 } });
        expect(nextPosition(scenes, { scene: 0, step: 1 })).toEqual({ wait: 150, position: { scene: 0, step: 2 } });
    });

    it("holds the finished scene before it moves to the next one", () => {
        expect(nextPosition(scenes, { scene: 0, step: 2 })).toEqual({ wait: 150, position: { scene: 1, step: 0 } });
    });

    it("returns to the first scene after the last one", () => {
        expect(nextPosition(scenes, { scene: 1, step: 1 })).toEqual({ wait: 40, position: { scene: 0, step: 0 } });
    });

    it("treats the stopped position as the end of a scene", () => {
        expect(nextPosition(scenes, FINISHED_POSITION)).toEqual({ wait: 150, position: { scene: 1, step: 0 } });
    });
});
