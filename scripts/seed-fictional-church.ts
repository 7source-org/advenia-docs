import type { APIRequestContext, APIResponse, Browser, BrowserContext } from "playwright";
import { DESKTOP_CAPTURE_VIEWPORT } from "../src/lib/capture/policy";
import {
    FICTIONAL_CHURCH_SPEC,
    churchSlugForLocale,
    resolveRepresentativePerson,
    validateFictionalChurchSpec,
    type FictionalChurchSpec,
} from "../src/lib/fictional-church/spec";
import type { ProductLocale } from "../src/lib/locales";

export interface PersonaCredentials {
    name: string;
    email: string;
    password: string;
}

export interface SeedOptions {
    baseUrl: string;
    mailpitUrl: string;
    admin: PersonaCredentials;
    personaPassword: string;
    reseed: boolean;
    skipAssistant?: boolean;
}

type Weekday = FictionalChurchSpec["services"][number]["weekday"];

const WEEKDAY_NUMBER: Record<Weekday, number> = {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
};

async function assertOk(res: APIResponse, action: string): Promise<APIResponse> {
    if (!res.ok()) {
        throw new Error(`Failed to ${action} (HTTP ${res.status()}): ${await res.text()}`);
    }
    return res;
}

export function nextSabbathDate(offsetWeeks: number, weekday: Weekday): string {
    const now = new Date();
    const day = now.getUTCDay();
    const daysUntilSaturday = (6 - day + 7) % 7 || 7;
    const sabbath = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysUntilSaturday));
    sabbath.setUTCDate(sabbath.getUTCDate() + offsetWeeks * 7);
    const delta = WEEKDAY_NUMBER[weekday] - 6;
    if (delta !== 0) {
        sabbath.setUTCDate(sabbath.getUTCDate() + delta);
    }
    return sabbath.toISOString().slice(0, 10);
}

async function waitForInvitationToken(mailpitUrl: string, recipientEmail: string, sentAfterMs: number): Promise<string> {
    const deadline = Date.now() + 25_000;
    while (Date.now() < deadline) {
        const res = await fetch(`${mailpitUrl}/api/v1/search?query=${encodeURIComponent(`to:"${recipientEmail}"`)}`);
        if (res.ok) {
            const payload = (await res.json()) as {
                messages?: { ID: string; Subject: string; Created: string }[];
            };
            const invitationMsg = payload.messages?.find(
                (m) => /invit|convid/i.test(m.Subject) && Date.parse(m.Created) >= sentAfterMs - 2_000,
            );
            if (invitationMsg) {
                const detailRes = await fetch(`${mailpitUrl}/api/v1/message/${invitationMsg.ID}`);
                if (detailRes.ok) {
                    const detail = (await detailRes.json()) as { Text?: string; HTML?: string };
                    const body = `${detail.Text ?? ""}\n${detail.HTML ?? ""}`;
                    const match = body.match(/\/invitation\/([A-Za-z0-9_-]+)/);
                    if (match?.[1]) {
                        return match[1];
                    }
                }
            }
        }
        await new Promise((resolve) => setTimeout(resolve, 400));
    }
    throw new Error(`Timed out waiting for Invitation email to ${recipientEmail} in Mailpit (${mailpitUrl}).`);
}

export async function signInOrSignUpPersona(
    browser: Browser,
    baseUrl: string,
    person: PersonaCredentials,
    allowSignUp: boolean,
    deviceScaleFactor = 1,
): Promise<BrowserContext> {
    const context = await browser.newContext({
        baseURL: baseUrl,
        viewport: DESKTOP_CAPTURE_VIEWPORT,
        deviceScaleFactor,
        storageState: { cookies: [], origins: [] },
    });

    let signInRes = await context.request.post("/api/auth/sign-in/email", {
        data: { email: person.email, password: person.password },
        headers: { Origin: baseUrl },
    });

    for (let attempt = 0; attempt < 8 && signInRes.status() === 429; attempt += 1) {
        const retryAfterRaw = Number.parseInt(signInRes.headers()["retry-after"] ?? "11", 10);
        const waitMs = (Number.isFinite(retryAfterRaw) && retryAfterRaw > 0 ? retryAfterRaw : 11) * 1000 + 500;
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        signInRes = await context.request.post("/api/auth/sign-in/email", {
            data: { email: person.email, password: person.password },
            headers: { Origin: baseUrl },
        });
    }

    if (signInRes.ok()) {
        return context;
    }

    if (!allowSignUp || signInRes.status() === 429) {
        throw new Error(`Failed to sign in as ${person.email} (HTTP ${signInRes.status()}).`);
    }

    await assertOk(
        await context.request.post("/api/auth/sign-up/email", {
            data: { name: person.name, email: person.email, password: person.password },
            headers: { Origin: baseUrl },
        }),
        `sign up ${person.email}`,
    );

    return context;
}

