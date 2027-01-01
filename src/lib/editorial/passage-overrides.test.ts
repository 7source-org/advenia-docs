import { describe, expect, it } from "vitest";
import {
    auditPassageOverrides,
    EDITORIAL_GLOSSARY,
    extractTaggedPassages,
    PASSAGE_OVERRIDES_STORE,
    resolveLocalizedPassages,
    type PassageOverride,
    type TaggedPassage,
} from "./passage-overrides";

describe("approved passage-level local wording vs language-wide glossary", () => {
    it("stores passage-level wording separately from the language-wide glossary", () => {
        expect(EDITORIAL_GLOSSARY.scope).toBe("language-wide-glossary");
        expect(PASSAGE_OVERRIDES_STORE.scope).toBe("passage-level-overrides");
        expect(PASSAGE_OVERRIDES_STORE.overrides.every((entry) => entry.scope === "passage")).toBe(true);
    });

    it("preserves an approved Spanish passage correction across a meaning-preserving English rewrite without spreading to unrelated passages", () => {
        const spanishOverride: PassageOverride = {
            id: "es-join-church-invitation-intro",
            scope: "passage",
            pageId: "getting-started-join-church",
            locale: "es",
            passageId: "invitation-link-intro",
            sourceMeaningId: "join-by-invitation-link:v1",
            approvedSourceExcerpt: "Open the Invitation link sent by your Church before creating your password.",
            approvedText: "Abre el enlace de invitación que te envió tu iglesia antes de elegir tu contraseña.",
            approvedBy: "maintainer",
            approvedAt: "2026-12-16",
            issueRef: "#42",
        };

        // Meaning-preserving English rewrite: wording changes, meaningId stays v1
        const rewrittenEnglishPassages: TaggedPassage[] = [
            {
                passageId: "invitation-link-intro",
                meaningId: "join-by-invitation-link:v1",
                text: "Start by selecting the Invitation link in your email so you can verify your Church before picking a password.",
            },
            {
                passageId: "unrelated-reminder-passage",
                meaningId: "invitation-expiration:v1",
                text: "If the Invitation link has expired, ask your Church administrator to send a fresh one.",
            },
        ];

        // Regenerated Spanish draft produced from the rewritten English
        const regeneratedSpanishDraft: TaggedPassage[] = [
            {
                passageId: "invitation-link-intro",
                meaningId: "join-by-invitation-link:v1",
                text: "Comienza seleccionando el enlace de invitación en tu correo para verificar tu iglesia antes de elegir una contraseña.",
            },
            {
                passageId: "unrelated-reminder-passage",
                meaningId: "invitation-expiration:v1",
                text: "Si el enlace de invitación venció, pide al administrador de tu iglesia que envíe uno nuevo.",
            },
        ];

        const resolved = resolveLocalizedPassages({
            pageId: "getting-started-join-church",
            locale: "es",
            canonicalPassages: rewrittenEnglishPassages,
            draftLocalizedPassages: regeneratedSpanishDraft,
            overrides: [spanishOverride],
        });

        expect(resolved.reassessmentRequired).toEqual([]);

        // Approved Spanish passage correction survives the meaning-preserving English rewrite
        const intro = resolved.passages.find((p) => p.passageId === "invitation-link-intro");
        expect(intro?.text).toBe(spanishOverride.approvedText);
        expect(intro?.resolution).toBe("retained");

        // Unrelated passage on the same page keeps its regenerated text without override bleed
        const unrelated = resolved.passages.find((p) => p.passageId === "unrelated-reminder-passage");
        expect(unrelated?.text).toBe("Si el enlace de invitación venció, pide al administrador de tu iglesia que envíe uno nuevo.");
        expect(unrelated?.resolution).toBe("generated");

        // Unrelated page does not receive the passage override either
        const otherPageResolved = resolveLocalizedPassages({
            pageId: "getting-started-help",
            locale: "es",
            canonicalPassages: [
                {
                    passageId: "invitation-link-intro",
                    meaningId: "join-by-invitation-link:v1",
                    text: "Ask your Church administrator if you never received an Invitation link.",
                },
            ],
            draftLocalizedPassages: [
                {
                    passageId: "invitation-link-intro",
                    meaningId: "join-by-invitation-link:v1",
                    text: "Pregunta al administrador de tu iglesia si nunca recibiste un enlace de invitación.",
                },
            ],
            overrides: [spanishOverride],
        });

        expect(otherPageResolved.passages[0]?.text).toBe(
            "Pregunta al administrador de tu iglesia si nunca recibiste un enlace de invitación.",
        );
        expect(otherPageResolved.passages[0]?.resolution).toBe("generated");
    });

    it("triggers reassessment when the canonical English passage meaning changes", () => {
        const spanishOverride: PassageOverride = {
            id: "es-join-church-invitation-intro",
            scope: "passage",
            pageId: "getting-started-join-church",
            locale: "es",
            passageId: "invitation-link-intro",
            sourceMeaningId: "join-by-invitation-link:v1",
            approvedSourceExcerpt: "Open the Invitation link sent by your Church before creating your password.",
            approvedText: "Abre el enlace de invitación que te envió tu iglesia antes de elegir tu contraseña.",
            approvedBy: "maintainer",
            approvedAt: "2026-12-16",
            issueRef: "#42",
        };

        // English meaning changes (v1 -> v2: now requires two-step verification code in addition to password)
        const meaningChangedEnglish: TaggedPassage[] = [
            {
                passageId: "invitation-link-intro",
                meaningId: "join-by-invitation-link:v2",
                text: "Open the Invitation link, confirm your Church, set a password, and complete two-factor setup.",
            },
        ];

        const draftSpanish: TaggedPassage[] = [
            {
                passageId: "invitation-link-intro",
                meaningId: "join-by-invitation-link:v2",
                text: "Abre el enlace de invitación, confirma tu iglesia, define una contraseña y completa la verificación en dos pasos.",
            },
        ];

        const resolved = resolveLocalizedPassages({
            pageId: "getting-started-join-church",
            locale: "es",
            canonicalPassages: meaningChangedEnglish,
            draftLocalizedPassages: draftSpanish,
            overrides: [spanishOverride],
        });

        expect(resolved.reassessmentRequired).toHaveLength(1);
        expect(resolved.reassessmentRequired[0]).toMatchObject({
            overrideId: "es-join-church-invitation-intro",
            pageId: "getting-started-join-church",
            locale: "es",
            passageId: "invitation-link-intro",
            expectedMeaningId: "join-by-invitation-link:v1",
            currentMeaningId: "join-by-invitation-link:v2",
        });
        expect(resolved.passages[0]?.resolution).toBe("needs_reassessment");

        // Audit also reports an error blocking publication until reassessed
        const audit = auditPassageOverrides({
            canonicalPassagesByPage: new Map([["getting-started-join-church", meaningChangedEnglish]]),
            localizedPassagesByPageAndLocale: new Map([["getting-started-join-church:es", draftSpanish]]),
            overrides: [spanishOverride],
        });
        expect(audit.valid).toBe(false);
        expect(audit.errors.some((err) => err.includes("needs reassessment"))).toBe(true);
    });

    it("extracts tagged passages cleanly from MDX content", () => {
        const mdx = `
## Opening the link [#open-link]

{/* passage:id=invitation-link-intro;meaning=join-by-invitation-link:v1 */}
Open the Invitation link from your Church's email.
{/* /passage */}

Normal paragraph without override tracking.
`;
        expect(extractTaggedPassages(mdx)).toEqual([
            {
                passageId: "invitation-link-intro",
                meaningId: "join-by-invitation-link:v1",
                text: "Open the Invitation link from your Church's email.",
            },
        ]);
    });
});
