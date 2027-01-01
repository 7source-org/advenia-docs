import { expect, it } from "vitest";
import { captureFrames, SHOWCASE_SCREENS, showcaseRoute } from "./frames";
import { getGuideCapturePolicies } from "./policy";

it("captures every required showcase screen once for English from the guide policies", () => {
    const expected = [
        "schedule-dark",
        "schedule-light",
        "schedule-phone-dark",
        "schedule-phone-light",
        "services-dark",
        "services-light",
        "start-dark",
        "start-light",
    ];
    const frames = getGuideCapturePolicies("hope-central").flatMap(({ id }) => captureFrames(id, "en", true));
    expect(frames.map(({ screenId }) => screenId).sort()).toEqual(expected);
    expect([...SHOWCASE_SCREENS].sort()).toEqual(expected);
});

it("keeps the original docs path and framing by default", () => {
    expect(captureFrames("member-church-home", "en", false)).toEqual([
        { screenId: "member-church-home", filePath: "member-church-home/en.png" },
    ]);
});

it("gives the full schedule and phone detail separate files in both themes", () => {
    const frames = captureFrames("church-admin-unified-schedule", "es-419", true);
    expect(frames.map((frame) => frame.filePath)).toEqual([
        "schedule-es-419-light.png",
        "schedule-phone-es-419-light.png",
        "schedule-es-419-dark.png",
        "schedule-phone-es-419-dark.png",
    ]);
    expect(frames[0]?.clip).toEqual({ x: 0, y: 0, width: 1440, height: 800 });
    expect(frames[1]?.clip).toEqual({ x: 264, y: 316, width: 592, height: 474 });
    expect(frames[3]?.clip).toEqual(frames[1]?.clip);
    expect(frames[3]?.theme).toBe("dark");
});

it("includes only the member home, services and unified schedule in the showcase", () => {
    expect(captureFrames("member-church-home", "pt-BR", true)[0]?.filePath).toBe("start-pt-BR-light.png");
    expect(captureFrames("church-admin-services", "en", true)[1]?.filePath).toBe("services-en-dark.png");
    expect(captureFrames("instance-admin-churches", "en", true)).toEqual([]);
});

it("shows the seeded Sabbath month on Services and Schedules across a month boundary", () => {
    expect(showcaseRoute("/hope-central/services", "2027-01-02")).toBe("/hope-central/services?month=2027-01");
    expect(showcaseRoute("/hope-central/schedules", "2027-01-02")).toBe("/hope-central/schedules?month=2027-01");
    expect(showcaseRoute("/hope-central", "2027-01-02")).toBe("/hope-central");
    expect(showcaseRoute("/hope-central/reports/participation", "2027-01-02")).toBe(
        "/hope-central/reports/participation?from=2026-12-01&to=2027-01-31",
    );
});