async function acceptLatestInvitation(mailpitUrl: string, email: string, context: BrowserContext, sentAfterMs: number): Promise<string> {
    const token = await waitForInvitationToken(mailpitUrl, email, sentAfterMs);
    const res = await assertOk(
        await context.request.post(`/api/v1/invitations/${token}/accept`, { data: {} }),
        `accept invitation for ${email}`,
    );
    const body = (await res.json()) as { personId: string };
    return body.personId;
}

async function findExistingChurchBySlug(
    adminApi: APIRequestContext,
    slug: string,
): Promise<{ id: string; slug: string; name: string } | null> {
    const res = await assertOk(
        await adminApi.get(`/api/v1/churches?search=${encodeURIComponent(slug)}&pageSize=50`),
        `list Churches for "${slug}"`,
    );
    const { data } = (await res.json()) as { data: { id: string; slug: string; name: string }[] };
    return data.find((church) => church.slug === slug) ?? null;
}

interface PublishedScheduleSnapshot {
    serviceId: string;
    ministryId: string;
    publishedAt: string | null;
    assignments: { id: string; personId: string; positionId: string }[];
}

const ASSISTANT_COPY: Record<
    ProductLocale,
    { category: string; sources: { title: string; question: string; text: string; published: boolean }[]; question: string }
> = {
    en: {
        category: "Church office",
        sources: [
            {
                title: "Office hours",
                question: "When is the Church office open?",
                text: "Tuesday and Thursday, from 14:00 to 18:00.",
                published: true,
            },
            {
                title: "Projection room key",
                question: "Where is the projection room key?",
                text: "In the key box at the Church office.",
                published: false,
            },
        ],
        question: "Is the Church office open on Tuesday?",
    },
    "pt-BR": {
        category: "Secretaria",
        sources: [
            {
                title: "Horário da secretaria",
                question: "Quando a secretaria está aberta?",
                text: "Terças e quintas, das 14h às 18h.",
                published: true,
            },
            {
                title: "Chave da sala de projeção",
                question: "Onde fica a chave da sala de projeção?",
                text: "Na caixa de chaves da secretaria.",
                published: false,
            },
        ],
        question: "A secretaria abre na terça?",
    },
    "es-419": {
        category: "Secretaría",
        sources: [
            {
                title: "Horario de secretaría",
                question: "¿Cuándo está abierta la secretaría?",
                text: "Martes y jueves, de 14:00 a 18:00.",
                published: true,
            },
            {
                title: "Llave de la sala de proyección",
                question: "¿Dónde está la llave de la sala de proyección?",
                text: "En la caja de llaves de la secretaría.",
                published: false,
            },
        ],
        question: "¿La secretaría abre el martes?",
    },
};

