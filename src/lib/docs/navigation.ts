import type { RouteLocale } from "@/lib/i18n/config";

export const DOCS_SECTION_IDS = [
    "getting-started",
    "members",
    "ministry-leaders",
    "church-administrators",
    "instance-administrators",
    "developers-integrations",
    "contributors",
    "reference",
    "troubleshooting",
    "glossary",
] as const;

export type DocsSectionId = (typeof DOCS_SECTION_IDS)[number];

export interface DocsStartingPathCard {
    id: "assess-adoption" | "join-church" | "install-advenia";
    eyebrow: string;
    title: string;
    description: string;
    href: string;
    actionLabel: string;
}

export interface DocsCategoryCard {
    id: DocsSectionId;
    title: string;
    description: string;
    href: string;
}

const STARTING_PATHS_BY_LOCALE: Record<RouteLocale, DocsStartingPathCard[]> = {
    en: [
        {
            id: "assess-adoption",
            eyebrow: "Evaluating Advenia",
            title: "Assess adoption for your Church",
            description:
                "Explore how Advenia works, understand software and hosting costs, present it to Church leadership, and assess feasibility with an Instance administrator.",
            href: "/en/docs/getting-started/product-tour",
            actionLabel: "Start the product tour",
        },
        {
            id: "join-church",
            eyebrow: "Already using Advenia",
            title: "Join an existing Church",
            description:
                "Open your Church's Invitation link, confirm you are entering the right Church, sign in or choose a password, and learn your way around the desktop screen.",
            href: "/en/docs/getting-started/join-a-church",
            actionLabel: "Follow the Invitation guide",
        },
        {
            id: "install-advenia",
            eyebrow: "Technical setup",
            title: "Install and operate Advenia",
            description:
                "Review server prerequisites, PostgreSQL, file storage, HTTPS domain routing, email delivery, and verification steps to run a self-hosted Instance.",
            href: "/en/docs/installation",
            actionLabel: "Go to Installation",
        },
    ],
    pt: [
        {
            id: "assess-adoption",
            eyebrow: "Avaliando o Advenia",
            title: "Avaliar a adoção na sua igreja",
            description:
                "Veja como o Advenia funciona na prática, entenda os custos de software e hospedagem, apresente à liderança e avalie a viabilidade com um administrador da instalação.",
            href: "/pt/docs/primeiros-passos/tour-do-produto",
            actionLabel: "Começar pelo tour do produto",
        },
        {
            id: "join-church",
            eyebrow: "Igreja já usa o Advenia",
            title: "Entrar em uma igreja existente",
            description:
                "Abra o link de convite da sua igreja, confirme se está acessando a igreja certa, crie sua senha ou use um acesso existente e conheça a tela no computador.",
            href: "/pt/docs/primeiros-passos/entrar-em-uma-igreja",
            actionLabel: "Seguir o guia de convite",
        },
        {
            id: "install-advenia",
            eyebrow: "Instalação técnica",
            title: "Instalar e operar o Advenia",
            description:
                "Confira os pré-requisitos de servidor, PostgreSQL, armazenamento de arquivos, domínio com HTTPS, envio de e-mail e verificação para colocar uma instalação no ar.",
            href: "/pt/docs/instalacao",
            actionLabel: "Ir para Instalação",
        },
    ],
    es: [
        {
            id: "assess-adoption",
            eyebrow: "Evaluando Advenia",
            title: "Evaluar la adopción en tu iglesia",
            description:
                "Conoce cómo funciona Advenia en la práctica, distingue costos de software y hospedaje, preséntalo al liderazgo y evalúa la viabilidad con un administrador de instalación.",
            href: "/es/docs/primeros-pasos/recorrido-del-producto",
            actionLabel: "Comenzar el recorrido",
        },
        {
            id: "join-church",
            eyebrow: "Tu iglesia ya usa Advenia",
            title: "Unirse a una iglesia existente",
            description:
                "Abre el enlace de invitación de tu iglesia, verifica que estás ingresando a la iglesia correcta, crea tu contraseña o usa tu acceso actual y recorre la pantalla de escritorio.",
            href: "/es/docs/primeros-pasos/unirse-a-una-iglesia",
            actionLabel: "Seguir la guía de invitación",
        },
        {
            id: "install-advenia",
            eyebrow: "Instalación técnica",
            title: "Instalar y operar Advenia",
            description:
                "Revisa requisitos de servidor, PostgreSQL, almacenamiento de archivos, dominio con HTTPS, correo y verificación para desplegar una instalación propia.",
            href: "/es/docs/instalacion",
            actionLabel: "Ir a Instalación",
        },
    ],
};

