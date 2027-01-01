import { writeFileSync } from "node:fs";
import path from "node:path";
import { computeCanonicalSourceHash } from "../src/lib/editorial/parity";
import { ROUTE_LOCALES, type RouteLocale } from "../src/lib/i18n/config";
import openApiManifestJson from "../src/lib/openapi/openapi-manifest.json";
import type { OpenApiManifest } from "../src/lib/openapi/reconcile";
import { REFERENCE_GROUPS, type ReferenceGroupDefinition } from "../src/lib/openapi/reference-catalog";
import { RELEASE_MANIFEST } from "../src/lib/release/manifest";

const MANIFEST = openApiManifestJson as unknown as OpenApiManifest;
const RELEASE = RELEASE_MANIFEST.product.releaseLabel;
const REF_DIR = path.resolve(process.cwd(), "content/docs/reference");

const SECTION_HEADINGS: Record<
    RouteLocale,
    {
        overview: string;
        auth: string;
        operations: string;
        webhooks: string;
        related: string;
        guideLinkLabel: string;
        guideHref: string;
        webhookGuideLabel: string;
        webhookGuideHref: string;
        indexScope: string;
        indexGroups: string;
        indexRelated: string;
    }
> = {
    en: {
        overview: "Overview",
        auth: "Authentication and permissions",
        operations: "Operations",
        webhooks: "Outgoing webhook events",
        related: "Related guides",
        guideLinkLabel: "Developers and integrations",
        guideHref: "/en/docs/developers-and-integrations",
        webhookGuideLabel: "Church webhooks and signature verification",
        webhookGuideHref: "/en/docs/developers-and-integrations/church-webhooks",
        indexScope: "What this section covers",
        indexGroups: "Reference groups",
        indexRelated: "Related guides",
    },
    pt: {
        overview: "Visão geral",
        auth: "Autenticação e permissões",
        operations: "Operações",
        webhooks: "Eventos de webhook enviados",
        related: "Guias relacionados",
        guideLinkLabel: "Desenvolvedores e integrações",
        guideHref: "/pt/docs/desenvolvedores-e-integracoes",
        webhookGuideLabel: "Webhooks da igreja e verificação de assinatura",
        webhookGuideHref: "/pt/docs/desenvolvedores-e-integracoes/webhooks-da-igreja",
        indexScope: "O que esta seção cobre",
        indexGroups: "Grupos da referência",
        indexRelated: "Guias relacionados",
    },
    es: {
        overview: "Resumen",
        auth: "Autenticación y permisos",
        operations: "Operaciones",
        webhooks: "Eventos de webhook salientes",
        related: "Guías relacionadas",
        guideLinkLabel: "Desarrolladores e integraciones",
        guideHref: "/es/docs/desarrolladores-e-integraciones",
        webhookGuideLabel: "Webhooks de la iglesia y verificación de firmas",
        webhookGuideHref: "/es/docs/desarrolladores-e-integraciones/webhooks-de-la-iglesia",
        indexScope: "Qué cubre esta sección",
        indexGroups: "Grupos de referencia",
        indexRelated: "Guías relacionadas",
    },
};

function mdxFilename(fileSlug: string, locale: RouteLocale): string {
    if (locale === "en") return `${fileSlug}.mdx`;
    return `${fileSlug}.${locale}.mdx`;
}