/** The Church's assistant, two knowledge sources and one conversation of a member, for the assistant's screens. */
async function seedAssistant(
    churchApi: APIRequestContext,
    churchId: string,
    locale: ProductLocale,
    memberApi: APIRequestContext,
): Promise<void> {
    const copy = ASSISTANT_COPY[locale];
    const assistant = `/api/v1/churches/${churchId}/assistant`;
    await assertOk(
        await churchApi.patch(assistant, {
            data: { enabled: true, knowledge: true, name: FICTIONAL_CHURCH_SPEC.church.assistantName, support: "help@example.org" },
        }),
        "enable the fictional Church assistant",
    );
    const category = (await (
        await assertOk(
            await churchApi.post(`${assistant}/knowledge/categories`, { data: { title: copy.category } }),
            "create the knowledge category",
        )
    ).json()) as { id: string };
    for (const source of copy.sources) {
        await assertOk(
            await churchApi.post(`${assistant}/knowledge/sources`, {
                data: { ...source, categoryId: category.id, visibility: "church" },
            }),
            `create the knowledge source "${source.title}"`,
        );
    }

    // The assistant answers only from sources that are already indexed.
    const deadline = Date.now() + 60_000;
    for (;;) {
        const list = (await (
            await assertOk(await churchApi.get(`${assistant}/knowledge/sources?pageSize=100`), "list the knowledge sources")
        ).json()) as { data: { status: string }[] };
        if (list.data.length === copy.sources.length && list.data.every((item) => item.status === "ready")) break;
        if (Date.now() > deadline) throw new Error("The knowledge sources were not indexed within 60 seconds");
        await new Promise((resolve) => setTimeout(resolve, 1_000));
    }

    // The member keeps the language of an earlier run, and the assistant answers in it.
    await assertOk(await memberApi.patch("/api/v1/me/preferences", { data: { locale } }), "set the member's language");
    const links = (await (await assertOk(await memberApi.get("/api/v1/me/assistant?pageSize=100"), "list the member's Links")).json()) as {
        data: { id: string; churchId: string }[];
    };
    const link = links.data.find((item) => item.churchId === churchId)!;
    await assertOk(await memberApi.patch(`/api/v1/me/assistant/${link.id}`, { data: { accepted: true } }), "accept the assistant");
    const conversations = `/api/v1/me/assistant/${link.id}/conversations`;
    const conversation = (await (await assertOk(await memberApi.post(conversations, { data: {} }), "start a conversation")).json()) as {
        id: string;
    };
    await assertOk(
        await memberApi.post(`${conversations}/${conversation.id}/messages`, { data: { content: copy.question } }),
        "ask the assistant",
    );
}

