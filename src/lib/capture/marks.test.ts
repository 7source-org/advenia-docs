import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cropAround, markAround, SCREEN_TARGETS, type CaptureMarks, type MarkBox } from "./marks";
import { CAPTURE_LOCALES, getGuideCapturePolicies } from "./policy";

const page = { width: 1440, height: 900 };

describe("screen marks", () => {
    it("wraps every element of a target with some room", () => {
        const boxes = [
            { x: 100, y: 50, width: 40, height: 20 },
            { x: 200, y: 60, width: 40, height: 30 },
        ];
        expect(markAround(boxes, page)).toEqual([94, 44, 152, 52]);
        expect(markAround([{ x: 0, y: 0, width: 1440, height: 900 }], page)).toEqual([2, 2, 1436, 896]);
    });

    it("keeps a small mark whole inside its close-up, even in a corner", () => {
        for (const mark of [
            [2, 2, 100, 40],
            [1330, 850, 100, 40],
            [700, 400, 100, 40],
        ] satisfies MarkBox[]) {
            const [x, y, width, height] = cropAround(mark, page);
            expect(mark[0]).toBeGreaterThanOrEqual(x);
            expect(mark[1]).toBeGreaterThanOrEqual(y);
            expect(mark[0] + mark[2]).toBeLessThanOrEqual(x + width);
            expect(mark[1] + mark[3]).toBeLessThanOrEqual(y + height);
            expect(x + width).toBeLessThanOrEqual(page.width);
            expect(y + height).toBeLessThanOrEqual(page.height);
        }
    });

    it("shows the start of a mark larger than the close-up", () => {
        const [x, y, width] = cropAround([282, 170, 1140, 500], page);
        expect([x, y, width]).toEqual([270, 158, 720]);
    });

    it("has a published position for every target in every language", () => {
        const marks = JSON.parse(readFileSync("public/images/guides/marks.json", "utf8")) as CaptureMarks;
        const screens = getGuideCapturePolicies("hope-central").map(({ id }) => id);
        expect(screens).toEqual(expect.arrayContaining(Object.keys(SCREEN_TARGETS)));
        for (const screen of screens) {
            for (const locale of CAPTURE_LOCALES) {
                expect(Object.keys(marks[screen]?.[locale]?.targets ?? {})).toEqual(Object.keys(SCREEN_TARGETS[screen] ?? {}));
            }
        }
    });
});
