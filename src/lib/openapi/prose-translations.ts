import descriptionTranslations from "./description-translations.json";
import type { RouteLocale } from "@/lib/i18n/config";
import { OUTGOING_WEBHOOK_DELIVERY_NOTE_EN, PLACEHOLDER_SERVER_DESCRIPTION, WEBHOOK_TEST_DESCRIPTION_EN } from "./reconcile";

export type LocalizedPair = { pt: string; es: string };

/**
 * Complete PT-BR and ES-419 translations for every operation summary in the pinned Advenia OpenAPI contract,
 * keeping every literal API identifier intact.
 */
export const OPERATION_SUMMARY_TRANSLATIONS: Record<string, LocalizedPair> = {
    "Sign in with e-mail and password": { pt: "Entrar com e-mail e senha", es: "Iniciar sesión con correo y contraseña" },
    "Register with e-mail and password": { pt: "Criar conta com e-mail e senha", es: "Crear cuenta con correo y contraseña" },
    "Complete a password sign-in with TOTP or a single-use backup code": {
        pt: "Concluir o login com código TOTP ou código reserva de uso único",
        es: "Completar el acceso con código TOTP o código de respaldo de un solo uso",
    },
    "Request a password reset by email": {
        pt: "Pedir a redefinição da senha por e-mail",
        es: "Solicitar el restablecimiento de la contraseña por correo",
    },
    "Change the current login's password": { pt: "Trocar a senha da conta atual", es: "Cambiar la contraseña de la cuenta actual" },
    "Search the Instance's logins": { pt: "Buscar contas da instalação", es: "Buscar cuentas de la instalación" },
    "Decline several of your own Assignments": { pt: "Recusar várias designações suas", es: "Rechazar varias asignaciones propias" },
    "List active people to assign to a Position": {
        pt: "Listar pessoas ativas para designar a uma função",
        es: "Listar personas activas para asignar a una posición",
    },
    "Search active people to assign to a Position": {
        pt: "Buscar pessoas ativas para designar a uma função",
        es: "Buscar personas activas para asignar a una posición",
    },
    "List who may be named leader of a Ministry": {
        pt: "Listar quem pode ser líder de um ministério",
        es: "Listar quién puede ser líder de un ministerio",
    },
    "Search who serves in a Ministry": { pt: "Buscar quem serve em um ministério", es: "Buscar quién sirve en un ministerio" },
    "List who may be added to a Ministry": {
        pt: "Listar quem pode entrar em um ministério",
        es: "Listar quién puede agregarse a un ministerio",
    },
    "Search the Church's people": { pt: "Buscar pessoas da igreja", es: "Buscar personas de la iglesia" },
    "How many people each filter shows for a search": {
        pt: "Contar pessoas por filtro em uma busca",
        es: "Contar personas por filtro en una búsqueda",
    },
    "Sign out the current session": { pt: "Encerrar a sessão atual", es: "Cerrar la sesión actual" },
    "Read your upcoming Reminders": { pt: "Consultar seus próximos lembretes", es: "Consultar tus próximos recordatorios" },
    "Count who a bulk Consent request would message": {
        pt: "Contar quem receberia um pedido coletivo de consentimento",
        es: "Contar quién recibiría una solicitud masiva de consentimiento",
    },
    "One Church's assistant usage": { pt: "Uso do assistente por igreja", es: "Uso del asistente por iglesia" },
    "Receive private assistant messages and reconcile EvolutionAPI deliveries": {
        pt: "Receber mensagens privadas e conciliar entregas da EvolutionAPI",
        es: "Recibir mensajes privados y conciliar entregas de EvolutionAPI",
    },
    "Receive private assistant messages, delivery statuses and Meta template events": {
        pt: "Receber mensagens privadas, estados de entrega e eventos de modelos da Meta",
        es: "Recibir mensajes privados, estados de entrega y eventos de plantillas de Meta",
    },
    "Read AI settings as an Instance administrator": {
        pt: "Consultar configurações de IA da instalação",
        es: "Consultar la configuración de IA de la instalación",
    },
    "Update AI settings as an Instance administrator": {
        pt: "Atualizar configurações de IA da instalação",
        es: "Actualizar la configuración de IA de la instalación",
    },
    "Assistant usage across the Instance": { pt: "Uso do assistente em toda a instalação", es: "Uso del asistente en toda la instalación" },
    "Read the official documentation cache as an Instance administrator": {
        pt: "Consultar o cache de guias oficiais da instalação",
        es: "Consultar la caché de guías oficiales de la instalación",
    },
    "Refresh the official documentation cache as an Instance administrator": {
        pt: "Atualizar o cache de guias oficiais da instalação",
        es: "Actualizar la caché de guías oficiales de la instalación",
    },
    "Read the Church knowledge index as an Instance administrator": {
        pt: "Consultar o índice de conhecimento das igrejas na instalação",
        es: "Consultar el índice de conocimiento de las iglesias en la instalación",
    },
    "List the Churches where knowledge categories are delegated to you": {
        pt: "Listar igrejas onde você recebeu categorias para gerenciar",
        es: "Listar iglesias donde te delegaron categorías",
    },
    "Read Church assistant settings": {
        pt: "Consultar o assistente da igreja",
        es: "Consultar la configuración del asistente de la iglesia",
    },
    "Update Church assistant settings": { pt: "Configurar o assistente da igreja", es: "Configurar el asistente de la iglesia" },
    "List the WhatsApp groups the Church's connected number takes part in": {
        pt: "Listar grupos de WhatsApp do número conectado da igreja",
        es: "Listar grupos de WhatsApp del número conectado de la iglesia",
    },
    "List the Church's registered WhatsApp groups": {
        pt: "Listar grupos de WhatsApp cadastrados pela igreja",
        es: "Listar grupos de WhatsApp registrados por la iglesia",
    },
    "Register a WhatsApp group for the Church's assistant": {
        pt: "Cadastrar grupo de WhatsApp para o assistente da igreja",
        es: "Registrar un grupo de WhatsApp para el asistente de la iglesia",
    },
    "Read a registered WhatsApp group": { pt: "Consultar grupo de WhatsApp cadastrado", es: "Consultar un grupo de WhatsApp registrado" },
    "Enable, disable or restrict a registered WhatsApp group": {
        pt: "Ativar, desativar ou restringir um grupo cadastrado",
        es: "Activar, desactivar o restringir un grupo registrado",
    },
    "Read acceptance for your Link or a minor you represent": {
        pt: "Consultar o aceite do seu vínculo ou de um menor sob sua responsabilidade",
        es: "Consultar la aceptación de tu vínculo o de un menor a tu cargo",
    },
    "Give or revoke acceptance (revoking erases conversations, summaries and preferences), opt out, set or clear preferences, or clear memory":
        {
            pt: "Aceitar, revogar (apaga conversas, resumos e preferências), sair, ajustar ou limpar preferências ou apagar a memória",
            es: "Aceptar, revocar (borra conversaciones, resúmenes y preferencias), salir, ajustar o borrar preferencias o borrar la memoria",
        },
    "List your Links and those matching your verified Guardian email": {
        pt: "Listar vínculos próprios e os ligados ao seu e-mail verificado de responsável",
        es: "Listar tus vínculos y los asociados a tu correo verificado de tutor",
    },
    "List your conversations on this Link, pinned first, searchable by title": {
        pt: "Listar conversas deste vínculo, fixadas primeiro, com busca por título",
        es: "Listar conversaciones de este vínculo, fijadas primero, con búsqueda por título",
    },
    "Start a conversation (untitled ones take the first request as title)": {
        pt: "Iniciar conversa usando o primeiro pedido como título padrão",
        es: "Iniciar una conversación con la primera solicitud como título predeterminado",
    },
    "Read a conversation": { pt: "Consultar conversa", es: "Consultar una conversación" },
    "Rename, pin or unpin a conversation": {
        pt: "Renomear, fixar ou desafixar conversa",
        es: "Renombrar, fijar o desfijar una conversación",
    },
    "Delete a conversation and its messages for good": {
        pt: "Excluir conversa e mensagens em definitivo",
        es: "Eliminar una conversación y sus mensajes definitivamente",
    },
    "List a conversation's messages, newest first": {
        pt: "Listar mensagens da mais recente à mais antiga",
        es: "Listar mensajes del más reciente al más antiguo",
    },
    "Send a request, with optional page context, and stream the reply": {
        pt: "Enviar pedido com contexto opcional da página e receber resposta em fluxo",
        es: "Enviar una solicitud con contexto opcional de la página y recibir la respuesta en flujo",
    },
    "Answer again the request of the latest interrupted or stopped reply, as a new reply": {
        pt: "Gerar nova resposta para o último pedido interrompido ou parado",
        es: "Generar otra respuesta para la última solicitud interrumpida o detenida",
    },
    "Stop a reply in progress, keeping its text so far": {
        pt: "Parar resposta e manter o texto recebido",
        es: "Detener la respuesta y conservar el texto recibido",
    },
    "Rate a finished reply as helpful (1) or not (-1); null clears it": {
        pt: "Avaliar resposta concluída como útil (1) ou não (-1), ou limpar com null",
        es: "Calificar una respuesta terminada como útil (1) o no (-1), o borrar con null",
    },
    "List your confirmations on this Link: pending and invalidated ones (`open`, each checked again first) or all": {
        pt: "Listar confirmações do vínculo pendentes e invalidadas após nova verificação (`open`) ou todas",
        es: "Listar confirmaciones del vínculo pendientes e invalidadas tras verificarlas (`open`) o todas",
    },
    "Read a confirmation, checked again: a changed target or stricter policy shows it invalidated and its refreshed replacement": {
        pt: "Rever confirmação e sua substituta se o alvo mudou ou a política ficou mais rígida",
        es: "Revisar la confirmación y su reemplazo si cambió el destino o se endureció la política",
    },
    "Approve a `conversation` confirmation. Checked again first (deadline under the Church's current expiry, policy, your permissions, its target); approving twice or from two channels at once runs it once and answers the same outcome":
        {
            pt: "Aprovar no modo `conversation` após revalidar prazo, política, permissões e alvo. Aprovações simultâneas executam uma só vez",
            es: "Aprobar en modo `conversation` tras validar plazo, política, permisos y destino. Las aprobaciones simultáneas ejecutan una sola vez",
        },
    "Approve in Advenia's secure form, with a signed-in session: any confirmation, an `authenticated` one only here, with the secrets it asks for (`secrets`: an export's password, a typed name). Church export also requires acknowledged: true after reading the disclosure. Never asked in the conversation":
        {
            pt: "Aprovar com sessão no formulário seguro, obrigatório para `authenticated`. Informe senha ou nome em `secrets` apenas ali. Para exportar, leia o aviso e envie acknowledged igual a true",
            es: "Aprobar con sesión en el formulario seguro, obligatorio para `authenticated`. Ingresa contraseña o nombre en `secrets` solo allí. Para exportar, lee el aviso y envía acknowledged igual a true",
        },
    "Reject a pending or invalidated confirmation: it never runs": {
        pt: "Rejeitar confirmação pendente ou invalidada sem executar",
        es: "Rechazar una confirmación pendiente o invalidada sin ejecutar",
    },
    "List your background tasks, including tasks kept after deleting a conversation": {
        pt: "Listar tarefas em segundo plano, inclusive as mantidas após excluir conversas",
        es: "Listar tareas en segundo plano, incluidas las conservadas al eliminar conversaciones",
    },
    "Inspect your task, its completed steps and conflicts": {
        pt: "Consultar tarefa, etapas concluídas e conflitos",
        es: "Consultar tarea, pasos completados y conflictos",
    },
    "Pause, resume (including another bounded batch), correct for review, cancel or separately undo untouched Drafts": {
        pt: "Pausar, retomar outro lote limitado, corrigir, cancelar ou desfazer rascunhos intactos separadamente",
        es: "Pausar, reanudar otro lote limitado, corregir, cancelar o deshacer borradores intactos por separado",
    },
    "Transcribe a voice note for you to review and edit before sending it": {
        pt: "Transcrever áudio para revisão antes do envio",
        es: "Transcribir audio para revisarlo antes de enviarlo",
    },
    "List knowledge sources": { pt: "Listar fontes de conhecimento", es: "Listar fuentes de conocimiento" },
    "Create an entry in knowledge sources": { pt: "Criar fonte de conhecimento", es: "Crear una fuente de conocimiento" },
    "Read an entry in knowledge sources": { pt: "Consultar fonte de conhecimento", es: "Consultar una fuente de conocimiento" },
    "Edit an entry in knowledge sources": { pt: "Editar fonte de conhecimento", es: "Editar una fuente de conocimiento" },
    "Remove an entry from knowledge sources": { pt: "Remover fonte de conhecimento", es: "Eliminar una fuente de conocimiento" },
    "List knowledge categories": { pt: "Listar categorias de conhecimento", es: "Listar categorías de conocimiento" },
    "Create an entry in knowledge categories": { pt: "Criar categoria de conhecimento", es: "Crear una categoría de conocimiento" },
    "Read an entry in knowledge categories": { pt: "Consultar categoria de conhecimento", es: "Consultar una categoría de conocimiento" },
    "Edit an entry in knowledge categories": { pt: "Editar categoria de conhecimento", es: "Editar una categoría de conocimiento" },
    "Remove an entry from knowledge categories": { pt: "Remover categoria de conhecimento", es: "Eliminar una categoría de conocimiento" },
    "Test a question with live sources or include drafts": {
        pt: "Testar pergunta com fontes publicadas ou incluir rascunhos",
        es: "Probar una pregunta con fuentes publicadas o incluir borradores",
    },
    "Approve a delegated editor's change to a knowledge source": {
        pt: "Aprovar alteração de um editor delegado",
        es: "Aprobar el cambio de un editor delegado",
    },
    "Read a web page source again now": { pt: "Reler página da web agora", es: "Volver a leer una página web ahora" },
    "List the Persons knowledge categories are delegated to": {
        pt: "Listar pessoas com categorias delegadas",
        es: "Listar personas con categorías delegadas",
    },
    "Delegate a knowledge category to a Person": { pt: "Delegar categoria a uma pessoa", es: "Delegar una categoría a una persona" },
    "Change how a delegate publishes": { pt: "Alterar modo de publicação do editor", es: "Cambiar el modo de publicación del editor" },
    "Withdraw a delegation": { pt: "Revogar delegação", es: "Revocar una delegación" },
    "Read the change history of the Church's knowledge": {
        pt: "Consultar histórico da base da igreja",
        es: "Consultar historial de la base de la iglesia",
    },
    "Read how you may edit the Church's knowledge": {
        pt: "Consultar suas permissões de edição da base",
        es: "Consultar tus permisos de edición de la base",
    },
    "Read the Church's knowledge against its quotas": {
        pt: "Comparar uso da base com as cotas",
        es: "Comparar el uso de la base con las cuotas",
    },
    "A Church's Delivery log (newest first)": {
        pt: "Histórico de envios da igreja (mais recentes primeiro)",
        es: "Registro de envíos de la iglesia (más recientes primero)",
    },
    "A Church's audit log (newest first)": {
        pt: "Log de auditoria da igreja (mais recentes primeiro)",
        es: "Registro de auditoría de la iglesia (más recientes primero)",
    },
    "A Church's current Privacy notice": {
        pt: "Aviso de privacidade atual da igreja",
        es: "Aviso de privacidad actual de la iglesia",
    },
    "A Person's photo": { pt: "Foto de uma pessoa", es: "Foto de una persona" },
    "Accept a Pending Swap or Handover": {
        pt: "Aceitar uma troca ou repasse pendente",
        es: "Aceptar un intercambio o relevo pendiente",
    },
    "Accept an Invitation, creating the login or merging into an existing one": {
        pt: "Aceitar um convite, criando o login ou mesclando a um existente",
        es: "Aceptar una invitación, creando la cuenta o fusionándola con una existente",
    },
    "Add a Person to a Schedule Position": {
        pt: "Adicionar uma pessoa a uma função da escala",
        es: "Agregar una persona a una posición del turno",
    },
    "Add a Person to who serves in a Ministry": {
        pt: "Adicionar uma pessoa à equipe de um ministério",
        es: "Agregar una persona al equipo que sirve en un ministerio",
    },
    "Add default Ministries to the Church": {
        pt: "Adicionar ministérios padrão à igreja",
        es: "Agregar ministerios predeterminados a la iglesia",
    },
    "Answer Meta's webhook subscription handshake": {
        pt: "Responder à verificação inicial de assinatura de webhook da Meta",
        es: "Responder a la verificación inicial de suscripción webhook de Meta",
    },
    "Apply a previewed automatic Draft staffing proposal for a month": {
        pt: "Aplicar uma proposta prévia de preenchimento automático de rascunhos do mês",
        es: "Aplicar una propuesta previa de asignación automática de borradores del mes",
    },
    "Apply a previewed automatic Draft staffing proposal to a single Schedule": {
        pt: "Aplicar uma proposta prévia de preenchimento automático a uma única escala",
        es: "Aplicar una propuesta previa de asignación automática a un solo turno",
    },
    "Archive an explicit Position": { pt: "Arquivar uma função explícita", es: "Archivar una posición explícita" },
    "Authorize or withdraw Meta WhatsApp for the Link and number": {
        pt: "Autorizar ou retirar o WhatsApp da Meta para o vínculo e número",
        es: "Autorizar o retirar WhatsApp de Meta para el vínculo y número",
    },
    "Authorize or withdraw Meta WhatsApp for your Link and number": {
        pt: "Autorizar ou retirar o WhatsApp da Meta para seu vínculo e número",
        es: "Autorizar o retirar WhatsApp de Meta para tu vínculo y número",
    },
    "Authorize or withdraw Meta WhatsApp from a Consent request": {
        pt: "Autorizar ou retirar o WhatsApp da Meta a partir de um pedido de consentimento",
        es: "Autorizar o retirar WhatsApp de Meta desde una solicitud de consentimiento",
    },
    "Cancel a Person's Invitation": { pt: "Cancelar o convite de uma pessoa", es: "Cancelar la invitación de una persona" },
    "Cancel a future Service": { pt: "Cancelar um culto futuro", es: "Cancelar un servicio futuro" },
    "Change a time the Church recorded": {
        pt: "Alterar um período de indisponibilidade registrado pela igreja",
        es: "Modificar un período de indisponibilidad registrado por la iglesia",
    },
    "Change a webhook endpoint (URL, events, pause/resume)": {
        pt: "Alterar um endpoint de webhook (URL, eventos, pausar/retomar)",
        es: "Modificar un endpoint webhook (URL, eventos, pausar/reanudar)",
    },
    "Change one of the times you can't serve": {
        pt: "Alterar um dos seus períodos de indisponibilidade",
        es: "Modificar uno de tus períodos de indisponibilidad",
    },
    "Change preferences": { pt: "Alterar preferências", es: "Cambiar preferencias" },
    "Change your own e-mail": { pt: "Alterar seu próprio e-mail", es: "Cambiar tu propio correo electrónico" },
    "Change your own name, phone and birth date": {
        pt: "Alterar seu próprio nome, telefone e data de nascimento",
        es: "Cambiar tu propio nombre, teléfono y fecha de nacimiento",
    },
    "Choose where a minor's WhatsApp Notifications go": {
        pt: "Escolher para onde vão as notificações de WhatsApp de um menor",
        es: "Elegir adónde van las notificaciones de WhatsApp de un menor",
    },
    "Confirm an Assignment with its Response link": {
        pt: "Confirmar uma designação pelo link de resposta",
        es: "Confirmar una asignación mediante su enlace de respuesta",
    },
    "Confirm or decline the caller's own published Assignment": {
        pt: "Confirmar ou recusar a própria designação publicada",
        es: "Confirmar o rechazar la propia asignación publicada",
    },
    "Copy a Consent link": { pt: "Copiar um link de consentimento", es: "Copiar un enlace de consentimiento" },
    "Count your unread Notifications": {
        pt: "Contar suas notificações não lidas",
        es: "Contar tus notificaciones sin leer",
    },
    "Create a Church": { pt: "Criar uma igreja", es: "Crear una iglesia" },
    "Create a Ministry in the Church": { pt: "Criar um ministério na igreja", es: "Crear un ministerio en la iglesia" },
    "Create a one-off Service": { pt: "Criar um culto avulso", es: "Crear un servicio puntual" },
    "Create a weekly Service series": { pt: "Criar uma série semanal de cultos", es: "Crear una serie semanal de servicios" },
    "Create an explicit Position": { pt: "Criar uma função explícita", es: "Crear una posición explícita" },
    "Current user (owner of the session or API key)": {
        pt: "Usuário atual (titular da sessão ou chave de API)",
        es: "Usuario actual (titular de la sesión o clave de API)",
    },
    "Declare a time you can't serve": {
        pt: "Declarar um período em que não pode servir",
        es: "Declarar un período en el que no puedes servir",
    },
    "Decline an Assignment with its Response link": {
        pt: "Recusar uma designação pelo link de resposta",
        es: "Rechazar una asignación mediante su enlace de respuesta",
    },
    "Decline an Invitation": { pt: "Recusar um convite", es: "Rechazar una invitación" },
    "Delete a Church for good": { pt: "Excluir uma igreja permanentemente", es: "Eliminar una iglesia definitivamente" },
    "Delete a Ministry of the Church": { pt: "Excluir um ministério da igreja", es: "Eliminar un ministerio de la iglesia" },
    "Delete a future Service": { pt: "Excluir um culto futuro", es: "Eliminar un servicio futuro" },
    "Delete a time the Church recorded": {
        pt: "Excluir um período de indisponibilidade registrado pela igreja",
        es: "Eliminar un período de indisponibilidad registrado por la iglesia",
    },
    "Delete a webhook endpoint (it receives nothing more; its deliveries are kept)": {
        pt: "Excluir um endpoint de webhook (ele deixa de receber eventos; o histórico é mantido)",
        es: "Eliminar un endpoint webhook (no recibe más eventos; su historial se conserva)",
    },
    "Delete an upload and its file": { pt: "Excluir um upload e seu arquivo", es: "Eliminar una carga y su archivo" },
    "Delete one of the times you can't serve": {
        pt: "Excluir um dos seus períodos de indisponibilidade",
        es: "Eliminar uno de tus períodos de indisponibilidad",
    },
    "Delete the current user's account (right to erasure)": {
        pt: "Excluir a conta do usuário atual (direito de eliminação)",
        es: "Eliminar la cuenta del usuario actual (derecho de supresión)",
    },
    "Delivery history of an endpoint (newest first)": {
        pt: "Histórico de entregas de um endpoint (mais recentes primeiro)",
        es: "Historial de entregas de un endpoint (más recientes primero)",
    },
    "Discard a Draft or remove a published Schedule": {
        pt: "Descartar um rascunho ou remover uma escala publicada",
        es: "Descartar un borrador o quitar un turno publicado",
    },
    "Download a Church export": { pt: "Baixar uma exportação de igreja", es: "Descargar una exportación de iglesia" },
    "Download the Church's data about the Person": {
        pt: "Baixar os dados que a igreja mantém sobre a pessoa",
        es: "Descargar los datos que la iglesia guarda sobre la persona",
    },
    "Download the file": { pt: "Baixar o arquivo", es: "Descargar el archivo" },
    "Edit a Person of the Church": { pt: "Editar uma pessoa da igreja", es: "Editar una persona de la iglesia" },
    "Edit a future Service": { pt: "Editar um culto futuro", es: "Editar un servicio futuro" },
    "Edit a weekly Service series from an effective date": {
        pt: "Editar uma série semanal de cultos a partir de uma data de vigência",
        es: "Editar una serie semanal de servicios a partir de una fecha de vigencia",
    },
    "Export all data about the current user (data portability)": {
        pt: "Exportar todos os dados do usuário atual (portabilidade de dados)",
        es: "Exportar todos los datos del usuario actual (portabilidad de datos)",
    },
    "Export everything the Church holds about a Person": {
        pt: "Exportar tudo o que a igreja mantém sobre uma pessoa",
        es: "Exportar todo lo que la iglesia guarda sobre una persona",
    },
    "Frequency per Ministry": { pt: "Frequência por ministério", es: "Frecuencia por ministerio" },
    "Get a Church": { pt: "Consultar uma igreja", es: "Obtener una iglesia" },
    "Get a Ministry of the Church": { pt: "Consultar um ministério da igreja", es: "Obtener un ministerio de la iglesia" },
    "Get a Person of the Church": { pt: "Consultar uma pessoa da igreja", es: "Obtener una persona de la iglesia" },
    "Get a user": { pt: "Consultar um usuário", es: "Obtener un usuario" },
    "Get a webhook endpoint of the Church": {
        pt: "Consultar um endpoint de webhook da igreja",
        es: "Obtener un endpoint webhook de la iglesia",
    },
    "Get an upload": { pt: "Consultar um upload", es: "Obtener una carga" },
    "Get the unified Church Home": { pt: "Consultar a tela inicial unificada da igreja", es: "Obtener el inicio unificado de la iglesia" },
    "Give consent in your Church": { pt: "Conceder consentimento na sua igreja", es: "Otorgar consentimiento en tu iglesia" },
    "Give consent with the link's token": {
        pt: "Conceder consentimento com o token do link",
        es: "Otorgar consentimiento con el token del enlace",
    },
    "How many people each filter shows": {
        pt: "Quantas pessoas cada filtro exibe",
        es: "Cuántas personas muestra cada filtro",
    },
    "How many people who had a login before the import are still to be invited": {
        pt: "Quantas pessoas que tinham login antes da importação ainda precisam de convite",
        es: "Cuántas personas que tenían cuenta antes de la importación siguen pendientes de invitación",
    },
    "Import a Church": { pt: "Importar uma igreja", es: "Importar una iglesia" },
    "Instance-level audit log (newest first)": {
        pt: "Log de auditoria da instalação (mais recentes primeiro)",
        es: "Registro de auditoría de la instalación (más recientes primero)",
    },
    "Invite a Person to a login, or invite them again": {
        pt: "Convidar uma pessoa para criar conta, ou reenviar o convite",
        es: "Invitar a una persona a crear cuenta, o reenviar la invitación",
    },
    "Invite a login to the Instance": { pt: "Convidar um login para a instalação", es: "Invitar una cuenta a la instalación" },
    "Invite everyone who had a login before the import": {
        pt: "Convidar todas as pessoas que tinham login antes da importação",
        es: "Invitar a todas las personas que tenían cuenta antes de la importación",
    },
    "Leave your Church and remove its data about you": {
        pt: "Sair da sua igreja e remover os dados que ela mantém sobre você",
        es: "Salir de tu iglesia y eliminar los datos que guarda sobre ti",
    },
    "List Churches": { pt: "Listar igrejas", es: "Listar iglesias" },
    "List Swap and Handover requests": {
        pt: "Listar solicitações de troca e repasse",
        es: "Listar solicitudes de intercambio y relevo",
    },
    "List a Church's exports": { pt: "Listar exportações da igreja", es: "Listar exportaciones de la iglesia" },
    "List a Ministry's leaders (by name)": {
        pt: "Listar líderes de um ministério (por nome)",
        es: "Listar líderes de un ministerio (por nombre)",
    },
    "List all your Churches, active or inactive": {
        pt: "Listar todas as suas igrejas, ativas ou inativas",
        es: "Listar todas tus iglesias, activas o inactivas",
    },
    "List available Positions for a Ministry": {
        pt: "Listar funções disponíveis de um ministério",
        es: "Listar posiciones disponibles de un ministerio",
    },
    "List eligible Swap targets and Handover recipients for an Assignment": {
        pt: "Listar pessoas elegíveis para troca ou repasse de uma designação",
        es: "Listar personas elegibles para intercambio o relevo de una asignación",
    },
    "List the Church imports": { pt: "Listar importações de igreja", es: "Listar importaciones de iglesia" },
    "List the Church's Ministries (alphabetical)": {
        pt: "Listar os ministérios da igreja (ordem alfabética)",
        es: "Listar los ministerios de la iglesia (orden alfabético)",
    },
    "List the Church's monthly Schedules": {
        pt: "Listar as escalas mensais da igreja",
        es: "Listar los turnos mensuales de la iglesia",
    },
    "List the Church's people": { pt: "Listar as pessoas da igreja", es: "Listar las personas de la iglesia" },
    "List the Church's webhook endpoints": {
        pt: "Listar endpoints de webhook da igreja",
        es: "Listar los endpoints webhook de la iglesia",
    },
    "List the Instance's logins": { pt: "Listar os logins da instalação", es: "Listar las cuentas de la instalación" },
    "List the shipped Meta template variants with their approval state": {
        pt: "Listar variantes de templates Meta incluídas e seu status de aprovação",
        es: "Listar variantes de plantillas Meta incluidas y su estado de aprobación",
    },
    "List the signed-in Person's upcoming published Assignments in this Church": {
        pt: "Listar próximas designações publicadas da pessoa autenticada nesta igreja",
        es: "Listar próximas asignaciones publicadas de la persona autenticada en esta iglesia",
    },
    "List the times a person can't serve in the Church": {
        pt: "Listar períodos em que uma pessoa não pode servir na igreja",
        es: "Listar períodos en los que una persona no puede servir en la iglesia",
    },
    "List the times you can't serve": {
        pt: "Listar períodos em que você não pode servir",
        es: "Listar períodos en los que no puedes servir",
    },
    "List weekly Service series": { pt: "Listar séries semanais de cultos", es: "Listar series semanales de servicios" },
    "List who serves in a Ministry": { pt: "Listar quem serve em um ministério", es: "Listar quiénes sirven en un ministerio" },
    "List your Notifications": { pt: "Listar suas notificações", es: "Listar tus notificaciones" },
    "Liveness — the process is responding": {
        pt: "Liveness — o processo está respondendo",
        es: "Liveness — el proceso está respondiendo",
    },
    "Mark all your Notifications as read": {
        pt: "Marcar todas as suas notificações como lidas",
        es: "Marcar todas tus notificaciones como leídas",
    },
    "Mark one of your Notifications as read": {
        pt: "Marcar uma notificação como lida",
        es: "Marcar una notificación como leída",
    },
    "Move an Assignment to a different Position": {
        pt: "Mover uma designação para outra função",
        es: "Mover una asignación a otra posición",
    },
    "My Assignment history": { pt: "Meu histórico de designações", es: "Mi historial de asignaciones" },
    "Name a leader of a Ministry": { pt: "Nomear um líder de ministério", es: "Nombrar un líder de ministerio" },
    "Name or remove an Instance administrator, or deactivate/reactivate an account": {
        pt: "Nomear ou remover administrador da instalação, ou desativar/reativar conta",
        es: "Nombrar o quitar administrador de la instalación, o desactivar/reactivar cuenta",
    },
    "One published version of the Privacy notice": {
        pt: "Uma versão publicada do aviso de privacidade",
        es: "Una versión publicada del aviso de privacidad",
    },
    "Open the stop reminders page from a reminder's `List-Unsubscribe` address": {
        pt: "Abrir a página de interromper lembretes pelo endereço `List-Unsubscribe`",
        es: "Abrir la página para detener recordatorios desde la dirección `List-Unsubscribe`",
    },
    "Participation per Person": { pt: "Participação por pessoa", es: "Participación por persona" },
    "Pause a weekly Service series from a chosen date": {
        pt: "Pausar uma série semanal de cultos a partir de uma data",
        es: "Pausar una serie semanal de servicios desde una fecha elegida",
    },
    "Preferences of the current user (display, reminders and notification channels)": {
        pt: "Preferências do usuário atual (exibição, lembretes e canais de notificação)",
        es: "Preferencias del usuario actual (pantalla, recordatorios y canales de notificación)",
    },
    "Preview an automatic Draft staffing proposal for a month": {
        pt: "Pré-visualizar preenchimento automático de rascunhos de um mês",
        es: "Previsualizar una propuesta de asignación automática de borradores del mes",
    },
    "Preview an automatic Draft staffing proposal for a single Schedule": {
        pt: "Pré-visualizar preenchimento automático para uma única escala",
        es: "Previsualizar una propuesta de asignación automática para un solo turno",
    },
    "Preview ready and blocked Drafts for one Ministry's month": {
        pt: "Pré-visualizar rascunhos prontos e bloqueados do mês de um ministério",
        es: "Previsualizar borradores listos y bloqueados del mes de un ministerio",
    },
    "Preview removal before shortening inactive Link retention": {
        pt: "Pré-visualizar remoções antes de reduzir a retenção de vínculos inativos",
        es: "Previsualizar eliminaciones antes de acortar la retención de vínculos inactivos",
    },
    "Print the Unified Schedules of a month": {
        pt: "Imprimir as escalas gerais de um mês",
        es: "Imprimir los turnos unificados de un mes",
    },
    "Profile picture of a user": { pt: "Foto de perfil de um usuário", es: "Foto de perfil de un usuario" },
    "Prometheus metrics scrape endpoint": {
        pt: "Endpoint de coleta de métricas Prometheus",
        es: "Endpoint de recolección de métricas Prometheus",
    },
    "Propose a Swap or Handover": { pt: "Propor uma troca ou repasse", es: "Proponer un intercambio o relevo" },
    "Publish an eligible Draft Schedule": {
        pt: "Publicar um rascunho de escala elegível",
        es: "Publicar un borrador de turno elegible",
    },
    "Publish the Privacy notice": { pt: "Publicar o aviso de privacidade", es: "Publicar el aviso de privacidad" },
    "Publish the accepted ready Drafts for a Ministry's month": {
        pt: "Publicar os rascunhos prontos do mês de um ministério",
        es: "Publicar los borradores listos del mes de un ministerio",
    },
    "Pull the latest ready text into the notice draft": {
        pt: "Importar o texto padrão mais recente para o rascunho do aviso",
        es: "Traer el texto estándar más reciente al borrador del aviso",
    },
    "Read Church WhatsApp settings and the current EvolutionAPI pairing QR": {
        pt: "Ler configurações de WhatsApp da igreja e o QR atual do EvolutionAPI",
        es: "Leer ajustes de WhatsApp de la iglesia y el QR actual de EvolutionAPI",
    },
    "Read EvolutionAPI settings as an Instance administrator": {
        pt: "Ler configurações do EvolutionAPI como administrador da instalação",
        es: "Leer ajustes de EvolutionAPI como administrador de la instalación",
    },
    "Read a Church export": { pt: "Consultar uma exportação de igreja", es: "Consultar una exportación de iglesia" },
    "Read a Church import": { pt: "Consultar uma importação de igreja", es: "Consultar una importación de iglesia" },
    "Read a Consent request by its signed token": {
        pt: "Ler um pedido de consentimento pelo token assinado",
        es: "Leer una solicitud de consentimiento mediante su token firmado",
    },
    "Read a Ministry's Monthly Schedule": {
        pt: "Ler a escala mensal de um ministério",
        es: "Leer la programación mensual de un ministerio",
    },
    "Read a Ministry's Schedule for a dated Service": {
        pt: "Ler a escala de um ministério para um culto específico",
        es: "Leer el turno de un ministerio para un servicio fechado",
    },
    "Read a Person's Meta WhatsApp authorization": {
        pt: "Ler a autorização de WhatsApp da Meta de uma pessoa",
        es: "Leer la autorización de WhatsApp de Meta de una persona",
    },
    "Read a Position by its identity": { pt: "Ler uma função pelo identificador", es: "Leer una posición por su identificador" },
    "Read a Service's Unified Schedule": {
        pt: "Ler a escala geral de um culto",
        es: "Leer la programación unificada de un servicio",
    },
    "Read a Swap or Handover request": {
        pt: "Ler uma solicitação de troca ou repasse",
        es: "Leer una solicitud de intercambio o relevo",
    },
    "Read a dated Service": { pt: "Consultar um culto datado", es: "Leer un servicio fechado" },
    "Read a month of the Church's Services": {
        pt: "Ler um mês de cultos da igreja",
        es: "Leer un mes de servicios de la iglesia",
    },
    "Read a time a person can't serve": {
        pt: "Ler um período de indisponibilidade de uma pessoa",
        es: "Leer un período de indisponibilidad de una persona",
    },
    "Read a weekly Service series": { pt: "Ler uma série semanal de cultos", es: "Leer una serie semanal de servicios" },
    "Read an Assignment by its Response link": {
        pt: "Ler uma designação pelo link de resposta",
        es: "Leer una asignación mediante su enlace de respuesta",
    },
    "Read an Invitation by its link's token": {
        pt: "Ler um convite pelo token do link",
        es: "Leer una invitación por el token de su enlace",
    },
    "Read consent proof and both Privacy notices": {
        pt: "Ler comprovante de consentimento e ambos os avisos de privacidade",
        es: "Leer comprobante de consentimiento y ambos avisos de privacidad",
    },
    "Read one of the times you can't serve": {
        pt: "Ler um dos seus períodos de indisponibilidade",
        es: "Leer uno de tus períodos de indisponibilidad",
    },
    "Read the Link's Meta WhatsApp authorization": {
        pt: "Ler a autorização de WhatsApp da Meta do vínculo",
        es: "Leer la autorización de WhatsApp de Meta del vínculo",
    },
    "Read the Meta Cloud API sender settings as an Instance administrator": {
        pt: "Ler configurações de envio da Meta Cloud API como administrador da instalação",
        es: "Leer ajustes de envío de Meta Cloud API como administrador de la instalación",
    },
    "Read the Meta WhatsApp authorization from a Consent request": {
        pt: "Ler a autorização de WhatsApp da Meta a partir de um pedido de consentimento",
        es: "Leer la autorización de WhatsApp de Meta desde una solicitud de consentimiento",
    },
    "Read the catalogue of default Ministries": {
        pt: "Ler o catálogo de ministérios padrão",
        es: "Leer el catálogo de ministerios predeterminados",
    },
    "Read what a WhatsApp opt-out link applies to": {
        pt: "Ler a quem se aplica um link de desativação do WhatsApp",
        es: "Leer a qué aplica un enlace de baja de WhatsApp",
    },
    "Read what a WhatsApp template button opens": {
        pt: "Ler qual ação um botão de template do WhatsApp abre",
        es: "Leer qué abre un botón de plantilla de WhatsApp",
    },
    "Read what your Church holds about you": {
        pt: "Ler os dados que sua igreja mantém sobre você",
        es: "Leer los datos que tu iglesia guarda sobre ti",
    },
    'Read whose reminders a "stop reminders" link turns off': {
        pt: 'Ler de quem os lembretes serão desativados por um link "parar lembretes"',
        es: 'Leer de quién se desactivan los recordatorios con un enlace "detener recordatorios"',
    },
    "Read your Meta WhatsApp authorization in a Church": {
        pt: "Ler sua autorização de WhatsApp da Meta em uma igreja",
        es: "Leer tu autorización de WhatsApp de Meta en una iglesia",
    },
    "Readiness — database and storage responding": {
        pt: "Readiness — banco de dados e armazenamento respondendo",
        es: "Readiness — base de datos y almacenamiento respondiendo",
    },
    "Reconcile a Resend e-mail delivery": {
        pt: "Reconciliar um evento de entrega de e-mail do Resend",
        es: "Conciliar una entrega de correo electrónico de Resend",
    },
    "Record a WhatsApp authorization obtained earlier": {
        pt: "Registrar uma autorização de WhatsApp obtida anteriormente",
        es: "Registrar una autorización de WhatsApp obtenida previamente",
    },
    "Record a time a person can't serve, for the Church": {
        pt: "Registrar um período de indisponibilidade para uma pessoa na igreja",
        es: "Registrar un período de indisponibilidad de una persona para la iglesia",
    },
    "Refuse a Pending Swap or Handover": {
        pt: "Recusar uma troca ou repasse pendente",
        es: "Rechazar un intercambio o relevo pendiente",
    },
    "Refuse consent and deactivate the Link": {
        pt: "Recusar consentimento e desativar o vínculo",
        es: "Rechazar el consentimiento y desactivar el vínculo",
    },
    "Refuse consent and deactivate your Link": {
        pt: "Recusar consentimento e desativar seu vínculo",
        es: "Rechazar el consentimiento y desactivar tu vínculo",
    },
    "Register a Person in the Church": { pt: "Cadastrar uma pessoa na igreja", es: "Registrar una persona en la iglesia" },
    "Register a webhook endpoint for the Church": {
        pt: "Registrar um endpoint de webhook para a igreja",
        es: "Registrar un endpoint webhook para la iglesia",
    },
    "Remove a Person from who serves in a Ministry, or leave it": {
        pt: "Remover uma pessoa da equipe de um ministério, ou sair dele",
        es: "Quitar una persona del equipo de un ministerio, o salir de él",
    },
    "Remove a Person's data from the Church": {
        pt: "Remover os dados de uma pessoa da igreja",
        es: "Eliminar los datos de una persona de la iglesia",
    },
    "Remove a leader of a Ministry": { pt: "Remover um líder de ministério", es: "Quitar un líder de ministerio" },
    "Remove an Assignment": { pt: "Remover uma designação", es: "Quitar una asignación" },
    "Remove the Person's data from this Church": {
        pt: "Remover os dados da pessoa desta igreja",
        es: "Eliminar los datos de la persona de esta iglesia",
    },
    "Remove the profile picture of the current user": {
        pt: "Remover a foto de perfil do usuário atual",
        es: "Quitar la foto de perfil del usuario actual",
    },
    "Reopen a cancelled future Service": {
        pt: "Reabrir um culto futuro cancelado",
        es: "Reabrir un servicio futuro cancelado",
    },
    "Request a Church export": { pt: "Solicitar uma exportação da igreja", es: "Solicitar una exportación de la iglesia" },
    "Resend a Delivery log entry": {
        pt: "Reenviar uma entrada do histórico de envios",
        es: "Reenviar una entrada del registro de envíos",
    },
    "Resend an Assignment's Notification to its Person": {
        pt: "Reenviar a notificação de uma designação para a pessoa",
        es: "Reenviar la notificación de una asignación a la persona",
    },
    "Resend the pending Consent requests whose link no longer works": {
        pt: "Reenviar pedidos de consentimento pendentes cujo link expirou",
        es: "Reenviar solicitudes de consentimiento pendientes cuyo enlace ya no funciona",
    },
    "Resolve a pending Service time": {
        pt: "Resolver um horário pendente de culto",
        es: "Resolver un horario pendiente de servicio",
    },
    "Resume a paused weekly Service series from a chosen date": {
        pt: "Retomar uma série semanal pausada a partir de uma data",
        es: "Reanudar una serie semanal pausada desde una fecha elegida",
    },
    "Revoke consent and deactivate the Link": {
        pt: "Revogar consentimento e desativar o vínculo",
        es: "Revocar el consentimiento y desactivar el vínculo",
    },
    "Revoke your consent": { pt: "Revogar seu consentimento", es: "Revocar tu consentimiento" },
    "Save the Privacy notice's draft": {
        pt: "Salvar o rascunho do aviso de privacidade",
        es: "Guardar el borrador del aviso de privacidad",
    },
    "Schedules per period": { pt: "Escalas por período", es: "Turnos por período" },
    "Search who may be added to a Ministry": {
        pt: "Buscar quem pode ser adicionado a um ministério",
        es: "Buscar quién puede agregarse a un ministerio",
    },
    "Search who may be named leader of a Ministry": {
        pt: "Buscar quem pode ser nomeado líder de um ministério",
        es: "Buscar quién puede ser nombrado líder de un ministerio",
    },
    "Select a WhatsApp provider or turn WhatsApp off": {
        pt: "Selecionar um provedor de WhatsApp ou desativar o WhatsApp",
        es: "Seleccionar un proveedor de WhatsApp o desactivar WhatsApp",
    },
    "Send Consent requests to all pending people": {
        pt: "Enviar pedidos de consentimento para todas as pessoas pendentes",
        es: "Enviar solicitudes de consentimiento a todas las personas pendientes",
    },
    "Send a `webhook.test` event to the endpoint": {
        pt: "Enviar um evento `webhook.test` para o endpoint",
        es: "Enviar un evento `webhook.test` al endpoint",
    },
    "Send a delivery again": { pt: "Reenviar uma entrega", es: "Reenviar una entrega" },
    "Send or resend a Consent request": {
        pt: "Enviar ou reenviar um pedido de consentimento",
        es: "Enviar o reenviar una solicitud de consentimiento",
    },
    "Set or clear an explicit staffing target": {
        pt: "Definir ou limpar uma meta explícita de cobertura",
        es: "Definir o limpiar una meta explícita de cobertura",
    },
    "Sign out every other session": { pt: "Encerrar todas as outras sessões", es: "Cerrar todas las demás sesiones" },
    "Sign out one session": { pt: "Encerrar uma sessão", es: "Cerrar una sesión" },
    "Start or resume EvolutionAPI pairing for the Church": {
        pt: "Iniciar ou retomar o pareamento do EvolutionAPI para a igreja",
        es: "Iniciar o reanudar la vinculación de EvolutionAPI para la iglesia",
    },
    'Stop a Person\'s reminders with a "stop reminders" link': {
        pt: 'Interromper lembretes de uma pessoa com um link "parar lembretes"',
        es: 'Detener los recordatorios de una persona con un enlace "detener recordatorios"',
    },
    "Submit a Meta template variant for review": {
        pt: "Enviar uma variante de template Meta para aprovação",
        es: "Enviar una variante de plantilla Meta a revisión",
    },
    "Swap history": { pt: "Histórico de trocas", es: "Historial de intercambios" },
    "The Ministries a caller may report on": {
        pt: "Ministérios sobre os quais quem consulta pode gerar relatórios",
        es: "Ministerios sobre los que quien llama puede consultar reportes",
    },
    "The Privacy notice's draft": {
        pt: "Rascunho do aviso de privacidade",
        es: "Borrador del aviso de privacidad",
    },
    "The Privacy notice's published versions (newest first)": {
        pt: "Versões publicadas do aviso de privacidade (mais recentes primeiro)",
        es: "Versiones publicadas del aviso de privacidad (más recientes primero)",
    },
    "The Welcome phrases of the moment": {
        pt: "Frases de boas-vindas do momento",
        es: "Frases de bienvenida del momento",
    },
    "The caller's active Church contexts": {
        pt: "Contextos de igreja ativos de quem faz a chamada",
        es: "Contextos de iglesia activos de quien realiza la llamada",
    },
    "Turn off WhatsApp for the Person authorized by the token": {
        pt: "Desativar o WhatsApp da pessoa autorizada pelo token",
        es: "Desactivar WhatsApp para la persona autorizada por el token",
    },
    "Update EvolutionAPI settings as an Instance administrator": {
        pt: "Atualizar configurações do EvolutionAPI como administrador da instalação",
        es: "Actualizar ajustes de EvolutionAPI como administrador de la instalación",
    },
    "Update a Church": { pt: "Atualizar uma igreja", es: "Actualizar una iglesia" },
    "Update a Ministry of the Church": { pt: "Atualizar um ministério da igreja", es: "Actualizar un ministerio de la iglesia" },
    "Update a serving Person's Positions in a Ministry": {
        pt: "Atualizar as funções de uma pessoa em um ministério",
        es: "Actualizar las posiciones de una persona en un ministerio",
    },
    "Update an active explicit Position": {
        pt: "Atualizar uma função explícita ativa",
        es: "Actualizar una posición explícita activa",
    },
    "Update the Meta Cloud API sender settings as an Instance administrator": {
        pt: "Atualizar configurações de envio da Meta Cloud API como administrador da instalação",
        es: "Actualizar ajustes de envío de Meta Cloud API como administrador de la instalación",
    },
    "Upload a file": { pt: "Enviar um arquivo", es: "Subir un archivo" },
    "Upload the profile picture of the current user": {
        pt: "Enviar a foto de perfil do usuário atual",
        es: "Subir la foto de perfil del usuario actual",
    },
    "What a Church export holds": {
        pt: "O que uma exportação de igreja contém",
        es: "Qué contiene una exportación de iglesia",
    },
    "Where the current user is signed in": {
        pt: "Onde o usuário atual está conectado",
        es: "Dónde tiene sesión iniciada el usuario actual",
    },
    "Which Instance this is": { pt: "Qual instalação é esta", es: "Qué instalación es esta" },
    "Withdraw a Pending Swap or Handover": {
        pt: "Retirar uma solicitação pendente de troca ou repasse",
        es: "Retirar una solicitud pendiente de intercambio o relevo",
    },
};