function formatFrontmatter(fields: Record<string, string>): string {
    const lines = ["---"];
    for (const [key, value] of Object.entries(fields)) {
        const needsQuotes = /[:#"'\n]|^\d/.test(value);
        lines.push(`${key}: ${needsQuotes ? JSON.stringify(value) : value}`);
    }
    lines.push("---");
    return lines.join("\n");
}

function buildGroupBody(group: ReferenceGroupDefinition, locale: RouteLocale): string {
    const copy = group.locales[locale];
    const h = SECTION_HEADINGS[locale];
    const isWebhooks = group.kind === "webhooks";

    const itemSummaryList = isWebhooks
        ? MANIFEST.webhooks.map((w) => `- \`POST\` \`${w.name}\``).join("\n")
        : MANIFEST.operations
              .filter((op) => op.tag === group.openApiTag)
              .map((op) => `- \`${op.method.toUpperCase()} ${op.path}\``)
              .join("\n");

    const componentTag = isWebhooks
        ? `<ApiReferenceWebhooks locale="${locale}" />`
        : `<ApiReferenceGroup tag="${group.openApiTag}" locale="${locale}" />`;

    const relatedLine =
        isWebhooks || group.openApiTag === "Webhooks"
            ? `- [${h.webhookGuideLabel}](${h.webhookGuideHref})\n- [${h.guideLinkLabel}](${h.guideHref})`
            : `- [${h.guideLinkLabel}](${h.guideHref})`;

    return [
        `## ${h.overview} [#overview]`,
        "",
        copy.intro,
        "",
        `## ${h.auth} [#authentication]`,
        "",
        copy.authNote,
        "",
        `## ${isWebhooks ? h.webhooks : h.operations} [#${isWebhooks ? "webhooks" : "operations"}]`,
        "",
        itemSummaryList,
        "",
        componentTag,
        "",
        `## ${h.related} [#related]`,
        "",
        relatedLine,
        "",
    ].join("\n");
}

function buildIndexBody(locale: RouteLocale): string {
    const h = SECTION_HEADINGS[locale];
    const prefix = `/${locale}/docs`;
    const introByLocale: Record<RouteLocale, string[]> = {
        en: [
            `This section documents Advenia's complete read-only API contract extracted locally from revision \`${MANIFEST.sourceRevision.slice(0, 7)}\` (checksum \`${MANIFEST.reconciledSha256.slice(0, 12)}\`)—covering **${MANIFEST.operationCount} operations** across **${MANIFEST.tagCount} resource groups** plus **${MANIFEST.webhookCount} signed outgoing webhook events**.`,
            "",
            "- Copyable **cURL**, **JavaScript**, **TypeScript**, and **Python** examples designed for your own environment.",
            "- Strictly read-only: this site never asks for your credentials and never executes live API requests from your browser.",
        ],
        pt: [
            `Esta seção documenta o contrato completo e somente leitura da API do Advenia extraído localmente da revisão \`${MANIFEST.sourceRevision.slice(0, 7)}\` (checksum \`${MANIFEST.reconciledSha256.slice(0, 12)}\`) — cobrindo **${MANIFEST.operationCount} operações** em **${MANIFEST.tagCount} grupos de recursos** e **${MANIFEST.webhookCount} eventos assinados de webhooks enviados**.`,
            "",
            "- Exemplos copiáveis em **cURL**, **JavaScript**, **TypeScript** e **Python** preparados para o seu próprio ambiente.",
            "- Estritamente somente leitura: este site nunca pede suas credenciais e nunca executa requisições reais pelo navegador.",
        ],
        es: [
            `Esta sección documenta el contrato completo y de solo lectura de la API de Advenia extraído localmente de la revisión \`${MANIFEST.sourceRevision.slice(0, 7)}\` (checksum \`${MANIFEST.reconciledSha256.slice(0, 12)}\`): cubre **${MANIFEST.operationCount} operaciones** en **${MANIFEST.tagCount} grupos de recursos** más **${MANIFEST.webhookCount} eventos firmados de webhooks salientes**.`,
            "",
            "- Ejemplos copiables en **cURL**, **JavaScript**, **TypeScript** y **Python** listos para tu propio entorno.",
            "- Estrictamente de solo lectura: este sitio nunca solicita tus credenciales ni ejecuta solicitudes reales desde el navegador.",
        ],
    };

    const groupLinks = REFERENCE_GROUPS.map((group) => {
        const copy = group.locales[locale];
        const count =
            group.kind === "webhooks" ? MANIFEST.webhookCount : MANIFEST.operations.filter((op) => op.tag === group.openApiTag).length;
        const unit =
            group.kind === "webhooks"
                ? count === 1
                    ? locale === "en"
                        ? "event"
                        : "evento"
                    : locale === "en"
                      ? "events"
                      : "eventos"
                : count === 1
                  ? locale === "en"
                      ? "operation"
                      : locale === "pt"
                        ? "operação"
                        : "operación"
                  : locale === "en"
                    ? "operations"
                    : locale === "pt"
                      ? "operações"
                      : "operaciones";
        return `- [${copy.title}](${prefix}/${copy.slug}) (${count} ${unit}) — ${copy.description}`;
    }).join("\n");

    const relatedCopy: Record<RouteLocale, string> = {
        en: `- New to API keys, permissions, or signed webhooks? Start with [${h.guideLinkLabel}](${h.guideHref}).`,
        pt: `- Começando com chaves de API, permissões ou webhooks assinados? Acesse [${h.guideLinkLabel}](${h.guideHref}).`,
        es: `- ¿Empiezas con claves de API, permisos o webhooks firmados? Comienza en [${h.guideLinkLabel}](${h.guideHref}).`,
    };

    return [
        `## ${h.indexScope} [#scope]`,
        "",
        ...introByLocale[locale],
        "",
        `## ${h.indexGroups} [#groups]`,
        "",
        groupLinks,
        "",
        `## ${h.indexRelated} [#related]`,
        "",
        relatedCopy[locale],
        "",
    ].join("\n");
}

function main() {
    // 1. Update reference/index across all 3 locales
    const indexMeta: Record<RouteLocale, { slug: string; title: string; description: string }> = {
        en: {
            slug: "reference",
            title: "Reference",
            description:
                "Read-only, release-matched API operations, parameters, data types, responses, errors, and outgoing webhook payloads for Advenia.",
        },
        pt: {
            slug: "referencia",
            title: "Referência",
            description:
                "Operações da API somente leitura por versão verificada, parâmetros, tipos de dados, respostas, erros e payloads de webhooks enviados pelo Advenia.",
        },
        es: {
            slug: "referencia",
            title: "Referencia",
            description:
                "Operaciones de la API de solo lectura por versión verificada, parámetros, tipos de datos, respuestas, errores y payloads de webhooks salientes de Advenia.",
        },
    };

    const enIndexBody = buildIndexBody("en");
    const enIndexHash = computeCanonicalSourceHash({
        title: indexMeta.en.title,
        description: indexMeta.en.description,
        release: RELEASE,
        body: enIndexBody,
    });

    for (const locale of ROUTE_LOCALES) {
        const meta = indexMeta[locale];
        const body = buildIndexBody(locale);
        const fm: Record<string, string> = {
            pageId: "reference-index",
            slug: meta.slug,
            title: meta.title,
            description: meta.description,
            release: RELEASE,
        };
        if (locale !== "en") fm.sourceHash = enIndexHash;
        writeFileSync(path.join(REF_DIR, mdxFilename("index", locale)), `${formatFrontmatter(fm)}\n\n${body}`, "utf8");
    }

    // 2. Generate every reference group page across EN, PT-BR, and ES-419
    for (const group of REFERENCE_GROUPS) {
        const enCopy = group.locales.en;
        const enBody = buildGroupBody(group, "en");
        const enHash = computeCanonicalSourceHash({
            title: enCopy.title,
            description: enCopy.description,
            release: RELEASE,
            body: enBody,
        });

        for (const locale of ROUTE_LOCALES) {
            const copy = group.locales[locale];
            const body = buildGroupBody(group, locale);
            const fm: Record<string, string> = {
                pageId: group.pageId,
                slug: copy.slug,
                title: copy.title,
                description: copy.description,
                release: RELEASE,
            };
            if (locale !== "en") fm.sourceHash = enHash;
            writeFileSync(path.join(REF_DIR, mdxFilename(group.fileSlug, locale)), `${formatFrontmatter(fm)}\n\n${body}`, "utf8");
        }
    }

    // 3. Write reference/meta*.json in canonical order
    const pagesOrder = ["index", ...REFERENCE_GROUPS.map((g) => g.fileSlug)];
    const metaTitles: Record<RouteLocale, { file: string; title: string }> = {
        en: { file: "meta.json", title: "Reference" },
        pt: { file: "meta.pt.json", title: "Referência" },
        es: { file: "meta.es.json", title: "Referencia" },
    };
    for (const locale of ROUTE_LOCALES) {
        const { file, title } = metaTitles[locale];
        writeFileSync(path.join(REF_DIR, file), `${JSON.stringify({ title, pages: pagesOrder }, null, 4)}\n`, "utf8");
    }

    console.log(
        `Generated ${REFERENCE_GROUPS.length + 1} Reference pages × ${ROUTE_LOCALES.length} locales = ${(REFERENCE_GROUPS.length + 1) * ROUTE_LOCALES.length} MDX files.`,
    );
}

main();
