import type { RouteLocale } from "@/lib/i18n/config";

export interface ReferenceGroupLocaleCopy {
    slug: string;
    title: string;
    description: string;
    intro: string;
    authNote: string;
}

interface ReferenceGroupBase {
    fileSlug: string;
    pageId: string;
    locales: Record<RouteLocale, ReferenceGroupLocaleCopy>;
}

export type ReferenceGroupDefinition =
    (ReferenceGroupBase & { kind: "tag"; openApiTag: string }) | (ReferenceGroupBase & { kind: "webhooks" });

export const REFERENCE_GROUPS: readonly ReferenceGroupDefinition[] = [
    {
        fileSlug: "health",
        pageId: "reference-health",
        kind: "tag",
        openApiTag: "Health",
        locales: {
            en: {
                slug: "reference/health",
                title: "Health & metrics",
                description: "Liveness, readiness, and Prometheus metrics endpoints for monitoring an Advenia Instance.",
                intro: "Operational probes and Prometheus metrics exposed by an Advenia Instance. Use `/api/health` for liveness, `/api/health/ready` for database and storage readiness, and `/api/metrics` for scraping.",
                authNote:
                    "`/api/health` and `/api/health/ready` require no credentials. `/api/metrics` requires `Authorization: Bearer <METRICS_TOKEN>`, and always answers 401 in production while `METRICS_TOKEN` is unset.",
            },
            pt: {
                slug: "referencia/saude-e-metricas",
                title: "Saúde e métricas",
                description: "Endpoints de liveness, readiness e métricas Prometheus para monitorar uma instalação do Advenia.",
                intro: "Sondas operacionais e métricas Prometheus expostas por uma instalação do Advenia. Use `/api/health` para liveness, `/api/health/ready` para prontidão de banco de dados e armazenamento, e `/api/metrics` para coleta de métricas.",
                authNote:
                    "`/api/health` e `/api/health/ready` não exigem credenciais. `/api/metrics` exige `Authorization: Bearer <METRICS_TOKEN>` e, em produção, responde sempre 401 enquanto `METRICS_TOKEN` não estiver configurado.",
            },
            es: {
                slug: "referencia/salud-y-metricas",
                title: "Salud y métricas",
                description: "Endpoints de liveness, readiness y métricas Prometheus para monitorear una instalación de Advenia.",
                intro: "Sondas operativas y métricas Prometheus expuestas por una instalación de Advenia. Usa `/api/health` para liveness, `/api/health/ready` para disponibilidad de base de datos y almacenamiento, y `/api/metrics` para recolección.",
                authNote:
                    "`/api/health` y `/api/health/ready` no requieren credenciales. `/api/metrics` exige `Authorization: Bearer <METRICS_TOKEN>` y, en producción, siempre responde 401 mientras `METRICS_TOKEN` no esté configurado.",
            },
        },
    },
    {
        fileSlug: "authentication",
        pageId: "reference-authentication",
        kind: "tag",
        openApiTag: "Authentication",
        locales: {
            en: {
                slug: "reference/authentication",
                title: "Sign-in & account sessions",
                description: "Sign in, register, complete a second factor, ask for a password reset, and change the password of a login.",
                intro: "Endpoints an application uses to sign a person in with their own account. They answer with session cookies. An integration that runs without a person should use a personal API key instead.",
                authNote:
                    "These endpoints accept no API key (`SESSION_REQUIRED`). Keep every `Set-Cookie` you receive, and send `expo-origin: advenia://` only from the native app. Check or end the session in **Users & current profile**.",
            },
            pt: {
                slug: "referencia/autenticacao",
                title: "Login e sessões da conta",
                description: "Entre, crie uma conta, conclua o segundo fator, peça a redefinição da senha e troque a senha de uma conta.",
                intro: "Endpoints que um aplicativo usa para autenticar uma pessoa com a própria conta. A resposta traz cookies de sessão. Uma integração que roda sem uma pessoa deve usar uma chave de API pessoal.",
                authNote:
                    "Estes endpoints não aceitam chave de API (`SESSION_REQUIRED`). Guarde todos os `Set-Cookie` recebidos e envie `expo-origin: advenia://` apenas a partir do aplicativo nativo. Consulte ou encerre a sessão em **Usuários e perfil atual**.",
            },
            es: {
                slug: "referencia/autenticacion",
                title: "Inicio de sesión y sesiones",
                description: "Inicia sesión, crea una cuenta, completa el segundo factor, solicita restablecer la contraseña y cámbiala.",
                intro: "Endpoints que una aplicación usa para autenticar a una persona con su propia cuenta. La respuesta trae cookies de sesión. Una integración que funciona sin una persona debe usar una clave de API personal.",
                authNote:
                    "Estos endpoints no aceptan clave de API (`SESSION_REQUIRED`). Guarda todos los `Set-Cookie` recibidos y envía `expo-origin: advenia://` solo desde la aplicación nativa. Consulta o cierra la sesión en **Usuarios y perfil actual**.",
            },
        },
    },
    {
        fileSlug: "users",
        pageId: "reference-users",
        kind: "tag",
        openApiTag: "Users",
        locales: {
            en: {
                slug: "reference/users",
                title: "Users & current profile",
                description: "Read or update the current user profile, preferences, sessions, data export, and Instance user accounts.",
                intro: "Endpoints for the authenticated caller (`/api/v1/me/**`) and Instance-wide account management (`/api/v1/users/**`). Start with `GET /api/v1/me` to verify your first API key.",
                authNote:
                    "Send `x-api-key` on every call. `/api/v1/users/**` requires Instance administrator permissions (`users:read` or `users:manage`).",
            },
            pt: {
                slug: "referencia/usuarios-e-perfil",
                title: "Usuários e perfil atual",
                description: "Leia ou atualize o perfil atual, preferências, sessões, exportação de dados e contas da instalação.",
                intro: "Endpoints da pessoa autenticada (`/api/v1/me/**`) e gestão de contas da instalação (`/api/v1/users/**`). Comece por `GET /api/v1/me` para validar sua primeira chave de API.",
                authNote:
                    "Envie `x-api-key` em todas as chamadas. `/api/v1/users/**` exige permissões de administrador da instalação (`users:read` ou `users:manage`).",
            },
            es: {
                slug: "referencia/usuarios-y-perfil",
                title: "Usuarios y perfil actual",
                description: "Lee o actualiza el perfil actual, preferencias, sesiones, exportación de datos y cuentas de la instalación.",
                intro: "Endpoints de la persona autenticada (`/api/v1/me/**`) y gestión de cuentas de la instalación (`/api/v1/users/**`). Comienza con `GET /api/v1/me` para verificar tu primera clave de API.",
                authNote:
                    "Envía `x-api-key` en cada llamada. `/api/v1/users/**` requiere permisos de administrador de la instalación (`users:read` o `users:manage`).",
            },
        },
    },
    {
        fileSlug: "instance",
        pageId: "reference-instance",
        kind: "tag",
        openApiTag: "Instance",
        locales: {
            en: {
                slug: "reference/instance",
                title: "Instance & WhatsApp providers",
                description:
                    "Read Instance metadata, configure EvolutionAPI and Meta Cloud API providers, manage templates, and receive Meta webhooks.",
                intro: "Instance-level identity (`/api/v1/instance`) and WhatsApp provider configuration endpoints for Instance administrators, plus Meta template approval webhook endpoints.",
                authNote:
                    "Provider management requires `instance:manage-whatsapp` (Instance administrators). `GET /api/v1/instance` is public.",
            },
            pt: {
                slug: "referencia/instalacao-e-whatsapp",
                title: "Instalação e provedores WhatsApp",
                description:
                    "Leia metadados da instalação, configure EvolutionAPI e Meta Cloud API, gerencie templates e receba webhooks da Meta.",
                intro: "Identidade da instalação (`/api/v1/instance`) e endpoints de configuração de provedores WhatsApp para administradores da instalação, além dos endpoints de webhook de templates da Meta.",
                authNote:
                    "A configuração de provedores exige `instance:manage-whatsapp` (administradores da instalação). `GET /api/v1/instance` é público.",
            },
            es: {
                slug: "referencia/instalacion-y-whatsapp",
                title: "Instalación y proveedores WhatsApp",
                description:
                    "Lee metadatos de la instalación, configura EvolutionAPI y Meta Cloud API, gestiona plantillas y recibe webhooks de Meta.",
                intro: "Identidad de la instalación (`/api/v1/instance`) y endpoints de configuración de proveedores WhatsApp para administradores de la instalación, además de los endpoints webhook de plantillas de Meta.",
                authNote:
                    "La gestión de proveedores requiere `instance:manage-whatsapp` (administradores de la instalación). `GET /api/v1/instance` es público.",
            },
        },
    },
    {
        fileSlug: "churches",
        pageId: "reference-churches",
        kind: "tag",
        openApiTag: "Churches",
        locales: {
            en: {
                slug: "reference/churches",
                title: "Churches, exports & imports",
                description:
                    "List active Church contexts, manage Churches, configure Church WhatsApp settings, and run encrypted `.advenia` exports and imports.",
                intro: "Discover the Churches your API key can access via `GET /api/v1/me/church-contexts`, manage Church settings and WhatsApp provider selection, and transfer Churches using encrypted `.advenia` archives.",
                authNote:
                    "Creating, deactivating, deleting, or importing Churches requires Instance administrator permissions (`churches:manage`). Church settings and exports follow Church administrator permissions.",
            },
            pt: {
                slug: "referencia/igrejas-exportacoes-e-importacoes",
                title: "Igrejas, exportações e importações",
                description:
                    "Liste contextos de igreja ativos, gerencie igrejas, configure WhatsApp por igreja e execute exportações e importações `.advenia`.",
                intro: "Descubra as igrejas acessíveis pela sua chave via `GET /api/v1/me/church-contexts`, gerencie configurações e seleção de WhatsApp da igreja, e transfira igrejas com pacotes `.advenia` criptografados.",
                authNote:
                    "Criar, desativar, excluir ou importar igrejas exige permissão de administrador da instalação (`churches:manage`). Configurações e exportações seguem permissões de administrador da igreja.",
            },
            es: {
                slug: "referencia/iglesias-exportaciones-e-importaciones",
                title: "Iglesias, exportaciones e importaciones",
                description:
                    "Lista contextos de iglesia activos, gestiona iglesias, configura WhatsApp por iglesia y ejecuta exportaciones e importaciones `.advenia`.",
                intro: "Descubre las iglesias accesibles para tu clave mediante `GET /api/v1/me/church-contexts`, gestiona ajustes y WhatsApp de la iglesia, y transfiere iglesias con archivos `.advenia` cifrados.",
                authNote:
                    "Crear, desactivar, eliminar o importar iglesias requiere permiso de administrador de la instalación (`churches:manage`). Los ajustes y exportaciones siguen permisos de administrador de la iglesia.",
            },
        },
    },
    {
        fileSlug: "home",
        pageId: "reference-home",
        kind: "tag",
        openApiTag: "Home",
        locales: {
            en: {
                slug: "reference/home",
                title: "Church home",
                description: "Read the unified Church Home summary tailored to the caller's role and upcoming participation.",
                intro: "Returns the caller's upcoming Assignments, pending responses, and role-appropriate operational attention items for a Church.",
                authNote:
                    "Requires `church:view` in the target Church. Operational attention sections appear for Church administrators and Ministry leaders (`church:home-operations`).",
            },
            pt: {
                slug: "referencia/inicio-da-igreja",
                title: "Início da igreja",
                description: "Leia o resumo unificado da tela inicial da igreja adaptado ao papel e às próximas escalas da pessoa.",
                intro: "Retorna as próximas designações, respostas pendentes e alertas operacionais compatíveis com o papel de quem faz a chamada na igreja.",
                authNote:
                    "Exige `church:view` na igreja alvo. Seções de atenção operacional aparecem para administradores da igreja e líderes de ministério (`church:home-operations`).",
            },
            es: {
                slug: "referencia/inicio-de-iglesia",
                title: "Inicio de la iglesia",
                description: "Lee el resumen unificado del inicio de la iglesia adaptado al rol y a la próxima participación.",
                intro: "Devuelve las próximas asignaciones, respuestas pendientes y avisos operativos acordes al rol de quien llama dentro de la iglesia.",
                authNote:
                    "Requiere `church:view` en la iglesia destino. Las secciones de atención operativa aparecen para administradores de la iglesia y líderes de ministerio (`church:home-operations`).",
            },
        },
    },
    {
        fileSlug: "people",
        pageId: "reference-people",
        kind: "tag",
        openApiTag: "People",
        locales: {
            en: {
                slug: "reference/people",
                title: "People",
                description: "Register, list, search, update, export, invite, and remove People in a Church.",
                intro: "Manage a Church's People directory, Invitations, photos, status counts, and individual data exports.",
                authNote:
                    "Visibility and write operations depend on Church administrator or Ministry leader permissions inside the target Church.",
            },
            pt: {
                slug: "referencia/pessoas",
                title: "Pessoas",
                description: "Cadastre, liste, busque, atualize, exporte, convide e remova pessoas em uma igreja.",
                intro: "Gerencie o diretório de pessoas da igreja, convites, fotos, contagens de status e exportações individuais de dados.",
                authNote:
                    "Visibilidade e operações de escrita dependem das permissões de administrador da igreja ou líder de ministério na igreja alvo.",
            },
            es: {
                slug: "referencia/personas",
                title: "Personas",
                description: "Registra, lista, busca, actualiza, exporta, invita y elimina personas en una iglesia.",
                intro: "Gestiona el directorio de personas de la iglesia, invitaciones, fotos, conteos de estado y exportaciones individuales de datos.",
                authNote:
                    "La visibilidad y las operaciones de escritura dependen de los permisos de administrador de la iglesia o líder de ministerio en la iglesia destino.",
            },
        },
    },
    {
        fileSlug: "invitations",
        pageId: "reference-invitations",
        kind: "tag",
        openApiTag: "Invitations",
        locales: {
            en: {
                slug: "reference/invitations",
                title: "Invitations",
                description: "Inspect, accept, or decline a Church Invitation link using its token.",
                intro: "Token-based endpoints that back the Church Invitation acceptance and decline workflow.",
                authNote: "Invitation endpoints identify the recipient through the single-use link token in the URL path.",
            },
            pt: {
                slug: "referencia/convites",
                title: "Convites",
                description: "Consulte, aceite ou recuse um link de convite de igreja usando o token.",
                intro: "Endpoints baseados em token que sustentam o fluxo de aceite e recusa de convites para participar de uma igreja.",
                authNote: "Os endpoints de convite identificam a pessoa convidada pelo token de uso único informado no caminho da URL.",
            },
            es: {
                slug: "referencia/invitaciones",
                title: "Invitaciones",
                description: "Consulta, acepta o rechaza un enlace de invitación de iglesia usando su token.",
                intro: "Endpoints basados en token que respaldan el flujo de aceptación y rechazo de invitaciones para unirse a una iglesia.",
                authNote:
                    "Los endpoints de invitación identifican a la persona invitada mediante el token de un solo uso en la ruta de la URL.",
            },
        },
    },
    {
        fileSlug: "ministries",
        pageId: "reference-ministries",
        kind: "tag",
        openApiTag: "Ministries",
        locales: {
            en: {
                slug: "reference/ministries",
                title: "Ministries, leaders & positions",
                description:
                    "Create and organize Ministries, Ministry leaders, serving participants, Positions, and default Ministry catalogs.",
                intro: "Manage a Church's Ministries, appoint or remove Ministry leaders, organize who serves in each Ministry, and configure explicit Positions.",
                authNote:
                    "Reading Ministries requires `church:ministries`. Creating or deleting Ministries requires `church:manage-ministries` (Church administrators); managing participants and Positions is available to Church administrators and that Ministry's leaders.",
            },
            pt: {
                slug: "referencia/ministerios-lideres-e-funcoes",
                title: "Ministérios, líderes e funções",
                description: "Crie e organize ministérios, líderes de ministério, participantes, funções e catálogo padrão de ministérios.",
                intro: "Gerencie os ministérios da igreja, nomeie ou remova líderes de ministério, organize quem serve em cada ministério e configure funções explícitas.",
                authNote:
                    "Ler ministérios exige `church:ministries`. Criar ou excluir ministérios exige `church:manage-ministries` (administradores da igreja); gerenciar participantes e funções é permitido a administradores da igreja e líderes daquele ministério.",
            },
            es: {
                slug: "referencia/ministerios-lideres-y-posiciones",
                title: "Ministerios, líderes y posiciones",
                description:
                    "Crea y organiza ministerios, líderes de ministerio, participantes, posiciones y el catálogo predeterminado de ministerios.",
                intro: "Gestiona los ministerios de la iglesia, nombra o quita líderes de ministerio, organiza quién sirve en cada ministerio y configura posiciones explícitas.",
                authNote:
                    "Leer ministerios requiere `church:ministries`. Crear o eliminar ministerios requiere `church:manage-ministries` (administradores de la iglesia); gestionar participantes y posiciones está disponible para administradores de la iglesia y líderes de ese ministerio.",
            },
        },
    },
    {
        fileSlug: "services",
        pageId: "reference-services",
        kind: "tag",
        openApiTag: "Services",
        locales: {
            en: {
                slug: "reference/services",
                title: "Services & recurring series",
                description:
                    "Read monthly Services, create one-off Services, manage recurring Service series, resolve DST pending times, and cancel or reopen Services.",
                intro: "Inspect dated Services by month (`GET /api/v1/churches/{id}/services`), manage weekly recurring Service series, and handle daylight-saving pending times.",
                authNote:
                    "Reading Services requires `church:services` (Church administrators, Ministry leaders, or Instance administrators). Creating, editing, cancelling, or deleting Services requires `church:manage-services` (Church administrators).",
            },
            pt: {
                slug: "referencia/cultos-e-series-recorrentes",
                title: "Cultos e séries recorrentes",
                description:
                    "Leia cultos mensais, crie cultos avulsos, gerencie séries recorrentes, resolva horários pendentes de horário de verão e cancele ou reabra cultos.",
                intro: "Consulte cultos datados por mês (`GET /api/v1/churches/{id}/services`), gerencie séries semanais recorrentes e resolva horários pendentes de mudança de fuso.",
                authNote:
                    "Ler cultos exige `church:services` (administradores da igreja, líderes de ministério ou administradores da instalação). Criar, editar, cancelar ou excluir cultos exige `church:manage-services` (administradores da igreja).",
            },
            es: {
                slug: "referencia/servicios-y-series-recurrentes",
                title: "Servicios y series recurrentes",
                description:
                    "Lee servicios mensuales, crea servicios puntuales, gestiona series recurrentes, resuelve horarios pendientes y cancela o reabre servicios.",
                intro: "Consulta servicios fechados por mes (`GET /api/v1/churches/{id}/services`), gestiona series semanales recurrentes y resuelve horarios pendientes por cambio de horario.",
                authNote:
                    "Leer servicios requiere `church:services` (administradores de la iglesia, líderes de ministerio o administradores de la instalación). Crear, editar, cancelar o eliminar servicios requiere `church:manage-services` (administradores de la iglesia).",
            },
        },
    },
    {
        fileSlug: "schedules",
        pageId: "reference-schedules",
        kind: "tag",
        openApiTag: "Schedules",
        locales: {
            en: {
                slug: "reference/schedules",
                title: "Schedules & assignments",
                description:
                    "Browse published Schedules, edit Drafts, run auto-fill previews, publish Schedules, confirm or decline Assignments, and generate printable PDFs.",
                intro: "Full lifecycle for Ministry Schedules and Assignments: monthly unified views, Draft management, Conflict checks, publication, member responses, and printable notice-board PDFs.",
                authNote:
                    "Browsing published Schedules requires `church:schedules`. Managing Drafts and publishing requires Church administrator or Ministry leader permissions for that Ministry.",
            },
            pt: {
                slug: "referencia/escalas-e-designacoes",
                title: "Escalas e designações",
                description:
                    "Consulte escalas publicadas, edite rascunhos, gere prévias de preenchimento automático, publique escalas, confirme ou recuse designações e gere PDFs para mural.",
                intro: "Ciclo completo de escalas e designações dos ministérios: visão mensal unificada, edição de rascunhos, verificação de conflitos, publicação, respostas de membros e PDFs para impressão.",
                authNote:
                    "Consultar escalas publicadas exige `church:schedules`. Editar rascunhos e publicar exige permissão de administrador da igreja ou líder daquele ministério.",
            },
            es: {
                slug: "referencia/turnos-y-asignaciones",
                title: "Turnos y asignaciones",
                description:
                    "Consulta turnos publicados, edita borradores, previsualiza autocompletado, publica turnos, confirma o rechaza asignaciones y genera PDFs imprimibles.",
                intro: "Ciclo completo de turnos y asignaciones de ministerios: vista mensual unificada, gestión de borradores, detección de conflictos, publicación, respuestas de miembros y PDFs para cartelera.",
                authNote:
                    "Consultar turnos publicados requiere `church:schedules`. Gestionar borradores y publicar requiere permiso de administrador de la iglesia o líder de ese ministerio.",
            },
        },
    },
    {
        fileSlug: "swaps",
        pageId: "reference-swaps",
        kind: "tag",
        openApiTag: "Swaps",
        locales: {
            en: {
                slug: "reference/swaps",
                title: "Swaps & handovers",
                description: "List eligible targets, propose Swaps or Handovers, and accept, refuse, or withdraw pending requests.",
                intro: "Coordinate Assignment replacements between eligible Ministry participants while preserving Conflict and Unavailability rules.",
                authNote:
                    "Requires `church:swaps` in the target Church. Oversight across other people's requests requires `church:swaps-oversight` or `church:swaps-all`.",
            },
            pt: {
                slug: "referencia/trocas-e-repasses",
                title: "Trocas e repasses",
                description: "Liste pessoas elegíveis, proponha trocas ou repasses e aceite, recuse ou retire solicitações pendentes.",
                intro: "Coordene substituições de designações entre participantes elegíveis do ministério respeitando regras de conflito e indisponibilidade.",
                authNote:
                    "Exige `church:swaps` na igreja alvo. Acompanhamento de solicitações de outras pessoas exige `church:swaps-oversight` ou `church:swaps-all`.",
            },
            es: {
                slug: "referencia/intercambios-y-relevos",
                title: "Cambios y traspasos",
                description: "Lista personas elegibles, propone cambios o traspasos y acepta, rechaza o retira solicitudes pendientes.",
                intro: "Coordina reemplazos de asignaciones entre participantes elegibles del ministerio respetando las reglas de conflictos e indisponibilidad.",
                authNote:
                    "Requiere `church:swaps` en la iglesia destino. La supervisión de solicitudes ajenas requiere `church:swaps-oversight` o `church:swaps-all`.",
            },
        },
    },
    {
        fileSlug: "unavailability",
        pageId: "reference-unavailability",
        kind: "tag",
        openApiTag: "Unavailability",
        locales: {
            en: {
                slug: "reference/unavailability",
                title: "Unavailability",
                description: "Declare personal Unavailability windows or manage Church-recorded Unavailability for a Person.",
                intro: "Manage personal Unavailability across Churches (`/api/v1/me/unavailabilities/**`) and Church-managed Unavailability records for individual People.",
                authNote:
                    "Personal endpoints act on the authenticated caller. Church-scoped endpoints require Church administrator or appropriate Ministry leadership permissions.",
            },
            pt: {
                slug: "referencia/indisponibilidade",
                title: "Indisponibilidade",
                description:
                    "Declare janelas pessoais de indisponibilidade ou gerencie registros de indisponibilidade mantidos pela igreja para uma pessoa.",
                intro: "Gerencie indisponibilidade pessoal entre igrejas (`/api/v1/me/unavailabilities/**`) e registros administrados pela igreja para cada pessoa.",
                authNote:
                    "Os endpoints pessoais atuam sobre a pessoa autenticada. Endpoints por igreja exigem permissões de administrador da igreja ou liderança de ministério aplicável.",
            },
            es: {
                slug: "referencia/indisponibilidad",
                title: "Indisponibilidad",
                description:
                    "Declara períodos personales de indisponibilidad o gestiona registros de indisponibilidad guardados por la iglesia para una persona.",
                intro: "Gestiona la indisponibilidad personal entre iglesias (`/api/v1/me/unavailabilities/**`) y los registros administrados por la iglesia para cada persona.",
                authNote:
                    "Los endpoints personales actúan sobre la persona autenticada. Los endpoints por iglesia requieren permisos de administrador de la iglesia o liderazgo de ministerio aplicable.",
            },
        },
    },
    {
        fileSlug: "notifications",
        pageId: "reference-notifications",
        kind: "tag",
        openApiTag: "Notifications",
        locales: {
            en: {
                slug: "reference/notifications",
                title: "Notifications & delivery log",
                description:
                    "Read in-app notifications, inspect Church email and WhatsApp delivery logs, handle response links, and receive provider delivery webhooks.",
                intro: "Covers personal in-app notifications, Church delivery logs and resends, one-click response/stop-reminder/WhatsApp action links, and inbound Resend/EvolutionAPI delivery webhooks.",
                authNote:
                    "Personal notifications require an authenticated caller. Delivery logs require Church administrator permissions; token links and inbound provider webhooks use their respective tokens or signatures.",
            },
            pt: {
                slug: "referencia/notificacoes-e-historico-de-envios",
                title: "Notificações e histórico de envios",
                description:
                    "Leia notificações internas, consulte o histórico de envios de e-mail e WhatsApp da igreja, links de resposta e webhooks de provedores.",
                intro: "Cobre notificações pessoais no aplicativo, histórico e reenvios da igreja, links de resposta, cancelamento de lembretes, ações de WhatsApp e webhooks de entrega do Resend e EvolutionAPI.",
                authNote:
                    "Notificações pessoais exigem autenticação. O histórico de envios exige permissão de administrador da igreja; links com token e webhooks de provedores usam seus tokens ou assinaturas.",
            },
            es: {
                slug: "referencia/notificaciones-y-registro-de-envios",
                title: "Notificaciones y registro de envíos",
                description:
                    "Lee notificaciones internas, consulta el historial de envíos de correo y WhatsApp de la iglesia, enlaces de respuesta y webhooks de proveedores.",
                intro: "Cubre notificaciones personales en la aplicación, registro y reenvíos de la iglesia, enlaces de respuesta, detención de recordatorios, acciones de WhatsApp y webhooks de Resend y EvolutionAPI.",
                authNote:
                    "Las notificaciones personales requieren autenticación. El registro de envíos requiere permiso de administrador de la iglesia; los enlaces con token y webhooks de proveedores usan sus tokens o firmas.",
            },
        },
    },
    {
        fileSlug: "privacy",
        pageId: "reference-privacy",
        kind: "tag",
        openApiTag: "Privacy",
        locales: {
            en: {
                slug: "reference/privacy",
                title: "Privacy, consent & WhatsApp authorization",
                description:
                    "Manage Church privacy notices, retention previews, Consent requests, self-service consent links, and WhatsApp authorizations.",
                intro: "Comprehensive endpoints for Church privacy notice drafts and published versions, Consent management (for signed-in people and link-only people), data retention previews, and per-Church WhatsApp authorization.",
                authNote:
                    "Church privacy notice administration and retention previews require Church administrator permissions. Self-service endpoints act on the authenticated caller or the bearer consent-management token.",
            },
            pt: {
                slug: "referencia/privacidade-e-consentimento",
                title: "Privacidade, consentimento e autorização de WhatsApp",
                description:
                    "Gerencie avisos de privacidade da igreja, prévias de retenção, solicitações e links de consentimento e autorizações de WhatsApp.",
                intro: "Endpoints completos para rascunhos e versões publicadas do aviso de privacidade, gestão de consentimento (para contas e links sem login), prévia de retenção e autorização de WhatsApp por igreja.",
                authNote:
                    "Gerenciar avisos de privacidade e prévias de retenção exige permissão de administrador da igreja. Endpoints de autoatendimento atuam sobre a pessoa autenticada ou o token do link de gestão de consentimento.",
            },
            es: {
                slug: "referencia/privacidad-y-consentimiento",
                title: "Privacidad, consentimiento y autorización de WhatsApp",
                description:
                    "Gestiona avisos de privacidad de la iglesia, vistas previas de retención, solicitudes y enlaces de consentimiento y autorizaciones de WhatsApp.",
                intro: "Endpoints completos para borradores y versiones publicadas del aviso de privacidad, gestión de consentimiento (para cuentas y enlaces sin inicio de sesión), vistas previas de retención y autorización de WhatsApp por iglesia.",
                authNote:
                    "La gestión de avisos de privacidad y vistas previas de retención requiere permiso de administrador de la iglesia. Los endpoints de autoservicio actúan sobre la persona autenticada o el token de gestión de consentimiento.",
            },
        },
    },
    {
        fileSlug: "reports",
        pageId: "reference-reports",
        kind: "tag",
        openApiTag: "Reports",
        locales: {
            en: {
                slug: "reference/reports",
                title: "Reports",
                description:
                    "Query participation, workload frequency, Ministry summaries, Schedule coverage, Swaps, and personal Assignment history.",
                intro: "Read-only analytical reports for Church administrators and Ministry leaders, plus personal Assignment history (`/api/v1/me/assignment-history`).",
                authNote:
                    "Church reports respect the caller's role scope (Church-wide for administrators, led Ministries for Ministry leaders) and honor Consent visibility rules.",
            },
            pt: {
                slug: "referencia/relatorios",
                title: "Relatórios",
                description:
                    "Consulte relatórios de participação, frequência de escalas, resumo de ministérios, cobertura, trocas e histórico pessoal.",
                intro: "Relatórios analíticos somente leitura para administradores da igreja e líderes de ministério, além do histórico pessoal de designações (`/api/v1/me/assignment-history`).",
                authNote:
                    "Os relatórios da igreja respeitam o alcance do papel de quem consulta (toda a igreja para administradores, ministérios liderados para líderes) e as regras de consentimento.",
            },
            es: {
                slug: "referencia/reportes",
                title: "Reportes",
                description:
                    "Consulta reportes de participación, frecuencia de carga, resúmenes de ministerios, cobertura de turnos, intercambios e historial personal.",
                intro: "Reportes analíticos de solo lectura para administradores de la iglesia y líderes de ministerio, además del historial personal de asignaciones (`/api/v1/me/assignment-history`).",
                authNote:
                    "Los reportes de la iglesia respetan el alcance del rol de quien consulta (toda la iglesia para administradores, ministerios liderados para líderes) y las reglas de consentimiento.",
            },
        },
    },
    {
        fileSlug: "webhooks",
        pageId: "reference-webhooks",
        kind: "tag",
        openApiTag: "Webhooks",
        locales: {
            en: {
                slug: "reference/webhooks",
                title: "Webhook endpoints & deliveries",
                description: "Register, update, pause, delete, test, inspect deliveries, and redeliver Church webhook endpoints.",
                intro: "Manage a Church's outgoing webhook subscriptions, send `webhook.test` events, inspect delivery attempts, and trigger manual redelivery. See Outgoing webhook payloads for every event envelope.",
                authNote:
                    "Listing endpoints and deliveries requires `church:webhooks` (Church administrators or Instance administrators). Creating, updating, deleting, testing, or redelivering requires `church:administer` (Church administrators) with a `write` API key scope.",
            },
            pt: {
                slug: "referencia/endpoints-de-webhook",
                title: "Endpoints e entregas de webhook",
                description:
                    "Registre, atualize, pause, exclua, teste, inspecione entregas e reenvie eventos de endpoints de webhook da igreja.",
                intro: "Gerencie assinaturas de webhooks de saída da igreja, envie eventos `webhook.test`, inspecione tentativas de entrega e acione reenvio manual. Veja Payloads de webhooks enviados para o formato completo de cada evento.",
                authNote:
                    "Listar endpoints e entregas exige `church:webhooks` (administradores da igreja ou da instalação). Criar, atualizar, excluir, testar ou reenviar exige `church:administer` (administradores da igreja) com escopo `write`.",
            },
            es: {
                slug: "referencia/endpoints-de-webhook",
                title: "Endpoints y entregas de webhook",
                description:
                    "Registra, actualiza, pausa, elimina, prueba, inspecciona entregas y reenvía eventos de los endpoints webhook de la iglesia.",
                intro: "Gestiona las suscripciones de webhooks salientes de la iglesia, envía eventos `webhook.test`, inspecciona intentos de entrega y dispara reenvíos manuales. Consulta Payloads de webhooks salientes para el formato de cada evento.",
                authNote:
                    "Listar endpoints y entregas requiere `church:webhooks` (administradores de la iglesia o de la instalación). Crear, actualizar, eliminar, probar o reenviar requiere `church:administer` (administradores de la iglesia) con alcance `write`.",
            },
        },
    },
    {
        fileSlug: "outgoing-webhooks",
        pageId: "reference-outgoing-webhooks",
        kind: "webhooks",
        locales: {
            en: {
                slug: "reference/outgoing-webhooks",
                title: "Outgoing webhook payloads",
                description:
                    "Complete catalog of all 37 signed Standard Webhooks events sent by Advenia, including headers, JSON envelopes, and data schemas.",
                intro: "Every outgoing event delivered by Advenia to a Church's subscribed webhook endpoints—reconciled directly against `WEBHOOK_EVENTS` and `webhook.test` in the verified release. All deliveries use Standard Webhooks signing headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`).",
                authNote:
                    "Verify `webhook-signature` (`v1,<base64 HMAC-SHA256>`) against the raw request body using your endpoint's `whsec_...` secret before trusting any payload, and respond `2xx` within 10 seconds.",
            },
            pt: {
                slug: "referencia/webhooks-enviados",
                title: "Payloads de webhooks enviados",
                description:
                    "Catálogo completo de todos os 37 eventos assinados no padrão Standard Webhooks enviados pelo Advenia, com cabeçalhos, envelopes JSON e esquemas de dados.",
                intro: "Todos os eventos de saída entregues pelo Advenia aos endpoints de webhook da igreja — reconciliados diretamente com `WEBHOOK_EVENTS` e `webhook.test` na versão verificada. Todas as entregas usam cabeçalhos Standard Webhooks (`webhook-id`, `webhook-timestamp`, `webhook-signature`).",
                authNote:
                    "Verifique `webhook-signature` (`v1,<base64 HMAC-SHA256>`) sobre o corpo bruto da requisição usando o segredo `whsec_...` do endpoint antes de confiar no payload e responda `2xx` em até 10 segundos.",
            },
            es: {
                slug: "referencia/webhooks-salientes",
                title: "Payloads de webhooks salientes",
                description:
                    "Catálogo completo de los 37 eventos firmados bajo Standard Webhooks enviados por Advenia, con encabezados, sobres JSON y esquemas de datos.",
                intro: "Todos los eventos salientes entregados por Advenia a los endpoints webhook suscritos de una iglesia, reconciliados directamente contra `WEBHOOK_EVENTS` y `webhook.test` en la versión verificada. Todas las entregas usan encabezados Standard Webhooks (`webhook-id`, `webhook-timestamp`, `webhook-signature`).",
                authNote:
                    "Verifica `webhook-signature` (`v1,<base64 HMAC-SHA256>`) sobre el cuerpo sin procesar usando el secreto `whsec_...` del endpoint antes de confiar en el payload y responde `2xx` en hasta 10 segundos.",
            },
        },
    },
    {
        fileSlug: "uploads",
        pageId: "reference-uploads",
        kind: "tag",
        openApiTag: "Uploads",
        locales: {
            en: {
                slug: "reference/uploads",
                title: "Uploads",
                description: "Stream file uploads, read upload metadata, download stored files, and delete uploads.",
                intro: "Direct streaming upload endpoints backed by the Instance's S3-compatible object storage.",
                authNote:
                    "Requires an authenticated caller. `POST /api/v1/uploads` streams the raw request body directly to storage without buffering or `Idempotency-Key` replay.",
            },
            pt: {
                slug: "referencia/uploads",
                title: "Uploads",
                description: "Envie arquivos por streaming, leia metadados de upload, baixe arquivos armazenados e exclua uploads.",
                intro: "Endpoints de envio direto por streaming apoiados pelo armazenamento de objetos compatível com S3 da instalação.",
                authNote:
                    "Exige pessoa autenticada. `POST /api/v1/uploads` transmite o corpo bruto diretamente ao armazenamento sem buffer intermediário nem replay de `Idempotency-Key`.",
            },
            es: {
                slug: "referencia/archivos-subidos",
                title: "Archivos subidos",
                description: "Sube archivos en streaming, lee metadatos de carga, descarga archivos almacenados y elimina cargas.",
                intro: "Endpoints de carga directa en streaming respaldados por el almacenamiento de objetos compatible con S3 de la instalación.",
                authNote:
                    "Requiere una persona autenticada. `POST /api/v1/uploads` transmite el cuerpo sin procesar directamente al almacenamiento sin almacenamiento en búfer ni repetición de `Idempotency-Key`.",
            },
        },
    },
    {
        fileSlug: "audit",
        pageId: "reference-audit",
        kind: "tag",
        openApiTag: "Audit",
        locales: {
            en: {
                slug: "reference/audit",
                title: "Audit logs",
                description: "Read Instance-level and Church-level chronological audit logs.",
                intro: "Query chronological audit entries for administrative and security-relevant actions at either the Instance level or within a specific Church.",
                authNote:
                    "`GET /api/v1/audit-logs` requires `audit:read` (Instance administrators). `GET /api/v1/churches/{id}/audit-logs` requires `church:audit` (Church administrators or Instance administrators).",
            },
            pt: {
                slug: "referencia/auditoria",
                title: "Logs de auditoria",
                description: "Leia logs cronológicos de auditoria da instalação e de cada igreja.",
                intro: "Consulte registros cronológicos de ações administrativas e relevantes para segurança tanto no nível da instalação quanto dentro de uma igreja específica.",
                authNote:
                    "`GET /api/v1/audit-logs` exige `audit:read` (administradores da instalação). `GET /api/v1/churches/{id}/audit-logs` exige `church:audit` (administradores da igreja ou da instalação).",
            },
            es: {
                slug: "referencia/auditoria",
                title: "Registros de auditoría",
                description: "Lee los registros cronológicos de auditoría a nivel de instalación y de iglesia.",
                intro: "Consulta entradas cronológicas de auditoría para acciones administrativas y relevantes para la seguridad tanto en toda la instalación como dentro de una iglesia específica.",
                authNote:
                    "`GET /api/v1/audit-logs` requiere `audit:read` (administradores de la instalación). `GET /api/v1/churches/{id}/audit-logs` requiere `church:audit` (administradores de la iglesia o de la instalación).",
            },
        },
    },
    {
        fileSlug: "welcome-phrases",
        pageId: "reference-welcome-phrases",
        kind: "tag",
        openApiTag: "Welcome phrases",
        locales: {
            en: {
                slug: "reference/welcome-phrases",
                title: "Welcome phrases",
                description: "Read the localized welcome phrases displayed on the Advenia home experience.",
                intro: "Returns the active welcome phrases for the current moment in the requested language.",
                authNote: "Available to authenticated callers via `x-api-key` or session.",
            },
            pt: {
                slug: "referencia/frases-de-boas-vindas",
                title: "Frases de boas-vindas",
                description: "Leia as frases de boas-vindas localizadas exibidas na experiência inicial do Advenia.",
                intro: "Retorna as frases de boas-vindas ativas para o momento atual no idioma solicitado.",
                authNote: "Disponível para chamadas autenticadas via `x-api-key` ou sessão.",
            },
            es: {
                slug: "referencia/frases-de-bienvenida",
                title: "Frases de bienvenida",
                description: "Lee las frases de bienvenida localizadas mostradas en la experiencia inicial de Advenia.",
                intro: "Devuelve las frases de bienvenida activas para el momento actual en el idioma solicitado.",
                authNote: "Disponible para llamadas autenticadas mediante `x-api-key` o sesión.",
            },
        },
    },
    {
        fileSlug: "assistant",
        pageId: "reference-assistant",
        kind: "tag",
        openApiTag: "Assistant",
        locales: {
            en: {
                slug: "reference/assistant",
                title: "Assistant",
                description: "Read conversations, send messages, approve actions, manage tasks and transcribe audio.",
                intro: "Check model capabilities before enabling a Church. Use the person's Link in that Church for chat and tasks.",
                authNote:
                    "Use a signed-in session for personal requests. An API key cannot substitute for it. Administrative operations check the corresponding Instance or Church role.",
            },
            pt: {
                slug: "referencia/assistente",
                title: "Assistente",
                description: "Leia conversas, envie mensagens, aprove ações, gerencie tarefas e transcreva áudio.",
                intro: "Teste os recursos do modelo antes de ativar uma igreja. Use o vínculo da pessoa nessa igreja para conversar e executar tarefas.",
                authNote:
                    "Pedidos pessoais exigem sessão iniciada. Uma chave de API não substitui a sessão. Operações administrativas verificam o papel na instalação ou na igreja.",
            },
            es: {
                slug: "referencia/asistente",
                title: "Asistente",
                description: "Lee conversaciones, envía mensajes, aprueba acciones, administra tareas y transcribe audio.",
                intro: "Prueba las funciones del modelo antes de activar una iglesia. Usa el vínculo de la persona en esa iglesia para conversar y ejecutar tareas.",
                authNote:
                    "Las solicitudes personales requieren una sesión iniciada. Una clave de API no sustituye la sesión. Las operaciones administrativas verifican el rol en la instalación o la iglesia.",
            },
        },
    },
];