/**
 * Complete PT-BR and ES-419 translations for all 37 outgoing webhook event descriptions,
 * keeping literal event names and payload field names untouched.
 */
export const WEBHOOK_EVENT_TRANSLATIONS: Record<string, LocalizedPair> = {
    "church.updated": {
        pt: "As configurações ou o slug da igreja mudaram (`data`: `Church`).",
        es: "Cambiaron los ajustes o el slug de la iglesia (`data`: `Church`).",
    },
    "church.deactivated": {
        pt: "A igreja foi desativada: último evento entregue até que seja reativada (`data`: `Church`).",
        es: "La iglesia fue desactivada: último evento entregado hasta que se reactive (`data`: `Church`).",
    },
    "church.reactivated": {
        pt: "A igreja foi reativada (`data`: `Church`).",
        es: "La iglesia fue reactivada (`data`: `Church`).",
    },
    "church.administrator_added": {
        pt: "Uma pessoa com login tornou-se administrador da igreja (`data`: `Person`).",
        es: "Una persona con cuenta pasó a ser administrador de la iglesia (`data`: `Person`).",
    },
    "church.administrator_removed": {
        pt: "Uma pessoa deixou de ser administrador da igreja (`data`: `Person`).",
        es: "Una persona dejó de ser administrador de la iglesia (`data`: `Person`).",
    },
    "person.created": {
        pt: "Uma pessoa foi cadastrada na igreja, um login existente aceitou um convite (`data` inclui `mergedFromPersonId`, o ID substituído) ou um administrador da instalação vinculou-se à igreja (`data`: `Person`, sem notas).",
        es: "Se registró una persona en la iglesia, una cuenta existente aceptó una invitación (`data` incluye `mergedFromPersonId`, el ID reemplazado) o un administrador de la instalación se vinculó a la iglesia (`data`: `Person`, sin notas).",
    },
    "person.updated": {
        pt: "A identidade de uma pessoa ou o que a igreja mantém sobre ela mudou, incluindo alterações próprias de nome, telefone, nascimento ou e-mail enviadas a cada uma de suas igrejas (`data`: `Person`, sem notas).",
        es: "Cambió la identidad de una persona o lo que la iglesia guarda sobre ella, incluidos cambios propios de nombre, teléfono, fecha de nacimiento o correo enviados a cada iglesia (`data`: `Person`, sin notas).",
    },
    "person.deactivated": {
        pt: "Uma pessoa foi desativada na igreja, perdendo o papel de administrador da igreja e todas as lideranças de ministério (`data`: `Person`).",
        es: "Una persona fue desactivada en la iglesia, perdiendo el rol de administrador de la iglesia y todos los liderazgos de ministerio (`data`: `Person`).",
    },
    "person.reactivated": {
        pt: "Uma pessoa foi reativada na igreja, sem papel administrativo nem liderança (`data`: `Person`).",
        es: "Una persona fue reactivada en la iglesia, sin rol administrativo ni liderazgo (`data`: `Person`).",
    },
    "person.removed": {
        pt: "A pessoa foi removida da igreja junto com tudo o que a igreja mantinha sobre ela: apague o que você guarda sobre ela (`data`: `{ personId, churchId }`).",
        es: "La persona fue eliminada de la iglesia junto con todo lo que la iglesia guardaba sobre ella: borra lo que conserves sobre ella (`data`: `{ personId, churchId }`).",
    },
    "position.created": {
        pt: "Uma função explícita foi criada em um ministério (`data`: `Position`).",
        es: "Se creó una posición explícita en un ministerio (`data`: `Position`).",
    },
    "position.updated": {
        pt: "O nome ou a cobertura padrão de uma função mudou (`data`: `Position`).",
        es: "Cambió el nombre o la cobertura predeterminada de una posición (`data`: `Position`).",
    },
    "position.archived": {
        pt: "Uma função foi arquivada em um ministério (`data`: `Position`).",
        es: "Se archivó una posición en un ministerio (`data`: `Position`).",
    },
    "service-series.created": {
        pt: "Uma série semanal de cultos foi criada na igreja (`data`: `ServiceSeries`).",
        es: "Se creó una serie semanal de servicios en la iglesia (`data`: `ServiceSeries`).",
    },
    "service-series.updated": {
        pt: "O padrão com data de vigência de uma série semanal de cultos mudou (`data`: `ServiceSeries`).",
        es: "Cambió el patrón con fecha de vigencia de una serie semanal de servicios (`data`: `ServiceSeries`).",
    },
    "service-series.paused": {
        pt: "Uma série semanal de cultos foi pausada a partir de uma data escolhida (`data`: `ServiceSeries`).",
        es: "Se pausó una serie semanal de servicios a partir de una fecha elegida (`data`: `ServiceSeries`).",
    },
    "service-series.resumed": {
        pt: "Uma série semanal pausada foi programada para retomar em uma data escolhida (`data`: `ServiceSeries`).",
        es: "Se programó la reanudación de una serie semanal pausada a partir de una fecha elegida (`data`: `ServiceSeries`).",
    },
    "service.created": {
        pt: "Um culto datado foi criado na igreja (`data`: `Service`).",
        es: "Se creó un servicio fechado en la iglesia (`data`: `Service`).",
    },
    "service.updated": {
        pt: "O nome, a data ou os horários de um culto datado mudaram (`data`: `Service`).",
        es: "Cambió el nombre, la fecha o los horarios de un servicio fechado (`data`: `Service`).",
    },
    "service.cancelled": {
        pt: "Um culto datado foi cancelado (`data`: `Service`).",
        es: "Se canceló un servicio fechado (`data`: `Service`).",
    },
    "service.reopened": {
        pt: "Um culto cancelado foi reaberto (`data`: `Service`).",
        es: "Se reabrió un servicio cancelado (`data`: `Service`).",
    },
    "service.deleted": {
        pt: "Um culto datado foi excluído (`data`: `Service`, como estava).",
        es: "Se eliminó un servicio fechado (`data`: `Service`, tal como estaba).",
    },
    "service.time_resolved": {
        pt: "Um horário pendente de culto foi resolvido (`data`: `Service`).",
        es: "Se resolvió un horario pendiente de servicio (`data`: `Service`).",
    },
    "schedule.published": {
        pt: "Uma escala foi publicada ou republicada (`data`: `{ scheduleId, serviceId, ministryId, publishedAt, confirmationDeadline, republished }`).",
        es: "Se publicó o republicó un turno (`data`: `{ scheduleId, serviceId, ministryId, publishedAt, confirmationDeadline, republished }`).",
    },
    "schedule.rescheduled": {
        pt: "Uma escala publicada exige novas respostas após mudança nos horários anunciados do culto (`data`: `{ scheduleId, serviceId, ministryId, from, to, publishedAt, confirmationDeadline }`).",
        es: "Un turno publicado requiere nuevas respuestas tras cambiar los horarios anunciados del servicio (`data`: `{ scheduleId, serviceId, ministryId, from, to, publishedAt, confirmationDeadline }`).",
    },
    "schedule.removed": {
        pt: "Uma escala publicada foi removida (`data`: `{ scheduleId, serviceId, ministryId }`).",
        es: "Se quitó un turno publicado (`data`: `{ scheduleId, serviceId, ministryId }`).",
    },
    "assignment.added": {
        pt: "Uma designação foi adicionada a uma escala publicada (`data`: `{ scheduleId, serviceId, ministryId, assignmentId, positionId }`).",
        es: "Se agregó una asignación a un turno publicado (`data`: `{ scheduleId, serviceId, ministryId, assignmentId, positionId }`).",
    },
    "assignment.moved": {
        pt: "Uma designação foi movida para outra função em uma escala publicada (`data`: `{ scheduleId, serviceId, ministryId, assignmentId, fromPositionId, positionId }`).",
        es: "Se movió una asignación a otra posición en un turno publicado (`data`: `{ scheduleId, serviceId, ministryId, assignmentId, fromPositionId, positionId }`).",
    },
    "assignment.removed": {
        pt: "Uma designação foi removida de uma escala publicada (`data`: `{ scheduleId, serviceId, ministryId, assignmentId, positionId }`).",
        es: "Se quitó una asignación de un turno publicado (`data`: `{ scheduleId, serviceId, ministryId, assignmentId, positionId }`).",
    },
    "ministry.created": {
        pt: "Um ministério foi criado na igreja (`data`: `Ministry`).",
        es: "Se creó un ministerio en la iglesia (`data`: `Ministry`).",
    },
    "ministry.updated": {
        pt: "O nome, descrição, ícone ou cor de um ministério mudou (`data`: `Ministry`).",
        es: "Cambió el nombre, descripción, ícono o color de un ministerio (`data`: `Ministry`).",
    },
    "ministry.deleted": {
        pt: "Um ministério foi excluído definitivamente (`data`: `Ministry`, como estava).",
        es: "Se eliminó definitivamente un ministerio (`data`: `Ministry`, tal como estaba).",
    },
    "ministry.leader_added": {
        pt: "Uma pessoa foi nomeada líder de um ministério (`data`: `{ ministryId, leader: MinistryLeader }`).",
        es: "Se nombró a una persona como líder de un ministerio (`data`: `{ ministryId, leader: MinistryLeader }`).",
    },
    "ministry.leader_removed": {
        pt: "Uma pessoa deixou de liderar um ministério por remoção, saída ou desativação do vínculo (`data`: `{ ministryId, leader: MinistryLeader }`).",
        es: "Una persona dejó de liderar un ministerio por remoción, renuncia o desactivación del vínculo (`data`: `{ ministryId, leader: MinistryLeader }`).",
    },
    "ministry.person_added": {
        pt: "Uma pessoa foi adicionada à equipe de um ministério (`data`: `{ ministryId, person: MinistryLeader }`).",
        es: "Se agregó una persona al equipo que sirve en un ministerio (`data`: `{ ministryId, person: MinistryLeader }`).",
    },
    "ministry.person_removed": {
        pt: "Uma pessoa deixou de servir em um ministério (`data`: `{ ministryId, person: MinistryLeader }`).",
        es: "Una persona dejó de servir en un ministerio (`data`: `{ ministryId, person: MinistryLeader }`).",
    },
    "webhook.test": {
        pt: "Enviado apenas quando um administrador da igreja aciona Enviar evento de teste ou chama `POST /api/v1/churches/{id}/webhooks/{webhookId}/test` (entregue mesmo se o endpoint estiver pausado; nunca faz parte das assinaturas).",
        es: "Enviado solo cuando un administrador de la iglesia pulsa Enviar evento de prueba o llama a `POST /api/v1/churches/{id}/webhooks/{webhookId}/test` (se entrega incluso si el endpoint está en pausa; nunca forma parte de las suscripciones).",
    },
};

