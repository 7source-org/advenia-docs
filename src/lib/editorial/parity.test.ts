import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { CaptureManifest } from "@/lib/capture/policy";
import { EDITORIAL_GLOSSARY, type PassageOverride } from "./passage-overrides";
import {
    computeCanonicalSourceHash,
    extractHeadingIds,
    extractScreenshotIds,
    validateEditorialParity,
    type EditorialPageDocument,
    findProductVersionMentions,
} from "./parity";

function sha256(content: string): string {
    return createHash("sha256").update(content).digest("hex");
}

function makeCaptureManifest(releaseRevision: string, screenIds: string[]): CaptureManifest {
    return {
        releaseRevision,
        churchSlug: "esperanca-central",
        viewport: { width: 1440, height: 900 },
        capturedAt: "2026-12-16T23:17:43.207Z",
        captures: screenIds.flatMap((screenId) =>
            (["en", "pt-BR", "es-419"] as const).map((locale) => ({
                screenId,
                persona: "member" as const,
                locale,
                route: "/hope-central",
                filePath: `${screenId}/${locale}.png`,
                verified: true,
                errors: [],
            })),
        ),
    };
}

function makeBaselineDocs(release: string): EditorialPageDocument[] {
    const enBody = `
## Overview [#overview]

Welcome to Hope Central Church.

<AnnotatedScreenshot screenId="member-church-home" alt="Church home" />
`.trim();

    const enDoc: EditorialPageDocument = {
        filePath: "content/docs/getting-started/tour.mdx",
        pageId: "getting-started-tour",
        locale: "en",
        title: "Product tour",
        description: "Explore Hope Central Church.",
        release,
        body: enBody,
    };

    const sourceHash = computeCanonicalSourceHash(enDoc);

    return [
        enDoc,
        {
            filePath: "content/docs/getting-started/tour.pt.mdx",
            pageId: "getting-started-tour",
            locale: "pt",
            title: "Tour pelo produto",
            description: "Explore a Igreja Esperança Central.",
            release,
            sourceHash,
            body: `
## Visão geral [#overview]

Bem-vindo à Igreja Esperança Central.

<AnnotatedScreenshot screenId="member-church-home" locale="pt" alt="Início da igreja" />
`.trim(),
        },
        {
            filePath: "content/docs/getting-started/tour.es.mdx",
            pageId: "getting-started-tour",
            locale: "es",
            title: "Recorrido por el producto",
            description: "Explora la Iglesia Esperanza Central.",
            release,
            sourceHash,
            body: `
## Panorama general [#overview]

Bienvenido a la Iglesia Esperanza Central.

<AnnotatedScreenshot screenId="member-church-home" locale="es" alt="Inicio de la iglesia" />
`.trim(),
        },
    ];
}

describe("product versions in guides", () => {
    it("finds versions of Advenia and leaves other numbers alone", () => {
        expect(findProductVersionMentions("Advenia 0.1.0 and `7source/advenia:0.1.0-migrate`, tag `v0.1.0`")).toHaveLength(3);
        expect(findProductVersionMentions("PostgreSQL 18, Node.js `24`, `7source/advenia:latest`, `advenia:<new-version>`")).toEqual([]);
    });
});

