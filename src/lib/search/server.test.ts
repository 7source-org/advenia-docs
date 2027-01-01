import { beforeAll, describe, expect, it } from "vitest";
import { createDocsSearchAPI, createDocsSearchFromDirectory, type SearchIndexEntry } from "./server";
import path from "node:path";

const CONTENT_DOCS_DIR = path.resolve(process.cwd(), "content/docs");

describe("Docs-only Orama search across English, Brazilian Portuguese, and Latin American Spanish", () => {
    let workspaceSearchApi: Awaited<ReturnType<typeof createDocsSearchFromDirectory>>;

    beforeAll(async () => {
        workspaceSearchApi = await createDocsSearchFromDirectory(CONTENT_DOCS_DIR);
    }, 30_000);
    it("excludes draft pages, internal files, and never inherits missing translations when fallbackLanguage is disabled", async () => {
        const syntheticIndexes: SearchIndexEntry[] = [
            {
                id: "en:/en/docs/public-guide",
                locale: "en",
                title: "Public Guide",
                description: "Visible English guide",
                url: "/en/docs/public-guide",
                breadcrumbs: ["Documentation"],
                path: "public-guide.mdx",
                draft: false,
                structuredData: {
                    headings: [{ id: "overview", content: "Overview" }],
                    contents: [{ heading: "overview", content: "Unique public token alpha99" }],
                },
            },
            {
                id: "en:/en/docs/draft-guide",
                locale: "en",
                title: "Draft Guide",
                description: "Should never be indexed",
                url: "/en/docs/draft-guide",
                breadcrumbs: ["Documentation"],
                path: "draft-guide.mdx",
                draft: true,
                structuredData: {
                    headings: [{ id: "secret", content: "Secret Draft" }],
                    contents: [{ heading: "secret", content: "Hidden draft token beta88" }],
                },
            },
            {
                id: "en:/en/docs/_internal-notes",
                locale: "en",
                title: "Internal Notes",
                description: "Should never be indexed",
                url: "/en/docs/_internal-notes",
                breadcrumbs: ["Documentation"],
                path: "_internal-notes.mdx",
                draft: false,
                structuredData: {
                    headings: [{ id: "internal", content: "Internal" }],
                    contents: [{ heading: "internal", content: "Hidden internal token gamma77" }],
                },
            },
        ];

        const searchApi = createDocsSearchAPI(syntheticIndexes);

        const publicEn = await searchApi.search("alpha99", { locale: "en" });
        expect(publicEn.some((item) => item.url.startsWith("/en/docs/public-guide"))).toBe(true);

        const missingInPt = await searchApi.search("alpha99", { locale: "pt" });
        expect(missingInPt).toEqual([]);

        const draftResults = await searchApi.search("beta88", { locale: "en" });
        expect(draftResults).toEqual([]);

        const internalResults = await searchApi.search("gamma77", { locale: "en" });
        expect(internalResults).toEqual([]);
    });

    it("restricts search results strictly to the active language and returns title, category breadcrumbs, and section links", async () => {
        const searchApi = workspaceSearchApi;

        const ptResults = await searchApi.search("servidor", { locale: "pt" });
        expect(ptResults.length).toBeGreaterThan(0);
        expect(ptResults.every((item) => item.url.startsWith("/pt/docs"))).toBe(true);
        expect(ptResults.some((item) => item.url === "/pt/docs/instalacao" && item.type === "page")).toBe(true);
        expect(ptResults.some((item) => item.url === "/pt/docs/instalacao#docker-production")).toBe(true);

        const esResults = await searchApi.search("servidor", { locale: "es" });
        expect(esResults.length).toBeGreaterThan(0);
        expect(esResults.every((item) => item.url.startsWith("/es/docs"))).toBe(true);
        expect(esResults.some((item) => item.url === "/es/docs/instalacion#docker-production")).toBe(true);

        const enResults = await searchApi.search("Docker", { locale: "en" });
        expect(enResults.length).toBeGreaterThan(0);
        expect(enResults.every((item) => item.url.startsWith("/en/docs"))).toBe(true);
        expect(enResults.some((item) => item.url === "/en/docs/installation#docker-production")).toBe(true);
    });

    it("finds everyday phrasing, omitted accents, and realistic typos in all three languages", async () => {
        const searchApi = workspaceSearchApi;

        // Portuguese: everyday phrasing, omitted accent, realistic typo
        const ptSwap = await searchApi.search("trocar minha escala", { locale: "pt" });
        expect(ptSwap.some((item) => item.url.startsWith("/pt/docs/membros/troca-de-escala"))).toBe(true);
        const ptSwapPage = ptSwap.find((item) => item.type === "page" && item.url === "/pt/docs/membros/troca-de-escala");
        expect(ptSwapPage?.content).toBe("Troca de escala");
        expect(ptSwapPage?.breadcrumbs).toContain("Membros");
        expect(ptSwap.some((item) => item.type !== "page" && item.url.includes("#when-to-swap"))).toBe(true);

        const ptInstallNoAccent = await searchApi.search("instalacao", { locale: "pt" });
        expect(ptInstallNoAccent.some((item) => item.url.startsWith("/pt/docs/instalacao"))).toBe(true);

        const ptInstallTypo = await searchApi.search("instalaçãp", { locale: "pt" });
        expect(ptInstallTypo.some((item) => item.url.startsWith("/pt/docs/instalacao"))).toBe(true);

        // English: everyday phrasing and realistic typo
        const enSwap = await searchApi.search("swap my shift", { locale: "en" });
        expect(enSwap.some((item) => item.url.startsWith("/en/docs/members/swap-schedule"))).toBe(true);
        const enSwapPage = enSwap.find((item) => item.type === "page" && item.url === "/en/docs/members/swap-schedule");
        expect(enSwapPage?.breadcrumbs).toContain("Members");

        const enInstallTypo = await searchApi.search("installaton", { locale: "en" });
        expect(enInstallTypo.some((item) => item.url.startsWith("/en/docs/installation"))).toBe(true);

        // Spanish: everyday phrasing, omitted accent, realistic typo
        const esSwap = await searchApi.search("cambiar mi turno", { locale: "es" });
        expect(esSwap.some((item) => item.url.startsWith("/es/docs/miembros/intercambio-de-turno"))).toBe(true);
        const esSwapPage = esSwap.find((item) => item.type === "page" && item.url === "/es/docs/miembros/intercambio-de-turno");
        expect(esSwapPage?.breadcrumbs).toContain("Miembros");

        const esInstallNoAccent = await searchApi.search("instalacion", { locale: "es" });
        expect(esInstallNoAccent.some((item) => item.url.startsWith("/es/docs/instalacion"))).toBe(true);

        const esInstallTypo = await searchApi.search("instalacón", { locale: "es" });
        expect(esInstallTypo.some((item) => item.url.startsWith("/es/docs/instalacion"))).toBe(true);
    });

    it("finds Members and Ministry leaders guides via everyday terms in English, Brazilian Portuguese, and Latin American Spanish", async () => {
        const searchApi = workspaceSearchApi;

        // Members: password recovery and vacation/Unavailability
        const enPassword = await searchApi.search("forgotten password", { locale: "en" });
        expect(enPassword.some((item) => item.url.startsWith("/en/docs/members/account-access"))).toBe(true);

        const ptUnavailability = await searchApi.search("férias indisponibilidade", { locale: "pt" });
        expect(ptUnavailability.some((item) => item.url.startsWith("/pt/docs/membros/indisponibilidade"))).toBe(true);

        const esHistory = await searchApi.search("historial de participación", { locale: "es" });
        expect(esHistory.some((item) => item.url.startsWith("/es/docs/miembros/historial-de-participacion"))).toBe(true);

        // Ministry leaders: Conflicts, Auto-fill, Reports, and notice-board sheets
        const enDrafts = await searchApi.search("resolve conflicts draft", { locale: "en" });
        expect(enDrafts.some((item) => item.url.startsWith("/en/docs/ministry-leaders/drafts-conflicts-and-publishing"))).toBe(true);

        const ptNoticeBoard = await searchApi.search("mural da igreja escala mensal", { locale: "pt" });
        expect(ptNoticeBoard.some((item) => item.url.startsWith("/pt/docs/lideres-de-ministerio/escala-mensal-e-mural"))).toBe(true);

        const esReports = await searchApi.search("reportes participación carga", { locale: "es" });
        expect(esReports.some((item) => item.url.startsWith("/es/docs/lideres-de-ministerio/reportes-y-distribucion-de-carga"))).toBe(true);
    });

    it("finds Church administrators, First Sabbath tutorial, Troubleshooting symptoms, and Glossary terms in all three languages", async () => {
        const searchApi = workspaceSearchApi;

        // Church administrators: weekly series, Unified Schedule, Delivery log, and Church export
        const enUnified = await searchApi.search("weekly series unified schedule", { locale: "en" });
        expect(enUnified.some((item) => item.url.startsWith("/en/docs/church-administrators/services-and-unified-schedule"))).toBe(true);

        const ptExport = await searchApi.search("exportar igreja transferência", { locale: "pt" });
        expect(ptExport.some((item) => item.url.startsWith("/pt/docs/administradores-da-igreja/privacidade-relatorios-e-exportacao"))).toBe(
            true,
        );

        const esDelivery = await searchApi.search("registro de envíos whatsapp", { locale: "es" });
        expect(esDelivery.some((item) => item.url.startsWith("/es/docs/administradores-de-iglesia/plazos-recordatorios-y-envios"))).toBe(
            true,
        );

        // First Sabbath cross-role tutorial
        const ptFirstSabbath = await searchApi.search("primeiro sábado da sua igreja", { locale: "pt" });
        expect(ptFirstSabbath.some((item) => item.url.startsWith("/pt/docs/primeiros-passos/primeiro-sabado"))).toBe(true);

        const enFirstSabbath = await searchApi.search("first sabbath", { locale: "en" });
        expect(enFirstSabbath.some((item) => item.url.startsWith("/en/docs/getting-started/first-sabbath"))).toBe(true);

        const esFirstSabbath = await searchApi.search("primer sábado", { locale: "es" });
        expect(esFirstSabbath.some((item) => item.url.startsWith("/es/docs/primeros-pasos/primer-sabado"))).toBe(true);

        // Central symptom-first Troubleshooting
        const enMissingMsg = await searchApi.search("whatsapp messages not arriving", { locale: "en" });
        expect(enMissingMsg.some((item) => item.url.startsWith("/en/docs/troubleshooting/missing-notifications-and-messages"))).toBe(true);

        const ptBlankName = await searchApi.search("nome saiu em branco mural", { locale: "pt" });
        expect(ptBlankName.some((item) => item.url.startsWith("/pt/docs/solucao-de-problemas/escalas-e-nomes-ausentes"))).toBe(true);

        const esForgot = await searchApi.search("olvidé mi contraseña invitación", { locale: "es" });
        expect(esForgot.some((item) => item.url.startsWith("/es/docs/solucion-de-problemas/acceso-contrasena-e-invitaciones"))).toBe(true);

        // Public Glossary
        const enGlossary = await searchApi.search("notice-board sheet", { locale: "en" });
        expect(enGlossary.some((item) => item.url.startsWith("/en/docs/glossary"))).toBe(true);

        const ptGlossary = await searchApi.search("prazo de retenção vínculo", { locale: "pt" });
        expect(ptGlossary.some((item) => item.url.startsWith("/pt/docs/glossario"))).toBe(true);

        const esGlossary = await searchApi.search("frase de acogida", { locale: "es" });
        expect(esGlossary.some((item) => item.url.startsWith("/es/docs/glosario"))).toBe(true);
    });

    it("finds Instance administrator architecture, isolated restore, metrics, and interrupted transfer guides in all three languages", async () => {
        const searchApi = workspaceSearchApi;

        const cases: Array<{ locale: "en" | "pt" | "es"; query: string; urlPrefix: string }> = [
            { locale: "en", query: "hosting options sizing", urlPrefix: "/en/docs/instance-administrators/architecture-sizing-and-costs" },
            { locale: "en", query: "isolated restore", urlPrefix: "/en/docs/instance-administrators/upgrades-and-backups" },
            {
                locale: "en",
                query: "prometheus metrics",
                urlPrefix: "/en/docs/instance-administrators/monitoring-security-and-maintenance",
            },
            { locale: "en", query: "interrupted transfer", urlPrefix: "/en/docs/instance-administrators/multi-church-and-transfers" },
            {
                locale: "pt",
                query: "dimensionamento hospedagem",
                urlPrefix: "/pt/docs/administradores-da-instalacao/arquitetura-dimensionamento-e-custos",
            },
            { locale: "pt", query: "restauração isolada", urlPrefix: "/pt/docs/administradores-da-instalacao/atualizacoes-e-backups" },
            {
                locale: "pt",
                query: "métricas prometheus",
                urlPrefix: "/pt/docs/administradores-da-instalacao/monitoramento-seguranca-e-manutencao",
            },
            {
                locale: "pt",
                query: "transferência interrompida",
                urlPrefix: "/pt/docs/administradores-da-instalacao/multiplas-igrejas-e-transferencias",
            },
            {
                locale: "es",
                query: "dimensionamiento hospedaje",
                urlPrefix: "/es/docs/administradores-de-instalacion/arquitectura-dimensionamiento-y-costos",
            },
            {
                locale: "es",
                query: "restauración aislada",
                urlPrefix: "/es/docs/administradores-de-instalacion/actualizaciones-y-respaldos",
            },
            {
                locale: "es",
                query: "métricas prometheus",
                urlPrefix: "/es/docs/administradores-de-instalacion/monitoreo-seguridad-y-mantenimiento",
            },
            {
                locale: "es",
                query: "transferencia interrumpida",
                urlPrefix: "/es/docs/administradores-de-instalacion/multiples-iglesias-y-transferencias",
            },
        ];

        for (const { locale, query, urlPrefix } of cases) {
            const results = await searchApi.search(query, { locale });
            expect(
                results.some((item) => item.url.startsWith(urlPrefix)),
                `Expected "${query}" (${locale}) to match ${urlPrefix}`,
            ).toBe(true);
        }
    });

    it("answers everyday words with the guide for that task first", async () => {
        const cases: Array<["en" | "pt" | "es", string, string]> = [
            ["pt", "viajar", "/pt/docs/membros/indisponibilidade"],
            ["en", "travel", "/en/docs/members/unavailability"],
            ["es", "viajar", "/es/docs/miembros/indisponibilidad"],
            ["pt", "trocar escala", "/pt/docs/membros/troca-de-escala"],
            ["pt", "instalar", "/pt/docs/instalacao"],
            ["en", "forgot my password", "/en/docs/troubleshooting/account-access-and-invitations"],
        ];
        for (const [locale, query, url] of cases) {
            const [first] = await workspaceSearchApi.search(query, { locale });
            expect(first?.url, `"${query}" in ${locale}`).toBe(url);
        }
    });
});