export const SHARED_PHRASE_TRANSLATIONS: Record<string, LocalizedPair> = {
    "The Instance's name, as its operator set it": {
        pt: "Nome definido pelo operador da instalação",
        es: "Nombre definido por el operador de la instalación",
    },
    "Absolute URL of the Advenia logo (SVG), served by the Instance": {
        pt: "URL absoluta do logotipo do Advenia (SVG) fornecido pela instalação",
        es: "URL absoluta del logotipo de Advenia (SVG) servido por la instalación",
    },
    "Advenia version the Instance runs (semver)": {
        pt: "Versão do Advenia na instalação (semver)",
        es: "Versión de Advenia en la instalación (semver)",
    },
    "API versions served, as in `/api/<version>`": {
        pt: "Versões disponíveis da API, como em `/api/<version>`",
        es: "Versiones disponibles de la API, como en `/api/<version>`",
    },
    "Signing in with e-mail and password": {
        pt: "Entrada com e-mail e senha",
        es: "Inicio de sesión con correo y contraseña",
    },
    "Anyone may create a login; false = only through an Invitation": {
        pt: "Qualquer pessoa pode criar uma conta. Com false, só por convite",
        es: "Cualquiera puede crear una cuenta. Con false, solo por invitación",
    },
    "Social sign-in providers configured": {
        pt: "Provedores de login social configurados",
        es: "Proveedores de acceso social configurados",
    },
    "The sign-in methods enabled": {
        pt: "Métodos de entrada habilitados",
        es: "Métodos de acceso habilitados",
    },
    "The language used": {
        pt: "Idioma usado",
        es: "Idioma utilizado",
    },
    "When the next part of the day begins in the time zone used; ask again from then on": {
        pt: "Início do próximo período do dia no fuso usado. Consulte novamente a partir desse horário",
        es: "Inicio del próximo período del día en la zona utilizada. Vuelve a consultar a partir de esa hora",
    },
    "One for each subject": {
        pt: "Um por assunto",
        es: "Uno por tema",
    },
    "What the screens that show it are about": {
        pt: "Assunto das telas que exibem a frase",
        es: "Tema de las pantallas que muestran la frase",
    },
    "The phrase, without its emoji": {
        pt: "Frase sem o emoji",
        es: "Frase sin el emoji",
    },
    "Decorates the end of the phrase; screen readers should skip it": {
        pt: "Decora o fim da frase. Leitores de tela devem ignorá-lo",
        es: "Decora el final de la frase. Los lectores de pantalla deben omitirlo",
    },
    "The Bible verse, quoted from `translation`": {
        pt: "Versículo bíblico citado de `translation`",
        es: "Versículo bíblico citado de `translation`",
    },
    "Where the verse is, written in the language": {
        pt: "Referência do versículo no idioma usado",
        es: "Referencia del versículo en el idioma utilizado",
    },
    'Abbreviation of the Bible translation, shown after the reference: "Mateus 11:28 (ARA)"': {
        pt: "Sigla da tradução bíblica após a referência, como em “Mateus 11:28 (ARA)”",
        es: "Sigla de la traducción bíblica tras la referencia, como en “Mateus 11:28 (ARA)”",
    },
    "Pending Assignments of Services still to end (No response excluded)": {
        pt: "Designações pendentes em cultos ainda não encerrados, sem contar as sem resposta",
        es: "Asignaciones pendientes en cultos aún no finalizados, sin contar las que quedaron sin respuesta",
    },
    "Newest Service first; Cancelled entries are not counted": {
        pt: "Cultos mais recentes primeiro, sem contar os cancelados",
        es: "Cultos más recientes primero, sin contar los cancelados",
    },
    "The Assignment's id": {
        pt: "ID da designação",
        es: "ID de la asignación",
    },
    "The Church was deactivated (it may have moved to another Instance)": {
        pt: "Igreja desativada, possivelmente transferida para outra instalação",
        es: "Iglesia desactivada, posiblemente trasladada a otra instalación",
    },
    "`HH:mm` in the Service's time zone": {
        pt: "`HH:mm` no fuso do culto",
        es: "`HH:mm` en la zona horaria del culto",
    },
    "The Position as published; null for the Ministry's implicit Position (General)": {
        pt: "Função publicada ou null para a função implícita do ministério (Geral)",
        es: "Función publicada o null para la función implícita del ministerio (General)",
    },
    "`served` (Confirmed, the Service ended), `confirmedUpcoming`, `pending`, `noResponse` (Pending, the Service ended), `declined` or `cancelled` (the Service was cancelled)":
        {
            pt: "`served` (confirmada e culto encerrado), `confirmedUpcoming`, `pending`, `noResponse` (pendente e culto encerrado), `declined` ou `cancelled` (culto cancelado)",
            es: "`served` (confirmada y culto finalizado), `confirmedUpcoming`, `pending`, `noResponse` (pendiente y culto finalizado), `declined` o `cancelled` (culto cancelado)",
        },
    "The Ministry was deleted: its past Schedules still count": {
        pt: "Ministério excluído. As escalas anteriores ainda contam",
        es: "Ministerio eliminado. Las programaciones anteriores aún cuentan",
    },
    "The same whether or not the address can be used": {
        pt: "Mesmo resultado independentemente da disponibilidade do endereço",
        es: "Mismo resultado independientemente de la disponibilidad de la dirección",
    },
    "The Conflicts in this Ministry's Schedule at the Service: only for readers who manage the Ministry": {
        pt: "Conflitos na escala do ministério para o culto, visíveis apenas para quem gerencia o ministério",
        es: "Conflictos en la programación del ministerio para el culto, visibles solo para quienes gestionan el ministerio",
    },
    "The Ministries the Service expects that have no Published Schedule: filled only for those who may print": {
        pt: "Ministérios previstos para o culto sem escala publicada, listados apenas para quem pode imprimir",
        es: "Ministerios previstos para el culto sin programación publicada, solo para quienes pueden imprimir",
    },
    "Whether the reader may generate this Service's sheet (never for a cancelled Service)": {
        pt: "Indica se o leitor pode gerar a ficha do culto. Nunca em cultos cancelados",
        es: "Indica si el lector puede generar la ficha del culto. Nunca en cultos cancelados",
    },
    "The name it was published with; null: the implicit Position, unnamed when alone and General beside others": {
        pt: "Nome publicado ou null para a função implícita, sem nome quando única e Geral junto a outras",
        es: "Nombre publicado o null para la función implícita, sin nombre si es única y General junto a otras",
    },
    "Awaiting a Consent the Church requires: `person` is null unless the reader sees their name on that Schedule": {
        pt: "Aguarda consentimento exigido pela igreja. `person` é null para quem não vê o nome na escala",
        es: "Espera el consentimiento exigido por la iglesia. `person` es null para quienes no ven el nombre en la programación",
    },
    "The person was removed from the Church since: `person` is null": {
        pt: "Pessoa removida da igreja posteriormente. `person` é null",
        es: "Persona eliminada posteriormente de la iglesia. `person` es null",
    },
    "The month's Services with a Published Schedule of the Ministry, by local date and start time, cancelled ones left out": {
        pt: "Cultos do mês com escala publicada do ministério, por data e hora locais, exceto cancelados",
        es: "Cultos del mes con programación publicada del ministerio, por fecha y hora locales, excepto los cancelados",
    },
    "The month's Services that expect the Ministry and have no Published Schedule of it, cancelled ones left out": {
        pt: "Cultos do mês que preveem o ministério sem escala publicada, exceto cancelados",
        es: "Cultos del mes que esperan al ministerio sin programación publicada, excepto los cancelados",
    },
    "The Assignments in Conflict (warnings that never block publication)": {
        pt: "Designações em conflito. Os avisos nunca impedem a publicação",
        es: "Asignaciones en conflicto. Los avisos nunca impiden publicar",
    },
    "On a published Schedule, the caller's first eligible Assignment id in this Ministry that can legally Swap with this colleague Assignment (null when none can; omitted on Drafts or when the caller cannot initiate Swaps)":
        {
            pt: "ID da primeira designação do solicitante neste ministério que permite troca com o colega na escala publicada. Vale null se nenhuma permitir. Omitido em rascunhos ou sem permissão para propor trocas",
            es: "ID de la primera asignación del solicitante en este ministerio que permite intercambio con el compañero en la programación publicada. Vale null si ninguna lo permite. Se omite en borradores o sin permiso para proponer intercambios",
        },
    "Present only for readers who may see the mark (the Schedule's managers and the Instance administrator), omitted for everyone else; empty when there is none":
        {
            pt: "Visível apenas para gestores da escala e administrador da instalação. Vazio quando não há marca",
            es: "Visible solo para quienes gestionan la programación y el administrador de la instalación. Vacío cuando no hay marca",
        },
    "Summary of an open Pending Swap or Handover involving this Assignment: present only for authorized viewers (the two parties, leaders of that Ministry, Church administrators and Instance administrator), omitted for everyone else":
        {
            pt: "Resumo da troca ou transferência pendente da designação, visível apenas para as partes, líderes do ministério e administradores da igreja e da instalação",
            es: "Resumen del intercambio o transferencia pendiente de la asignación, visible solo para las partes, líderes del ministerio y administradores de la iglesia y la instalación",
        },
    "The person's state for this Service (`unavailable` when both apply; `conflicts` lists every one): `available` people come first, then those serving, then by name":
        {
            pt: "Estado no culto. Prevalece `unavailable` se ambos se aplicarem e `conflicts` lista todos os conflitos. Primeiro vêm as pessoas `available`, depois as que servem, com desempate por nome",
            es: "Estado en el culto. Prevalece `unavailable` si se aplican ambos y `conflicts` enumera todos los conflictos. Primero aparecen las personas `available`, luego las que sirven, con desempate por nombre",
        },
    "Server-computed urgency badge in the Service's local time zone (`today`, `tomorrow`, `inTwoDays`) for Pending/Confirmed Assignments on non-cancelled Services; null on Declined Assignments, cancelled Services, or Services further out":
        {
            pt: "Urgência calculada pelo servidor no fuso do culto (`today`, `tomorrow`, `inTwoDays`) para designações pendentes ou confirmadas. Vale null para recusas, cultos cancelados ou mais distantes",
            es: "Urgencia calculada por el servidor en la zona del culto (`today`, `tomorrow`, `inTwoDays`) para asignaciones pendientes o confirmadas. Vale null para rechazos, cultos cancelados o más lejanos",
        },
    "Why Swaps and Handovers are temporarily blocked for this Assignment (null when open or not applicable)": {
        pt: "Motivo do bloqueio temporário de trocas e transferências nesta designação ou null se liberadas ou inaplicáveis",
        es: "Motivo del bloqueo temporal de intercambios y transferencias en esta asignación o null si se permiten o no aplican",
    },
    "The person's own Conflicts: their Unavailabilities holding in this Church and their other published Assignments (never another Ministry's Draft)":
        {
            pt: "Conflitos da pessoa com indisponibilidades nesta igreja e outras designações publicadas, sem incluir rascunhos de outros ministérios",
            es: "Conflictos de la persona con indisponibilidades en esta iglesia y otras asignaciones publicadas, sin incluir borradores de otros ministerios",
        },
    "Summary of an open Pending Swap or Handover involving this Assignment, or null when none exists": {
        pt: "Resumo da troca ou transferência pendente nesta designação ou null se não houver",
        es: "Resumen del intercambio o transferencia pendiente en esta asignación o null si no hay ninguno",
    },
    "Read projections include true for minors when the caller is an administrator or Ministry leader; omitted for adults and other readers.":
        {
            pt: "Para administradores e líderes de ministério, a leitura retorna true para menores. Omitido para adultos e demais leitores",
            es: "Para administradores y líderes de ministerio, la lectura devuelve true para menores. Se omite para adultos y demás lectores",
        },
    "Null for the implicit Position, whose label the client localizes": {
        pt: "Vale null para a função implícita, cujo nome o cliente traduz",
        es: "Vale null para la función implícita, cuyo nombre traduce el cliente",
    },
    "`dates`: a range of days; `weekly`: a weekday that repeats": {
        pt: "`dates` indica um intervalo de dias e `weekly`, um dia da semana recorrente",
        es: "`dates` indica un intervalo de días y `weekly`, un día de la semana recurrente",
    },
    "`dates`: the first day; `weekly`: the day it was recorded, from which it holds": {
        pt: "Primeiro dia em `dates` ou dia do registro e início da vigência em `weekly`",
        es: "Primer día en `dates` o día de registro e inicio de vigencia en `weekly`",
    },
    "The last day (inclusive); null: one day (`dates`) or open-ended (`weekly`)": {
        pt: "Último dia inclusive. Com null, um dia em `dates` ou sem fim em `weekly`",
        es: "Último día inclusive. Con null, un día en `dates` o sin fin en `weekly`",
    },
    "`weekly` only: 0–6, Sunday first": {
        pt: "Apenas em `weekly`, de 0 a 6 começando pelo domingo",
        es: "Solo en `weekly`, de 0 a 6 empezando por el domingo",
    },
    "Local `HH:mm` in the Church's time zone; null with `endTime`: all day": {
        pt: "`HH:mm` no fuso da igreja. Se este campo e `endTime` forem null, vale o dia inteiro",
        es: "`HH:mm` en la zona de la iglesia. Si este campo y `endTime` son null, abarca todo el día",
    },
    "`own`: the person declared it, it holds in every Church where their Link is active; `church`: a Church recorded it, it holds only there":
        {
            pt: "`own` vale em todas as igrejas com vínculo ativo da pessoa que declarou. `church` vale apenas na igreja que registrou",
            es: "`own` rige en todas las iglesias con vínculo activo de la persona que declaró. `church` rige solo en la iglesia que registró",
        },
    "Omitted for a reader who may not read it (the Instance administrator)": {
        pt: "Omitido para quem não tem acesso (administrador da instalação)",
        es: "Se omite para quien no tiene acceso (administrador de la instalación)",
    },
    "Your published Pending or Confirmed Assignments, in Services not ended, in every Church where it holds, that it newly covers (on an update, only those the previous period did not). Always empty for one a Church recorded":
        {
            pt: "Suas designações publicadas pendentes ou confirmadas em cultos ainda não encerrados nas igrejas abrangidas, apenas as novas em relação ao período anterior. Sempre vazio para registros da igreja",
            es: "Tus asignaciones publicadas pendientes o confirmadas en cultos aún no finalizados de las iglesias incluidas, solo las nuevas respecto del período anterior. Siempre vacío para registros de la iglesia",
        },
    "How many Assignments the new Notification states": {
        pt: "Quantidade de designações na nova notificação",
        es: "Cantidad de asignaciones en la nueva notificación",
    },
    "Whether the person read what is and is not exported; refused unless `true`": {
        pt: "Confirma a leitura sobre o que a exportação inclui e exclui. Exige `true`",
        es: "Confirma la lectura sobre lo que incluye y excluye la exportación. Exige `true`",
    },
    "Opens the file on import. Never stored: without it the file is useless": {
        pt: "Abre o arquivo na importação. A senha não é armazenada e sem ela o arquivo é inutilizável",
        es: "Abre el archivo al importar. La contraseña no se guarda y sin ella el archivo es inutilizable",
    },
    "The export, sent to `POST /api/v1/uploads?purpose=churchImport`": {
        pt: "Exportação enviada a `POST /api/v1/uploads?purpose=churchImport`",
        es: "Exportación enviada a `POST /api/v1/uploads?purpose=churchImport`",
    },
    "The password the export was made with. Never stored": {
        pt: "Senha usada na exportação. Nunca é armazenada",
        es: "Contraseña usada al exportar. Nunca se guarda",
    },
    "The Church's address here, when the exported one is taken (default: the exported one)": {
        pt: "Endereço local da igreja caso o original esteja ocupado. Por padrão, usa o exportado",
        es: "Dirección local de la iglesia si la original está ocupada. Por defecto se usa la exportada",
    },
    "Services of the period with a Published Schedule of the Ministry (publishing the Position)": {
        pt: "Cultos do período com escala publicada do ministério que inclui a função",
        es: "Cultos del período con programación publicada del ministerio que incluye la función",
    },
    "Coverage targets as published, summed over those Services": {
        pt: "Soma das metas de cobertura publicadas nesses cultos",
        es: "Suma de las metas de cobertura publicadas en esos cultos",
    },
    "Confirmed plus Pending Assignments": {
        pt: "Designações confirmadas e pendentes",
        es: "Asignaciones confirmadas y pendientes",
    },
    "Places short of the target, each Service's never below zero": {
        pt: "Vagas abaixo da meta, com mínimo de zero por culto",
        es: "Plazas faltantes para la meta, con mínimo de cero por culto",
    },
    "Assignments beyond the target, each Service's never below zero": {
        pt: "Designações acima da meta, com mínimo de zero por culto",
        es: "Asignaciones por encima de la meta, con mínimo de cero por culto",
    },
    "Pending Assignments, a Service that has ended included (No response)": {
        pt: "Designações pendentes, inclusive sem resposta em cultos encerrados",
        es: "Asignaciones pendientes, incluidas las que quedaron sin respuesta en cultos finalizados",
    },
    "Confirmed / (Confirmed + Pending + Declined), from 0 to 1; null when nobody was assigned": {
        pt: "Confirmadas divididas pela soma de confirmadas, pendentes e recusadas, de 0 a 1 ou null se ninguém foi designado",
        es: "Confirmadas divididas por la suma de confirmadas, pendientes y rechazadas, de 0 a 1 o null si no hubo asignaciones",
    },
    "Declined / (Confirmed + Pending + Declined), from 0 to 1; null when nobody was assigned": {
        pt: "Recusadas divididas pela soma de confirmadas, pendentes e recusadas, de 0 a 1 ou null se ninguém foi designado",
        es: "Rechazadas divididas por la suma de confirmadas, pendientes y rechazadas, de 0 a 1 o null si no hubo asignaciones",
    },
    "Its name in its latest publication of the period; null for the Ministry's implicit Position (General)": {
        pt: "Nome na última publicação do período ou null para a função implícita do ministério (Geral)",
        es: "Nombre en la última publicación del período o null para la función implícita del ministerio (General)",
    },
    "Confirmed Assignments of Services that have ended": {
        pt: "Designações confirmadas de cultos encerrados",
        es: "Asignaciones confirmadas de cultos finalizados",
    },
    "Confirmed Assignments of Services that have not ended": {
        pt: "Designações confirmadas de cultos ainda não encerrados",
        es: "Asignaciones confirmadas de cultos aún no finalizados",
    },
    "Every removed person's Assignments, folded into this one row": {
        pt: "Designações de todas as pessoas removidas agrupadas nesta linha",
        es: "Asignaciones de todas las personas eliminadas agrupadas en esta fila",
    },
    "For the Instance administrator: everyone awaiting Consent, folded into this one row": {
        pt: "Para o administrador da instalação, agrupa nesta linha todos que aguardam consentimento",
        es: "Para el administrador de la instalación, agrupa en esta fila a quienes esperan consentimiento",
    },
    "The Person's id": {
        pt: "ID da pessoa",
        es: "ID de la persona",
    },
    "Their Link is inactive, or (Participation) they no longer serve in the Ministries reported on": {
        pt: "Vínculo inativo ou, em Participação, a pessoa já não serve nos ministérios do relatório",
        es: "Vínculo inactivo o, en Participación, la persona ya no sirve en los ministerios del informe",
    },
    "In local date and start time order": {
        pt: "Em ordem de data e hora de início locais",
        es: "En orden de fecha y hora de inicio locales",
    },
    "The Ministries reported on with a Published Schedule, by name; empty for a cancelled Service": {
        pt: "Ministérios do relatório com escala publicada, por nome. Vazio para cultos cancelados",
        es: "Ministerios del informe con programación publicada, por nombre. Vacío para cultos cancelados",
    },
    "The Coverage target as published": {
        pt: "Meta de cobertura publicada",
        es: "Meta de cobertura publicada",
    },
    "Places short of the target, never below zero": {
        pt: "Vagas abaixo da meta, com mínimo de zero",
        es: "Plazas faltantes para la meta, con mínimo de cero",
    },
    "Assignments beyond the target, never below zero": {
        pt: "Designações acima da meta, com mínimo de zero",
        es: "Asignaciones por encima de la meta, con mínimo de cero",
    },
    "Who holds each place, then who declined": {
        pt: "Quem ocupa cada vaga e depois quem recusou",
        es: "Quién ocupa cada plaza y luego quién rechazó",
    },
    "The person was removed from the Church": {
        pt: "A pessoa foi removida da igreja",
        es: "La persona fue eliminada de la iglesia",
    },
    "For the Instance administrator: the person awaits Consent, so is not named": {
        pt: "Para o administrador da instalação, o nome fica oculto enquanto a pessoa aguarda consentimento",
        es: "Para el administrador de la instalación, el nombre se oculta mientras la persona espera consentimiento",
    },
    "`noResponse`: still Pending when the Service ended": {
        pt: "`noResponse` indica que a designação continuava pendente ao fim do culto",
        es: "`noResponse` indica que la asignación seguía pendiente al finalizar el culto",
    },
    "Why a Void request was voided; null otherwise": {
        pt: "Motivo da anulação da solicitação ou null nos demais casos",
        es: "Motivo de anulación de la solicitud o null en los demás casos",
    },
    "When it was accepted, refused, withdrawn or voided; null while Pending": {
        pt: "Momento da aceitação, recusa, retirada ou anulação. Vale null enquanto pendente",
        es: "Momento de aceptación, rechazo, retiro o anulación. Vale null mientras esté pendiente",
    },
    "The Assignment asked for in exchange; null for a Handover": {
        pt: "Designação solicitada em troca ou null para uma transferência",
        es: "Asignación solicitada a cambio o null para una transferencia",
    },
    "The requester's optional reason: only for Church administrators and leaders of the Ministry": {
        pt: "Motivo opcional do solicitante, visível apenas para administradores da igreja e líderes do ministério",
        es: "Motivo opcional del solicitante, visible solo para administradores de la iglesia y líderes del ministerio",
    },
    "Ministries the caller may filter in leadership oversight (empty for ordinary participants; includes logically deleted Ministries with historical Swaps for Church and Instance administrators)":
        {
            pt: "Ministérios disponíveis no filtro da liderança. Vazio para participantes comuns. Para administradores da igreja e da instalação inclui ministérios excluídos logicamente com histórico de trocas",
            es: "Ministerios disponibles en el filtro de liderazgo. Vacío para participantes comunes. Para administradores de iglesia e instalación incluye ministerios eliminados lógicamente con historial de intercambios",
        },
    "Optional requester note (up to 200 characters); omitted for readers who may not see it": {
        pt: "Nota opcional do solicitante de até 200 caracteres, omitida para quem não tem acesso",
        es: "Nota opcional del solicitante de hasta 200 caracteres, omitida para quienes no tienen acceso",
    },
    "Present only for the recipient of a Pending request: their own incoming Conflicts (excluding their outgoing Swap Assignment)": {
        pt: "Apenas para o destinatário da solicitação pendente, conflitos que teria ao aceitar, excluindo a designação que cederia na troca",
        es: "Solo para el destinatario de la solicitud pendiente, conflictos que tendría al aceptar, sin contar la asignación que cedería en el intercambio",
    },
    "The requester's own incoming Conflicts for this target Service, excluding the outgoing Assignment": {
        pt: "Conflitos que o solicitante teria no culto de destino, excluindo a designação que cederia",
        es: "Conflictos que tendría el solicitante en el culto de destino, sin contar la asignación que cedería",
    },
    "Present when an existing login accepted an Invitation and merged a Church-only Person record; the replaced ID is no longer found.": {
        pt: "Presente quando uma conta existente aceitou um convite e incorporou uma pessoa cadastrada apenas na igreja. O ID substituído deixa de ser encontrado",
        es: "Presente cuando una cuenta existente aceptó una invitación e incorporó a una persona registrada solo en la iglesia. El ID sustituido deja de encontrarse",
    },
    "Identifier of the Person removed from the Church.": {
        pt: "Identificador da pessoa removida da igreja.",
        es: "Identificador de la persona eliminada de la iglesia.",
    },
    "Identifier of the Church where removal occurred.": {
        pt: "Identificador da igreja em que ocorreu a remoção.",
        es: "Identificador de la iglesia donde ocurrió la eliminación.",
    },
    "Church-local confirmation deadline date (`YYYY-MM-DD`) or `null`.": {
        pt: "Data limite de confirmação no fuso da igreja (`YYYY-MM-DD`) ou `null`.",
        es: "Fecha límite de confirmación en la zona horaria de la iglesia (`YYYY-MM-DD`) o `null`.",
    },
    "`true` when the Schedule was already published and republished.": {
        pt: "`true` quando a escala já publicada foi republicada.",
        es: "`true` cuando se volvió a publicar la programación.",
    },
    "Church-local date (`YYYY-MM-DD`).": {
        pt: "Data local da igreja (`YYYY-MM-DD`).",
        es: "Fecha local de la iglesia (`YYYY-MM-DD`).",
    },
    "Church-local start time (`HH:MM`).": {
        pt: "Hora de início no fuso da igreja (`HH:MM`).",
        es: "Hora de inicio en la zona horaria de la iglesia (`HH:MM`).",
    },
    "Church-local end time (`HH:MM`).": {
        pt: "Hora de término no fuso da igreja (`HH:MM`).",
        es: "Hora de fin en la zona horaria de la iglesia (`HH:MM`).",
    },
    "Whether the Service ends on the next local calendar day.": {
        pt: "Indica se o culto termina no dia seguinte no horário local.",
        es: "Indica si el culto termina al día siguiente en horario local.",
    },
    "Identifier of the target webhook endpoint.": {
        pt: "Identificador do endpoint de destino do webhook.",
        es: "Identificador del endpoint de destino del webhook.",
    },
    "PNG, JPEG or WebP, up to 2 MB": {
        pt: "PNG, JPEG ou WebP de até 2 MB",
        es: "PNG, JPEG o WebP de hasta 2 MB",
    },
    "Identifier of the Church that owns this event.": {
        pt: "Identificador da igreja à qual pertence o evento.",
        es: "Identificador de la iglesia a la que pertenece el evento.",
    },
    "Advenia API": { pt: "API do Advenia", es: "API de Advenia" },
    [PLACEHOLDER_SERVER_DESCRIPTION]: {
        pt: "Substitua pela URL da sua instalação do Advenia",
        es: "Reemplaza con la URL de tu instalación de Advenia",
    },
    [OUTGOING_WEBHOOK_DELIVERY_NOTE_EN]: {
        pt: "Assinado com Standard Webhooks (`webhook-id`, `webhook-timestamp`, `webhook-signature`). Responda com qualquer status `2xx` em até 10 segundos; respostas fora de `2xx` e timeouts são repetidos até 7 vezes com backoff exponencial (8 tentativas no total).",
        es: "Firmado con Standard Webhooks (`webhook-id`, `webhook-timestamp`, `webhook-signature`). Responde con cualquier estado `2xx` en hasta 10 segundos; respuestas fuera de `2xx` y tiempos de espera agotados se reintentan hasta 7 veces con backoff exponencial (8 intentos en total).",
    },
    [WEBHOOK_TEST_DESCRIPTION_EN]: WEBHOOK_EVENT_TRANSLATIONS["webhook.test"]!,
    "Read-only reference for Advenia's versioned `/api/v1` contract, operational health/metrics endpoints, and outgoing Standard Webhooks. Authenticate `/api/v1` requests with a personal API key in the `x-api-key` header.":
        {
            pt: "Referência somente leitura do contrato versionado `/api/v1` do Advenia, dos endpoints operacionais de saúde e métricas e dos webhooks de saída no padrão Standard Webhooks. Autentique requisições a `/api/v1` com uma chave de API pessoal no cabeçalho `x-api-key`.",
            es: "Referencia de solo lectura del contrato versionado `/api/v1` de Advenia, los endpoints operativos de salud y métricas, y los webhooks salientes bajo Standard Webhooks. Autentica solicitudes a `/api/v1` con una clave de API personal en el encabezado `x-api-key`.",
        },
    "Key created in the app (API keys page). Used by other systems to integrate.": {
        pt: "Chave criada no aplicativo (página Chaves de API). Usada por outros sistemas para integração.",
        es: "Clave creada en la aplicación (página Claves de API). Usada por otros sistemas para integrarse.",
    },
    "Browser session of a signed-in user.": {
        pt: "Sessão de navegador de uma pessoa autenticada.",
        es: "Sesión de navegador de una persona autenticada.",
    },
    "Instance-level `METRICS_TOKEN` configured for `/api/metrics` Prometheus scraping.": {
        pt: "`METRICS_TOKEN` da instalação configurado para coleta Prometheus em `/api/metrics`.",
        es: "`METRICS_TOKEN` de la instalación configurado para recolección Prometheus en `/api/metrics`.",
    },
    // All 11 parameter descriptions
    "ETag from GET": { pt: "ETag obtido no GET", es: "ETag obtenido en GET" },
    "IANA time zone the client displays": {
        pt: "Fuso horário IANA exibido pelo cliente",
        es: "Zona horaria IANA mostrada por el cliente",
    },
    "Language the client displays": { pt: "Idioma exibido pelo cliente", es: "Idioma mostrado por el cliente" },
    "The Church's id": { pt: "ID da igreja", es: "ID de la iglesia" },
    "The ETag of the Person read": { pt: "ETag da pessoa consultada", es: "ETag de la persona consultada" },
    "The Ministry's id": { pt: "ID do ministério", es: "ID del ministerio" },
    "The dated Service's id": { pt: "ID do culto datado", es: "ID del servicio fechado" },
    "The leader's Person id": { pt: "ID da pessoa líder", es: "ID de la persona líder" },
    "The token at the end of the invitation e-mail's link": {
        pt: "Token no final do link do e-mail de convite",
        es: "Token al final del enlace del correo de invitación",
    },
    "The weekly Service series' id": { pt: "ID da série semanal de cultos", es: "ID de la serie semanal de servicios" },
    // Standard outgoing webhook headers
    "Unique event identifier (`evt_<uuid>`). Use this value for signature verification and idempotent deduplication.": {
        pt: "Identificador único do evento (`evt_<uuid>`). Use este valor para verificar a assinatura e evitar processamento duplicado.",
        es: "Identificador único del evento (`evt_<uuid>`). Usa este valor para verificar la firma y deduplicar de forma idempotente.",
    },
    "Unix timestamp in seconds when Advenia signed the delivery attempt.": {
        pt: "Timestamp Unix em segundos do momento em que o Advenia assinou a tentativa de entrega.",
        es: "Marca de tiempo Unix en segundos cuando Advenia firmó el intento de entrega.",
    },
    'Standard Webhooks signature (`v1,<base64 HMAC-SHA256>` over `"<webhook-id>.<webhook-timestamp>.<rawBody>"` using the base64 key after `whsec_`).':
        {
            pt: 'Assinatura Standard Webhooks (`v1,<base64 HMAC-SHA256>` sobre `"<webhook-id>.<webhook-timestamp>.<rawBody>"` usando a chave em base64 após `whsec_`).',
            es: 'Firma Standard Webhooks (`v1,<base64 HMAC-SHA256>` sobre `"<webhook-id>.<webhook-timestamp>.<rawBody>"` usando la clave base64 después de `whsec_`).',
        },
    "Advenia outgoing webhook user-agent identifier (`<AppName>-Webhooks/1`).": {
        pt: "Identificador User-Agent dos webhooks de saída do Advenia (`<AppName>-Webhooks/1`).",
        es: "Identificador User-Agent de los webhooks salientes de Advenia (`<AppName>-Webhooks/1`).",
    },
    // Common responses
    "Missing or invalid credentials": { pt: "Credenciais ausentes ou inválidas", es: "Credenciales ausentes o inválidas" },
    "Missing permission or API key scope": {
        pt: "Permissão ou escopo de chave de API insuficiente",
        es: "Permiso o alcance de clave de API insuficiente",
    },
    "Missing Church permission or API key scope": {
        pt: "Permissão na igreja ou escopo de chave de API insuficiente",
        es: "Permiso en la iglesia o alcance de clave de API insuficiente",
    },
    "Missing permission": { pt: "Permissão insuficiente", es: "Permiso insuficiente" },
    "Rate limit exceeded": { pt: "Limite de requisições excedido", es: "Límite de solicitudes excedido" },
    "Invalid query": { pt: "Parâmetros de consulta inválidos", es: "Parámetros de consulta inválidos" },
    "Invalid body": { pt: "Corpo da requisição inválido", es: "Cuerpo de la solicitud inválido" },
    "The Church is out of the caller's reach": {
        pt: "A igreja está fora do alcance de quem faz a chamada",
        es: "La iglesia está fuera del alcance de quien realiza la llamada",
    },
    "Any `2xx` response within 10 seconds acknowledges delivery and stops retries.": {
        pt: "Qualquer resposta `2xx` em até 10 segundos confirma a entrega e interrompe novas tentativas.",
        es: "Cualquier respuesta `2xx` dentro de 10 segundos confirma la entrega y detiene los reintentos.",
    },
    "Test webhook event (`webhook.test`)": {
        pt: "Evento de teste de webhook (`webhook.test`)",
        es: "Evento de prueba de webhook (`webhook.test`)",
    },
    "Prometheus metrics exposition text": {
        pt: "Texto de exposição de métricas Prometheus",
        es: "Texto de exposición de métricas Prometheus",
    },
    "Missing or invalid bearer token, or METRICS_TOKEN not configured in production": {
        pt: "Token Bearer ausente ou inválido, ou METRICS_TOKEN não definido em produção",
        es: "Token Bearer ausente o inválido, o METRICS_TOKEN sin definir en producción",
    },
    "Process is up": { pt: "Processo ativo", es: "Proceso activo" },
    "Ready to receive traffic": { pt: "Pronto para receber tráfego", es: "Listo para recibir tráfico" },
    "A dependency is unavailable": { pt: "Uma dependência está indisponível", es: "Una dependencia no está disponible" },
};

