import { z } from "zod";
import { PERSONA_ROLES, PRODUCT_LOCALES, type PersonaRole, type ProductLocale } from "@/lib/locales";
import rawFictionalChurch from "./fictional-church.json";

const LocalizedTextSchema = z.object({
    en: z.string().min(1),
    "pt-BR": z.string().min(1),
    "es-419": z.string().min(1),
});

const PersonRoleSchema = z.enum(PERSONA_ROLES);

const PersonSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.string().email(),
    roles: z.array(PersonRoleSchema).min(1),
    churchOffice: LocalizedTextSchema.optional(),
    hasLogin: z.boolean(),
    guest: z.boolean(),
    minorGuardian: z
        .object({
            name: z.string().min(1),
            email: z.string().email(),
        })
        .optional(),
    consentState: z.enum(["given", "pending", "notRequested", "refused"]),
    ministries: z.array(z.string().min(1)),
});

const PositionSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    localizedNames: LocalizedTextSchema,
    defaultCoverage: z.number().int().positive(),
    implicit: z.boolean(),
});

const MinistrySchema = z.object({
    id: z.string().min(1),
    catalogKey: z.string().min(1),
    name: z.string().min(1),
    localizedNames: LocalizedTextSchema,
    leaderIds: z.array(z.string().min(1)).min(1),
    positions: z.array(PositionSchema).min(1),
});

const ServiceSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    localizedNames: LocalizedTextSchema,
    kind: z.enum(["series-occurrence", "one-time"]),
    seriesName: z.string().min(1).optional(),
    weekday: z.enum(["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]),
    offsetWeeksFromNextSabbath: z.number().int().nonnegative(),
    startTime: z.string().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}$/),
    ministryIds: z.array(z.string().min(1)).min(1),
});

const AssignmentSchema = z.object({
    personId: z.string().min(1),
    positionId: z.string().min(1),
    response: z.enum(["pending", "confirmed", "declined"]),
});

const ScheduleSchema = z.object({
    id: z.string().min(1),
    serviceId: z.string().min(1),
    ministryId: z.string().min(1),
    status: z.enum(["draft", "published"]),
    assignments: z.array(AssignmentSchema).min(1),
});

