import { describe, expect, it } from "vitest";
import { FICTIONAL_CHURCH_SPEC, validateFictionalChurchSpec, type FictionalChurchSpec } from "./spec";

describe("canonical fictional Church specification", () => {
    it("validates the checked-in fictional Church specification with complete cross-role entities", () => {
        const result = validateFictionalChurchSpec(FICTIONAL_CHURCH_SPEC);

        expect(result.valid).toBe(true);
        expect(result.errors).toEqual([]);

        expect(FICTIONAL_CHURCH_SPEC.church.slug).toBe("esperanca-central");
        expect(FICTIONAL_CHURCH_SPEC.people.some((p) => p.roles.includes("instanceAdministrator"))).toBe(true);
        expect(FICTIONAL_CHURCH_SPEC.people.some((p) => p.roles.includes("churchAdministrator"))).toBe(true);
        expect(FICTIONAL_CHURCH_SPEC.people.some((p) => p.roles.includes("ministryLeader"))).toBe(true);
        expect(FICTIONAL_CHURCH_SPEC.people.some((p) => p.roles.includes("member"))).toBe(true);
        expect(FICTIONAL_CHURCH_SPEC.ministries.length).toBeGreaterThanOrEqual(3);
        expect(FICTIONAL_CHURCH_SPEC.services.length).toBeGreaterThanOrEqual(2);
        expect(FICTIONAL_CHURCH_SPEC.schedules.length).toBeGreaterThanOrEqual(3);
        expect(FICTIONAL_CHURCH_SPEC.conflicts.length).toBeGreaterThanOrEqual(2);
        expect(FICTIONAL_CHURCH_SPEC.unavailabilities.length).toBeGreaterThanOrEqual(1);
        expect(FICTIONAL_CHURCH_SPEC.swaps.length).toBeGreaterThanOrEqual(1);
        expect(FICTIONAL_CHURCH_SPEC.handovers.length).toBeGreaterThanOrEqual(1);
    });

    it("rejects referential errors across Ministries, Positions, Schedules, Conflicts, Swaps, and Handovers", () => {
        const broken: FictionalChurchSpec = structuredClone(FICTIONAL_CHURCH_SPEC);
        broken.schedules[0]!.assignments[0]!.personId = "non-existent-person";
        broken.swaps[0]!.requesterId = "non-existent-requester";
        broken.handovers[0]!.recipientId = "non-existent-recipient";
        broken.conflicts[0]!.personId = "non-existent-conflict-person";

        const result = validateFictionalChurchSpec(broken);

        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes("non-existent-person"))).toBe(true);
        expect(result.errors.some((e) => e.includes("non-existent-requester"))).toBe(true);
        expect(result.errors.some((e) => e.includes("non-existent-recipient"))).toBe(true);
        expect(result.errors.some((e) => e.includes("non-existent-conflict-person"))).toBe(true);
    });

    it("rejects a Handover whose recipient is already assigned to the same Position on that Schedule", () => {
        const broken: FictionalChurchSpec = structuredClone(FICTIONAL_CHURCH_SPEC);
        const handover = broken.handovers[0]!;
        const schedule = broken.schedules.find((s) => s.id === handover.scheduleId)!;
        const assignment = schedule.assignments.find((a) => a.personId === handover.fromPersonId)!;
        handover.recipientId = assignment.personId;

        const result = validateFictionalChurchSpec(broken);

        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes("Handover") && e.includes("already assigned"))).toBe(true);
    });
});