const descriptions: Record<string, LocalizedPair> = descriptionTranslations;

/** Sentences the contract repeats with a different path or after a different answer: one translation covers all of them. */
const PHRASE_TEMPLATES: { pattern: RegExp; translate: (match: string[], locale: "pt" | "es") => string | undefined }[] = [
    {
        pattern: /^([\s\S]+?)\.? Untrusted Expo origin \(UNTRUSTED_APP_ORIGIN\)$/,
        translate: ([, answer], locale) => {
            const translated = [answer, `${answer}.`]
                .map((text) => translateOpenApiPhrase(text, locale))
                .find((text, i) => text !== [answer, `${answer}.`][i]);
            const origin = {
                pt: "Origem do Expo não confiável (UNTRUSTED_APP_ORIGIN)",
                es: "Origen de Expo no confiable (UNTRUSTED_APP_ORIGIN)",
            };
            return translated && `${translated.replace(/\.$/, "")}. ${origin[locale]}`;
        },
    },
    {
        pattern: /^Invalid query; SEARCH_IN_ADDRESS: `search` was sent, which only (`[^`]+`) takes$/,
        translate: ([, operation], locale) =>
            ({
                pt: `Parâmetros inválidos ou \`search\` enviado no endereço (SEARCH_IN_ADDRESS), aceito apenas por ${operation}`,
                es: `Parámetros inválidos o \`search\` enviado en la dirección (SEARCH_IN_ADDRESS), admitido solo por ${operation}`,
            })[locale],
    },
    {
        pattern:
            /^Answers as (`[^`]+`) does, with its fields in the body, all optional, plus `search`: matches (the name or the e-mail|the name only, never the e-mail|the name only, never the e-mail or the phone)\.\n/,
        translate: ([, operation, scope], locale) => {
            const scopes: Record<string, LocalizedPair> = {
                "the name or the e-mail": { pt: "o nome ou o e-mail", es: "el nombre o el correo" },
                "the name only, never the e-mail": { pt: "só o nome, nunca o e-mail", es: "solo el nombre, nunca el correo" },
                "the name only, never the e-mail or the phone": {
                    pt: "só o nome, nunca o e-mail ou o telefone",
                    es: "solo el nombre, nunca el correo ni el teléfono",
                },
            };
            const where = scopes[scope!]![locale];
            return {
                pt: `Responde como ${operation}, com os mesmos campos no corpo, todos opcionais, e mais \`search\`, que procura ${where}. O corpo mantém o nome digitado fora dos endereços e dos logs. A busca não altera nada: basta uma chave de API com escopo de leitura, e \`Idempotency-Key\` é ignorada.`,
                es: `Responde como ${operation}, con los mismos campos en el cuerpo, todos opcionales, y además \`search\`, que busca ${where}. El cuerpo mantiene el nombre escrito fuera de las direcciones y los registros. La búsqueda no cambia nada: basta una clave de API con alcance de lectura, y \`Idempotency-Key\` se ignora.`,
            }[locale];
        },
    },
];