const CATEGORIES_BY_LOCALE: Record<RouteLocale, DocsCategoryCard[]> = {
    en: [
        {
            id: "getting-started",
            title: "Getting started",
            description:
                "Product tour, costs, leadership presentation, IT assessment, joining by Invitation, desktop tour, roles, help, and first Sabbath tutorial.",
            href: "/en/docs/getting-started",
        },
        {
            id: "members",
            title: "Members",
            description: "Account access, preferences, Consent, Assignments, responses, Unavailability, Swaps, Handovers, and history.",
            href: "/en/docs/members",
        },
        {
            id: "ministry-leaders",
            title: "Ministry leaders",
            description:
                "Participants, Positions, Service needs, Drafts, Conflicts, publication, substitutions, reports, and notice-board sheets.",
            href: "/en/docs/ministry-leaders",
        },
        {
            id: "church-administrators",
            title: "Church administrators",
            description:
                "Church settings, People, Invitations, Ministries, Services, Unified Schedule, reminders, Consent, and Church export.",
            href: "/en/docs/church-administrators",
        },
        {
            id: "instance-administrators",
            title: "Instance administrators",
            description:
                "Architecture, sizing, tested installation recipes, upgrades, recovery, monitoring, multi-Church setup, and transfers.",
            href: "/en/docs/instance-administrators",
        },
        {
            id: "developers-integrations",
            title: "Developers and integrations",
            description: "API basics, keys, authentication, permissions, pagination, filters, signed webhooks, and integration practices.",
            href: "/en/docs/developers-and-integrations",
        },
        {
            id: "contributors",
            title: "Contributors",
            description: "Bug reports, proposals, translations, documentation edits, local setup, tests, and pull request review.",
            href: "/en/docs/contributors",
        },
        {
            id: "reference",
            title: "Reference",
            description: "Read-only, release-matched API operations, parameters, data types, errors, and outgoing webhook payloads.",
            href: "/en/docs/reference",
        },
        {
            id: "troubleshooting",
            title: "Troubleshooting",
            description:
                "Symptom-first recovery paths for missing Invitations, unavailable controls, missed messages, and missing Schedules.",
            href: "/en/docs/troubleshooting",
        },
        {
            id: "glossary",
            title: "Glossary",
            description: "Advenia terms explained through everyday local Church situations.",
            href: "/en/docs/glossary",
        },
    ],
    pt: [
        {
            id: "getting-started",
            title: "Primeiros passos",
            description:
                "Tour do produto, custos, apresentação à liderança, viabilidade técnica, convite, interface no computador, papéis, ajuda e primeiro sábado.",
            href: "/pt/docs/primeiros-passos",
        },
        {
            id: "members",
            title: "Membros",
            description:
                "Acesso à conta, preferências, consentimento, escalações, respostas, indisponibilidade, trocas, repasses e histórico.",
            href: "/pt/docs/membros",
        },
        {
            id: "ministry-leaders",
            title: "Líderes de ministério",
            description:
                "Participantes, funções, necessidades dos cultos, rascunhos, conflitos, publicação, substituições, relatórios e folhas de mural.",
            href: "/pt/docs/lideres-de-ministerio",
        },
        {
            id: "church-administrators",
            title: "Administradores da igreja",
            description:
                "Configurações da igreja, pessoas, convites, ministérios, cultos, escala geral, lembretes, consentimento e exportação.",
            href: "/pt/docs/administradores-da-igreja",
        },
        {
            id: "instance-administrators",
            title: "Administradores da instalação",
            description:
                "Arquitetura, dimensionamento, receitas testadas de instalação, atualizações, recuperação, monitoramento e transferências.",
            href: "/pt/docs/administradores-da-instalacao",
        },
        {
            id: "developers-integrations",
            title: "Desenvolvedores e integrações",
            description: "Conceitos de API, chaves, autenticação, permissões, paginação, filtros, webhooks assinados e boas práticas.",
            href: "/pt/docs/desenvolvedores-e-integracoes",
        },
        {
            id: "contributors",
            title: "Contribuidores",
            description:
                "Relatos de problemas, propostas, traduções, melhorias na documentação, ambiente local, testes e revisão de pull requests.",
            href: "/pt/docs/contribuidores",
        },
        {
            id: "reference",
            title: "Referência",
            description: "Operações da API somente leitura por versão, parâmetros, tipos, erros e payloads de webhooks enviados.",
            href: "/pt/docs/referencia",
        },
        {
            id: "troubleshooting",
            title: "Solução de problemas",
            description:
                "Diagnóstico a partir de sintomas para convites ausentes, controles indisponíveis, mensagens perdidas e escalas não exibidas.",
            href: "/pt/docs/solucao-de-problemas",
        },
        {
            id: "glossary",
            title: "Glossário",
            description: "Termos do Advenia explicados em situações do dia a dia da igreja local.",
            href: "/pt/docs/glossario",
        },
    ],
    es: [
        {
            id: "getting-started",
            title: "Primeros pasos",
            description:
                "Recorrido del producto, costos, presentación al liderazgo, evaluación técnica, invitación, interfaz de escritorio, roles, ayuda y primer sábado.",
            href: "/es/docs/primeros-pasos",
        },
        {
            id: "members",
            title: "Miembros",
            description:
                "Acceso a la cuenta, preferencias, consentimiento, asignaciones, respuestas, indisponibilidad, cambios, traspasos e historial.",
            href: "/es/docs/miembros",
        },
        {
            id: "ministry-leaders",
            title: "Líderes de ministerio",
            description:
                "Participantes, funciones, necesidades de cultos, borradores, conflictos, publicación, reemplazos, reportes y hojas del mural.",
            href: "/es/docs/lideres-de-ministerio",
        },
        {
            id: "church-administrators",
            title: "Administradores de iglesia",
            description:
                "Configuración de la iglesia, personas, invitaciones, ministerios, cultos, programación general, recordatorios y exportación.",
            href: "/es/docs/administradores-de-iglesia",
        },
        {
            id: "instance-administrators",
            title: "Administradores de instalación",
            description:
                "Arquitectura, dimensionamiento, recetas probadas de instalación, actualizaciones, recuperación, monitoreo y transferencias.",
            href: "/es/docs/administradores-de-instalacion",
        },
        {
            id: "developers-integrations",
            title: "Desarrolladores e integraciones",
            description:
                "Fundamentos de API, claves, autenticación, permisos, paginación, filtros, webhooks firmados y prácticas de integración.",
            href: "/es/docs/desarrolladores-e-integraciones",
        },
        {
            id: "contributors",
            title: "Colaboradores",
            description:
                "Reportes de errores, propuestas, traducciones, mejoras de documentación, entorno local, pruebas y revisión de cambios.",
            href: "/es/docs/colaboradores",
        },
        {
            id: "reference",
            title: "Referencia",
            description:
                "Operaciones de API de solo lectura por versión, parámetros, tipos de datos, errores y payloads de webhooks salientes.",
            href: "/es/docs/referencia",
        },
        {
            id: "troubleshooting",
            title: "Solución de problemas",
            description:
                "Recuperación a partir de síntomas para invitaciones faltantes, controles no visibles, mensajes perdidos y turnos ausentes.",
            href: "/es/docs/solucion-de-problemas",
        },
        {
            id: "glossary",
            title: "Glosario",
            description: "Términos de Advenia explicados con situaciones cotidianas de la iglesia local.",
            href: "/es/docs/glosario",
        },
    ],
};

export function getDocsStartingPaths(locale: RouteLocale): DocsStartingPathCard[] {
    return STARTING_PATHS_BY_LOCALE[locale];
}

export function getDocsCategories(locale: RouteLocale): DocsCategoryCard[] {
    return CATEGORIES_BY_LOCALE[locale];
}

export function validateDocsMetaOrder(pages: readonly string[]): { valid: boolean; errors: string[] } {
    const expected = ["index", ...DOCS_SECTION_IDS];
    const errors: string[] = [];

    if (pages.length !== expected.length) {
        errors.push(`Expected ${expected.length} root entries (${expected.join(", ")}), got ${pages.length} (${pages.join(", ")}).`);
        return { valid: false, errors };
    }

    for (let index = 0; index < expected.length; index++) {
        if (pages[index] !== expected[index]) {
            errors.push(`Root docs navigation entry ${index + 1} is "${pages[index]}", expected "${expected[index]}".`);
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}