export async function seedCanonicalFictionalChurchForLocale(browser: Browser, locale: ProductLocale, options: SeedOptions): Promise<void> {
    const specCheck = validateFictionalChurchSpec(FICTIONAL_CHURCH_SPEC);
    if (!specCheck.valid) {
        throw new Error(`Invalid fictional Church specification:\n${specCheck.errors.join("\n")}`);
    }

    const slug = churchSlugForLocale(locale);
    const churchName = FICTIONAL_CHURCH_SPEC.church.localizedNames[locale];

    const adminContext = await signInOrSignUpPersona(browser, options.baseUrl, options.admin, false);
    const openContexts: BrowserContext[] = [adminContext];

    try {
        const existingChurch = await findExistingChurchBySlug(adminContext.request, slug);
        if (existingChurch) {
            if (!options.reseed) {
                console.log(`Canonical fictional Church "${slug}" already exists (${existingChurch.id}); reusing.`);
                return;
            }
            await assertOk(
                await adminContext.request.delete(`/api/v1/churches/${existingChurch.id}`, {
                    data: { name: existingChurch.name },
                }),
                `reset existing Church "${slug}"`,
            );
        }

        const churchAdminSpec = resolveRepresentativePerson(FICTIONAL_CHURCH_SPEC, "churchAdministrator");
        const instanceAdminSpec = resolveRepresentativePerson(FICTIONAL_CHURCH_SPEC, "instanceAdministrator");

        const churchAdminContext = await signInOrSignUpPersona(
            browser,
            options.baseUrl,
            { name: churchAdminSpec.name, email: churchAdminSpec.email, password: options.personaPassword },
            true,
        );
        openContexts.push(churchAdminContext);

        const churchCreatedAt = Date.now();
        const createChurchRes = await assertOk(
            await adminContext.request.post("/api/v1/churches", {
                data: {
                    name: churchName,
                    slug,
                    country: FICTIONAL_CHURCH_SPEC.church.country,
                    timeZone: FICTIONAL_CHURCH_SPEC.church.timeZone,
                    defaultLanguage: locale,
                    administratorEmail: churchAdminSpec.email,
                    administratorName: churchAdminSpec.name,
                    defaultMinistries: [],
                },
            }),
            `create Church "${slug}"`,
        );
        const church = (await createChurchRes.json()) as { id: string };
        const churchAdminPersonId = await acceptLatestInvitation(
            options.mailpitUrl,
            churchAdminSpec.email,
            churchAdminContext,
            churchCreatedAt,
        );

        const churchApi = churchAdminContext.request;
        const churchBase = `/api/v1/churches/${church.id}`;
        await assertOk(
            await churchApi.patch(churchBase, {
                data: {
                    requireConsent: false,
                    confirmationDeadlineDays: 2,
                    reminderDays: [3, 1],
                    dataProtectionContact: {
                        name: churchAdminSpec.name,
                        email: churchAdminSpec.email,
                        phone: null,
                    },
                },
            }),
            `configure Church "${slug}"`,
        );
        await assertOk(await churchApi.post(`${churchBase}/privacy-notice/publish`, { data: {} }), `publish Privacy notice for "${slug}"`);

        const personIds = new Map<string, string>([[churchAdminSpec.id, churchAdminPersonId]]);
        const personContexts = new Map<string, BrowserContext>([[churchAdminSpec.id, churchAdminContext]]);

        for (const personSpec of FICTIONAL_CHURCH_SPEC.people) {
            if (personSpec.id === churchAdminSpec.id || personSpec.id === instanceAdminSpec.id) {
                continue;
            }

            const regRes = await assertOk(
                await churchApi.post(`${churchBase}/persons`, {
                    data: {
                        name: personSpec.name,
                        email: personSpec.email,
                        guest: personSpec.guest,
                        ...(personSpec.churchOffice ? { churchOffice: personSpec.churchOffice[locale] } : {}),
                    },
                }),
                `register person "${personSpec.name}"`,
            );
            const registered = (await regRes.json()) as { id: string };

            if (personSpec.hasLogin) {
                const personContext = await signInOrSignUpPersona(
                    browser,
                    options.baseUrl,
                    { name: personSpec.name, email: personSpec.email, password: options.personaPassword },
                    true,
                );
                openContexts.push(personContext);
                personContexts.set(personSpec.id, personContext);

                const invitedAt = Date.now();
                await assertOk(
                    await churchApi.post(`${churchBase}/persons/${registered.id}/invitation`, {
                        data: { asChurchAdministrator: personSpec.roles.includes("churchAdministrator") },
                    }),
                    `invite "${personSpec.name}"`,
                );
                const linkedPersonId = await acceptLatestInvitation(options.mailpitUrl, personSpec.email, personContext, invitedAt);
                personIds.set(personSpec.id, linkedPersonId);
            } else {
                personIds.set(personSpec.id, registered.id);
            }
        }

        const ministryIds = new Map<string, string>();
        const positionIds = new Map<string, string>();

        for (const ministrySpec of FICTIONAL_CHURCH_SPEC.ministries) {
            const minRes = await assertOk(
                await churchApi.post(`${churchBase}/ministries`, {
                    data: { name: ministrySpec.localizedNames[locale] },
                }),
                `create Ministry "${ministrySpec.localizedNames[locale]}"`,
            );
            const ministry = (await minRes.json()) as { id: string };
            ministryIds.set(ministrySpec.id, ministry.id);

            for (const posSpec of ministrySpec.positions) {
                if (posSpec.implicit) {
                    const listPosRes = await assertOk(
                        await churchApi.get(`${churchBase}/ministries/${ministry.id}/positions`),
                        `list implicit Positions for "${ministrySpec.id}"`,
                    );
                    const posBody = (await listPosRes.json()) as { data?: { id: string }[] } | { id: string }[];
                    const items = Array.isArray(posBody) ? posBody : (posBody.data ?? []);
                    if (items[0]?.id) {
                        positionIds.set(posSpec.id, items[0].id);
                    }
                    continue;
                }
                const posRes = await assertOk(
                    await churchApi.post(`${churchBase}/ministries/${ministry.id}/positions`, {
                        data: { name: posSpec.localizedNames[locale], defaultCoverage: posSpec.defaultCoverage },
                    }),
                    `create Position "${posSpec.localizedNames[locale]}"`,
                );
                const pos = (await posRes.json()) as { id: string };
                positionIds.set(posSpec.id, pos.id);
            }

            for (const leaderSpecId of ministrySpec.leaderIds) {
                const leaderPersonId = personIds.get(leaderSpecId);
                if (!leaderPersonId) continue;
                await assertOk(
                    await churchApi.post(`${churchBase}/ministries/${ministry.id}/leaders`, {
                        data: { personId: leaderPersonId },
                    }),
                    `appoint leader "${leaderSpecId}" for "${ministrySpec.id}"`,
                );
            }

            for (const personSpec of FICTIONAL_CHURCH_SPEC.people) {
                if (!personSpec.ministries.includes(ministrySpec.id)) continue;
                const pid = personIds.get(personSpec.id);
                if (!pid) continue;
                await assertOk(
                    await churchApi.post(`${churchBase}/ministries/${ministry.id}/people`, {
                        data: { personId: pid },
                    }),
                    `add "${personSpec.id}" to Ministry "${ministrySpec.id}"`,
                );
            }
        }

        const serviceIds = new Map<string, string>();
        const serviceDates = new Map<string, string>();

        for (const serviceSpec of FICTIONAL_CHURCH_SPEC.services) {
            const localDate = nextSabbathDate(serviceSpec.offsetWeeksFromNextSabbath, serviceSpec.weekday);
            serviceDates.set(serviceSpec.id, localDate);

            const serviceMinistries = serviceSpec.ministryIds.map((mid) => {
                const ministryId = ministryIds.get(mid)!;
                const minSpec = FICTIONAL_CHURCH_SPEC.ministries.find((m) => m.id === mid)!;
                const positions = minSpec.positions
                    .map((pos) => positionIds.get(pos.id))
                    .filter((id): id is string => Boolean(id))
                    .map((positionId) => ({ positionId }));
                return positions.length > 0 ? { ministryId, positions } : { ministryId };
            });

            const svcRes = await assertOk(
                await churchApi.post(`${churchBase}/services`, {
                    data: {
                        name: serviceSpec.localizedNames[locale],
                        localDate,
                        startTime: serviceSpec.startTime,
                        endTime: serviceSpec.endTime,
                        endsNextDay: false,
                        ministries: serviceMinistries,
                    },
                }),
                `create Service "${serviceSpec.localizedNames[locale]}"`,
            );
            const svc = (await svcRes.json()) as { id: string };
            serviceIds.set(serviceSpec.id, svc.id);
        }

        const scheduleSnapshots = new Map<string, PublishedScheduleSnapshot>();

        for (const schedSpec of FICTIONAL_CHURCH_SPEC.schedules) {
            const serviceId = serviceIds.get(schedSpec.serviceId)!;
            const ministryId = ministryIds.get(schedSpec.ministryId)!;

            for (const assignment of schedSpec.assignments) {
                const personId = personIds.get(assignment.personId)!;
                const positionId = positionIds.get(assignment.positionId)!;
                await assertOk(
                    await churchApi.post(`${churchBase}/schedules/${serviceId}/${ministryId}/assignments`, {
                        data: { personId, positionId },
                    }),
                    `assign "${assignment.personId}" on "${schedSpec.id}"`,
                );
            }

            if (schedSpec.status === "published") {
                const pubRes = await assertOk(
                    await churchApi.post(`${churchBase}/schedules/${serviceId}/${ministryId}/publish`),
                    `publish Schedule "${schedSpec.id}"`,
                );
                const published = (await pubRes.json()) as {
                    publishedAt: string | null;
                    positions: {
                        positionId: string | null;
                        assignments: { id: string; person: { personId: string } | null }[];
                    }[];
                };

                const flatAssignments = published.positions.flatMap((pos) =>
                    pos.assignments
                        .filter((a) => a.person !== null)
                        .map((a) => ({
                            id: a.id,
                            personId: a.person!.personId,
                            positionId: pos.positionId ?? "",
                        })),
                );

                scheduleSnapshots.set(schedSpec.id, {
                    serviceId,
                    ministryId,
                    publishedAt: published.publishedAt,
                    assignments: flatAssignments,
                });

                for (const assignment of schedSpec.assignments) {
                    if (assignment.response === "pending") continue;
                    const personCtx = personContexts.get(assignment.personId);
                    const realPersonId = personIds.get(assignment.personId);
                    const realPosId = positionIds.get(assignment.positionId);
                    if (!personCtx || !realPersonId || !published.publishedAt) continue;

                    const createdAssignment = flatAssignments.find(
                        (a) => a.personId === realPersonId && (!realPosId || a.positionId === realPosId),
                    );
                    if (!createdAssignment) continue;

                    await assertOk(
                        await personCtx.request.post(
                            `${churchBase}/schedules/${serviceId}/${ministryId}/assignments/${createdAssignment.id}/respond`,
                            {
                                data: {
                                    response: assignment.response === "confirmed" ? "confirm" : "decline",
                                    publishedAt: published.publishedAt,
                                },
                            },
                        ),
                        `record "${assignment.response}" response for "${assignment.personId}" on "${schedSpec.id}"`,
                    );
                }
            }
        }

        // Seed Unavailabilities (church-scoped so each locale Church carries its localized reason cleanly)
        for (const unavail of FICTIONAL_CHURCH_SPEC.unavailabilities) {
            const realPersonId = personIds.get(unavail.personId);
            if (!realPersonId) continue;
            if (unavail.kind === "date-range" && unavail.coversServiceId) {
                const date = serviceDates.get(unavail.coversServiceId);
                if (!date) continue;
                await assertOk(
                    await churchApi.post(`${churchBase}/persons/${realPersonId}/unavailabilities`, {
                        data: { kind: "dates", startDate: date, reason: unavail.reason[locale] },
                    }),
                    `record date Unavailability "${unavail.id}"`,
                );
            } else if (unavail.kind === "recurring-weekday" && unavail.weekday) {
                await assertOk(
                    await churchApi.post(`${churchBase}/persons/${realPersonId}/unavailabilities`, {
                        data: {
                            kind: "weekly",
                            weekday: WEEKDAY_NUMBER[unavail.weekday],
                            reason: unavail.reason[locale],
                        },
                    }),
                    `record weekly Unavailability "${unavail.id}"`,
                );
            }
        }

        // Seed canonical Swap
        for (const swap of FICTIONAL_CHURCH_SPEC.swaps) {
            const requesterCtx = personContexts.get(swap.requesterId);
            const reqSnap = scheduleSnapshots.get(swap.requesterScheduleId);
            const partnerSnap = scheduleSnapshots.get(swap.partnerScheduleId);
            const reqPersonId = personIds.get(swap.requesterId);
            const partnerPersonId = personIds.get(swap.partnerId);
            if (!requesterCtx || !reqSnap?.publishedAt || !partnerSnap?.publishedAt || !reqPersonId || !partnerPersonId) {
                continue;
            }
            const reqAssign = reqSnap.assignments.find((a) => a.personId === reqPersonId);
            const partnerAssign = partnerSnap.assignments.find((a) => a.personId === partnerPersonId);
            if (!reqAssign || !partnerAssign) continue;

            await assertOk(
                await requesterCtx.request.post(`${churchBase}/swaps`, {
                    data: {
                        kind: "swap",
                        requesterAssignmentId: reqAssign.id,
                        requesterSchedulePublishedAt: reqSnap.publishedAt,
                        targetAssignmentId: partnerAssign.id,
                        targetSchedulePublishedAt: partnerSnap.publishedAt,
                        reason: swap.reason[locale],
                    },
                }),
                `create Swap "${swap.id}"`,
            );
        }

        // Seed canonical Handover
        for (const handover of FICTIONAL_CHURCH_SPEC.handovers) {
            const senderCtx = personContexts.get(handover.fromPersonId);
            const snap = scheduleSnapshots.get(handover.scheduleId);
            const senderPersonId = personIds.get(handover.fromPersonId);
            const recipientPersonId = personIds.get(handover.recipientId);
            if (!senderCtx || !snap?.publishedAt || !senderPersonId || !recipientPersonId) continue;

            const senderAssign = snap.assignments.find((a) => a.personId === senderPersonId);
            if (!senderAssign) continue;

            await assertOk(
                await senderCtx.request.post(`${churchBase}/swaps`, {
                    data: {
                        kind: "handover",
                        requesterAssignmentId: senderAssign.id,
                        requesterSchedulePublishedAt: snap.publishedAt,
                        recipientPersonId,
                        reason: handover.reason[locale],
                    },
                }),
                `create Handover "${handover.id}"`,
            );
        }

        if (!options.skipAssistant) {
            await seedAssistant(churchApi, church.id, locale, personContexts.get("lucas-ferreira")!.request);
        }

        console.log(`Seeded canonical fictional Church "${slug}" (${locale}, ${church.id}) successfully.`);
    } finally {
        await Promise.all(openContexts.map((ctx) => ctx.close()));
    }
}