export function translateOpenApiPhrase(text: string | undefined, locale: RouteLocale): string | undefined {
    if (!text || locale === "en") return text;

    const summaryHit = OPERATION_SUMMARY_TRANSLATIONS[text];
    if (summaryHit) return summaryHit[locale];

    const sharedHit = SHARED_PHRASE_TRANSLATIONS[text] ?? descriptions[text];
    if (sharedHit) return sharedHit[locale];

    for (const { pattern, translate } of PHRASE_TEMPLATES) {
        const match = pattern.exec(text);
        const translated = match && translate(match, locale);
        if (translated) return translated;
    }

    if (text.startsWith("Outgoing event `") && text.endsWith("`")) {
        const eventName = text.slice("Outgoing event `".length, -1);
        return locale === "pt" ? `Evento de saída \`${eventName}\`` : `Evento saliente \`${eventName}\``;
    }

    if (text.startsWith("JSON delivery envelope for `") && text.endsWith("`.")) {
        const eventName = text.slice("JSON delivery envelope for `".length, -2);
        return locale === "pt" ? `Envelope JSON de entrega para \`${eventName}\`.` : `Sobre JSON de entrega para \`${eventName}\`.`;
    }

    return text;
}

export function translateWebhookDescription(
    eventName: string,
    englishDescription: string | undefined,
    locale: RouteLocale,
): string | undefined {
    if (!englishDescription || locale === "en") return englishDescription;
    const translatedEvent = WEBHOOK_EVENT_TRANSLATIONS[eventName]?.[locale];
    const translatedFooter = SHARED_PHRASE_TRANSLATIONS[OUTGOING_WEBHOOK_DELIVERY_NOTE_EN]?.[locale];
    if (translatedEvent && translatedFooter) {
        return `${translatedEvent}\n\n${translatedFooter}`;
    }
    return translateOpenApiPhrase(englishDescription, locale);
}