const UnavailabilitySchema = z.object({
    id: z.string().min(1),
    personId: z.string().min(1),
    kind: z.enum(["date-range", "recurring-weekday"]),
    coversServiceId: z.string().min(1).optional(),
    weekday: z.enum(["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]).optional(),
    reason: LocalizedTextSchema,
});

const ConflictSchema = z.object({
    id: z.string().min(1),
    kind: z.enum(["overlapping-assignment", "unavailability"]),
    personId: z.string().min(1),
    serviceId: z.string().min(1),
    scheduleIds: z.array(z.string().min(1)).min(1),
    unavailabilityId: z.string().min(1).optional(),
    description: z.string().min(1),
});

const SwapSchema = z.object({
    id: z.string().min(1),
    ministryId: z.string().min(1),
    requesterId: z.string().min(1),
    requesterScheduleId: z.string().min(1),
    requesterPositionId: z.string().min(1),
    partnerId: z.string().min(1),
    partnerScheduleId: z.string().min(1),
    partnerPositionId: z.string().min(1),
    status: z.enum(["pending", "accepted", "declined"]),
    reason: LocalizedTextSchema,
});

const HandoverSchema = z.object({
    id: z.string().min(1),
    ministryId: z.string().min(1),
    scheduleId: z.string().min(1),
    positionId: z.string().min(1),
    fromPersonId: z.string().min(1),
    recipientId: z.string().min(1),
    status: z.enum(["pending", "accepted", "declined"]),
    reason: LocalizedTextSchema,
});

export const FictionalChurchSpecSchema = z.object({
    schemaVersion: z.literal(1),
    church: z.object({
        assistantName: z.string().min(1),
        slug: z.string().regex(/^[a-z0-9-]+$/),
        name: z.string().min(1),
        localizedNames: LocalizedTextSchema,
        country: z.string().length(2),
        timeZone: z.string().min(1),
        defaultLanguage: z.enum(PRODUCT_LOCALES),
        instanceDomain: z.string().min(1),
    }),
    people: z.array(PersonSchema).min(4),
    ministries: z.array(MinistrySchema).min(1),
    services: z.array(ServiceSchema).min(1),
    schedules: z.array(ScheduleSchema).min(1),
    unavailabilities: z.array(UnavailabilitySchema).min(1),
    conflicts: z.array(ConflictSchema).min(1),
    swaps: z.array(SwapSchema).min(1),
    handovers: z.array(HandoverSchema).min(1),
});

export type FictionalChurchSpec = z.infer<typeof FictionalChurchSpecSchema>;

export interface FictionalChurchValidationResult {
    valid: boolean;
    errors: string[];
}

export const FICTIONAL_CHURCH_SPEC: FictionalChurchSpec = FictionalChurchSpecSchema.parse(rawFictionalChurch);

const LOCALIZED_CHURCH_SLUGS: Record<ProductLocale, string> = {
    en: "hope-central",
    "pt-BR": "esperanca-central",
    "es-419": "esperanza-central",
};

export function churchSlugForLocale(locale: ProductLocale): string {
    return LOCALIZED_CHURCH_SLUGS[locale];
}

export function resolveRepresentativePerson(spec: FictionalChurchSpec, persona: PersonaRole): FictionalChurchSpec["people"][number] {
    const person = spec.people.find((entry) => entry.roles[0] === persona && entry.hasLogin);
    if (!person) {
        throw new Error(`Missing canonical person with login for persona "${persona}".`);
    }
    return person;
}

export function validateFictionalChurchSpec(spec: FictionalChurchSpec): FictionalChurchValidationResult {
    const errors: string[] = [];

    const parsed = FictionalChurchSpecSchema.safeParse(spec);
    if (!parsed.success) {
        for (const issue of parsed.error.issues) {
            errors.push(`${issue.path.join(".") || "spec"}: ${issue.message}`);
        }
        return { valid: false, errors };
    }

    const peopleById = new Map(spec.people.map((person) => [person.id, person]));
    const ministriesById = new Map(spec.ministries.map((ministry) => [ministry.id, ministry]));
    const servicesById = new Map(spec.services.map((service) => [service.id, service]));
    const schedulesById = new Map(spec.schedules.map((schedule) => [schedule.id, schedule]));
    const unavailabilitiesById = new Map(spec.unavailabilities.map((u) => [u.id, u]));

    for (const person of spec.people) {
        if (!person.email.endsWith("@example.org") && !person.email.endsWith("@example.com")) {
            errors.push(`Person "${person.id}" must use a synthetic RFC 2606 example domain email.`);
        }
        for (const ministryId of person.ministries) {
            if (!ministriesById.has(ministryId)) {
                errors.push(`Person "${person.id}" references unknown Ministry "${ministryId}".`);
            }
        }
    }

    for (const ministry of spec.ministries) {
        for (const leaderId of ministry.leaderIds) {
            if (!peopleById.has(leaderId)) {
                errors.push(`Ministry "${ministry.id}" references unknown leader "${leaderId}".`);
            }
        }
    }

    for (const service of spec.services) {
        for (const ministryId of service.ministryIds) {
            if (!ministriesById.has(ministryId)) {
                errors.push(`Service "${service.id}" references unknown Ministry "${ministryId}".`);
            }
        }
    }

    for (const schedule of spec.schedules) {
        const service = servicesById.get(schedule.serviceId);
        if (!service) {
            errors.push(`Schedule "${schedule.id}" references unknown Service "${schedule.serviceId}".`);
        }
        const ministry = ministriesById.get(schedule.ministryId);
        if (!ministry) {
            errors.push(`Schedule "${schedule.id}" references unknown Ministry "${schedule.ministryId}".`);
            continue;
        }
        const positionIds = new Set(ministry.positions.map((pos) => pos.id));
        for (const assignment of schedule.assignments) {
            if (!peopleById.has(assignment.personId)) {
                errors.push(`Schedule "${schedule.id}" references unknown Person "${assignment.personId}".`);
            }
            if (!positionIds.has(assignment.positionId)) {
                errors.push(`Schedule "${schedule.id}" references Position "${assignment.positionId}" not in Ministry "${ministry.id}".`);
            }
        }
    }

    for (const unavailability of spec.unavailabilities) {
        if (!peopleById.has(unavailability.personId)) {
            errors.push(`Unavailability "${unavailability.id}" references unknown Person "${unavailability.personId}".`);
        }
        if (unavailability.coversServiceId && !servicesById.has(unavailability.coversServiceId)) {
            errors.push(`Unavailability "${unavailability.id}" references unknown Service "${unavailability.coversServiceId}".`);
        }
    }

    for (const conflict of spec.conflicts) {
        if (!peopleById.has(conflict.personId)) {
            errors.push(`Conflict "${conflict.id}" references unknown Person "${conflict.personId}".`);
        }
        if (!servicesById.has(conflict.serviceId)) {
            errors.push(`Conflict "${conflict.id}" references unknown Service "${conflict.serviceId}".`);
        }
        for (const scheduleId of conflict.scheduleIds) {
            if (!schedulesById.has(scheduleId)) {
                errors.push(`Conflict "${conflict.id}" references unknown Schedule "${scheduleId}".`);
            }
        }
        if (conflict.unavailabilityId && !unavailabilitiesById.has(conflict.unavailabilityId)) {
            errors.push(`Conflict "${conflict.id}" references unknown Unavailability "${conflict.unavailabilityId}".`);
        }
    }

    for (const swap of spec.swaps) {
        if (!ministriesById.has(swap.ministryId)) {
            errors.push(`Swap "${swap.id}" references unknown Ministry "${swap.ministryId}".`);
        }
        if (!peopleById.has(swap.requesterId)) {
            errors.push(`Swap "${swap.id}" references unknown requester "${swap.requesterId}".`);
        }
        if (!peopleById.has(swap.partnerId)) {
            errors.push(`Swap "${swap.id}" references unknown partner "${swap.partnerId}".`);
        }
        const reqSchedule = schedulesById.get(swap.requesterScheduleId);
        const partnerSchedule = schedulesById.get(swap.partnerScheduleId);
        if (!reqSchedule) {
            errors.push(`Swap "${swap.id}" references unknown requester Schedule "${swap.requesterScheduleId}".`);
        }
        if (!partnerSchedule) {
            errors.push(`Swap "${swap.id}" references unknown partner Schedule "${swap.partnerScheduleId}".`);
        }
        if (reqSchedule && partnerSchedule && reqSchedule.ministryId !== partnerSchedule.ministryId) {
            errors.push(`Swap "${swap.id}" must trade Assignments within the same Ministry.`);
        }
    }

    for (const handover of spec.handovers) {
        if (!ministriesById.has(handover.ministryId)) {
            errors.push(`Handover "${handover.id}" references unknown Ministry "${handover.ministryId}".`);
        }
        if (!peopleById.has(handover.fromPersonId)) {
            errors.push(`Handover "${handover.id}" references unknown sender "${handover.fromPersonId}".`);
        }
        const recipient = peopleById.get(handover.recipientId);
        if (!recipient) {
            errors.push(`Handover "${handover.id}" references unknown recipient "${handover.recipientId}".`);
        } else if (!recipient.ministries.includes(handover.ministryId)) {
            errors.push(`Handover "${handover.id}" recipient "${handover.recipientId}" must serve in Ministry "${handover.ministryId}".`);
        }
        const schedule = schedulesById.get(handover.scheduleId);
        if (!schedule) {
            errors.push(`Handover "${handover.id}" references unknown Schedule "${handover.scheduleId}".`);
        } else {
            const recipientAlreadyOnPosition = schedule.assignments.some(
                (a) => a.personId === handover.recipientId && a.positionId === handover.positionId,
            );
            if (recipientAlreadyOnPosition) {
                errors.push(
                    `Handover "${handover.id}" recipient "${handover.recipientId}" is already assigned to Position "${handover.positionId}" on Schedule "${schedule.id}".`,
                );
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}