describe("editorial parity, release label, and screenshot freshness checks", () => {
    const release = "0.1.0-pre (baseline ff821e0)";
    const revision = "ff821e011185b06953abd192c921300d20e2355b";

    it("passes when translations, release labels, heading IDs, and screenshots are complete and fresh", () => {
        const docs = makeBaselineDocs(release);
        const manifest = makeCaptureManifest(revision, ["member-church-home"]);
        const digests = new Map<string, string>([
            ["member-church-home/en.png", sha256("en-png")],
            ["member-church-home/pt-BR.png", sha256("pt-png")],
            ["member-church-home/es-419.png", sha256("es-png")],
        ]);

        const result = validateEditorialParity({
            pages: docs,
            expectedRelease: release,
            expectedReleaseRevision: revision,
            captureManifest: manifest,
            artifactImageDigests: digests,
            publicImageDigests: digests,
            passageOverrides: [],
            glossary: EDITORIAL_GLOSSARY,
        });

        expect(result.valid).toBe(true);
        expect(result.errors).toEqual([]);
    });

    it("fails when a Spanish translation is missing, a release label mismatches, or a Portuguese page is stale", () => {
        const docs = makeBaselineDocs(release);
        // Remove Spanish translation
        const withoutEs = docs.filter((d) => d.locale !== "es");
        // Make Portuguese stale with wrong sourceHash and wrong release
        withoutEs[1] = {
            ...withoutEs[1]!,
            release: "0.0.9",
            sourceHash: "outdated-hash",
        };

        const manifest = makeCaptureManifest(revision, ["member-church-home"]);
        const digests = new Map<string, string>([
            ["member-church-home/en.png", sha256("en-png")],
            ["member-church-home/pt-BR.png", sha256("pt-png")],
            ["member-church-home/es-419.png", sha256("es-png")],
        ]);

        const result = validateEditorialParity({
            pages: withoutEs,
            expectedRelease: release,
            expectedReleaseRevision: revision,
            captureManifest: manifest,
            artifactImageDigests: digests,
            publicImageDigests: digests,
            passageOverrides: [],
            glossary: EDITORIAL_GLOSSARY,
        });

        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes("missing") && e.includes('"es"'))).toBe(true);
        expect(result.errors.some((e) => e.includes("release"))).toBe(true);
        expect(result.errors.some((e) => e.includes("stale"))).toBe(true);
    });

    it("fails when a localized screenshot is outdated", () => {
        const docs = makeBaselineDocs(release);
        const manifest = makeCaptureManifest(revision, ["member-church-home"]);

        const artifactDigests = new Map<string, string>([
            ["member-church-home/en.png", sha256("en-v2")],
            ["member-church-home/pt-BR.png", sha256("pt-v2")],
            ["member-church-home/es-419.png", sha256("es-v2")],
        ]);
        const publicDigests = new Map<string, string>([
            ["member-church-home/en.png", sha256("en-v2")],
            ["member-church-home/pt-BR.png", sha256("pt-OLD-v1")],
            ["member-church-home/es-419.png", sha256("es-v2")],
        ]);

        const result = validateEditorialParity({
            pages: docs,
            expectedRelease: release,
            expectedReleaseRevision: revision,
            captureManifest: manifest,
            artifactImageDigests: artifactDigests,
            publicImageDigests: publicDigests,
            passageOverrides: [],
            glossary: EDITORIAL_GLOSSARY,
        });

        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes("pt-BR.png") && e.includes("outdated"))).toBe(true);
    });

    it("fails when an approved passage override needs reassessment or was overwritten", () => {
        const docs = makeBaselineDocs(release);
        docs[0] = {
            ...docs[0]!,
            body: `
## Overview [#overview]

{/* passage:id=intro;meaning=tour-intro:v2 */}
Updated English meaning here.
{/* /passage */}

<AnnotatedScreenshot screenId="member-church-home" alt="Church home" />
`.trim(),
        };
        const newHash = computeCanonicalSourceHash(docs[0]!);
        docs[1] = { ...docs[1]!, sourceHash: newHash };
        docs[2] = { ...docs[2]!, sourceHash: newHash };

        const override: PassageOverride = {
            id: "es-tour-intro",
            scope: "passage",
            pageId: "getting-started-tour",
            locale: "es",
            passageId: "intro",
            sourceMeaningId: "tour-intro:v1",
            approvedSourceExcerpt: "Old English meaning.",
            approvedText: "Redacción aprobada en español.",
            approvedBy: "maintainer",
            approvedAt: "2026-12-16",
            issueRef: "#10",
        };

        const manifest = makeCaptureManifest(revision, ["member-church-home"]);
        const digests = new Map<string, string>([
            ["member-church-home/en.png", sha256("en")],
            ["member-church-home/pt-BR.png", sha256("pt")],
            ["member-church-home/es-419.png", sha256("es")],
        ]);

        const result = validateEditorialParity({
            pages: docs,
            expectedRelease: release,
            expectedReleaseRevision: revision,
            captureManifest: manifest,
            artifactImageDigests: digests,
            publicImageDigests: digests,
            passageOverrides: [override],
            glossary: EDITORIAL_GLOSSARY,
        });

        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes("needs reassessment"))).toBe(true);
    });

    it("extracts stable heading IDs and screenshot screenIds from MDX content", () => {
        const mdx = `
## First step [#first-step]
### Sub-step [#sub-step]
<AnnotatedScreenshot screenId="member-church-home" alt="Home" />
<AnnotatedScreenshot screenId="church-admin-services" alt="Services" />
`;
        expect(extractHeadingIds(mdx)).toEqual(["first-step", "sub-step"]);
        expect(extractScreenshotIds(mdx)).toEqual(["member-church-home", "church-admin-services"]);
    });

    it("fails when a localized page embeds an English screenshot prop or when an unreferenced published screenshot is stale", () => {
        const docs = makeBaselineDocs(release);
        docs[1] = {
            ...docs[1]!,
            body: docs[1]!.body.replace('locale="pt"', 'locale="en"'),
        };

        const manifest = makeCaptureManifest(revision, ["member-church-home", "instance-admin-churches"]);
        const artifactDigests = new Map<string, string>([
            ["member-church-home/en.png", sha256("en")],
            ["member-church-home/pt-BR.png", sha256("pt")],
            ["member-church-home/es-419.png", sha256("es")],
            ["instance-admin-churches/en.png", sha256("inst-en")],
            ["instance-admin-churches/pt-BR.png", sha256("inst-pt-new")],
            ["instance-admin-churches/es-419.png", sha256("inst-es")],
        ]);
        const publicDigests = new Map<string, string>([
            ["member-church-home/en.png", sha256("en")],
            ["member-church-home/pt-BR.png", sha256("pt")],
            ["member-church-home/es-419.png", sha256("es")],
            ["instance-admin-churches/en.png", sha256("inst-en")],
            ["instance-admin-churches/pt-BR.png", sha256("inst-pt-stale")],
            ["instance-admin-churches/es-419.png", sha256("inst-es")],
        ]);

        const result = validateEditorialParity({
            pages: docs,
            expectedRelease: release,
            expectedReleaseRevision: revision,
            captureManifest: manifest,
            artifactImageDigests: artifactDigests,
            publicImageDigests: publicDigests,
            passageOverrides: [],
            glossary: EDITORIAL_GLOSSARY,
        });

        expect(result.valid).toBe(false);
        expect(result.errors.some((e) => e.includes('mismatched locale="en"'))).toBe(true);
        expect(result.errors.some((e) => e.includes("instance-admin-churches/pt-BR.png") && e.includes("outdated"))).toBe(true);
    });
});
