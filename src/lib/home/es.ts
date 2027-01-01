import type { HomeContent } from "./types";

export const es: HomeContent = {
    metadata: {
        title: "Advenia: los turnos de la iglesia en un solo lugar",
        description:
            "Arma los turnos de la iglesia en Advenia. Avisa a cada persona, recibe las respuestas y muestra si todavía falta alguien. Gratuito y de código abierto.",
    },
    hero: {
        title: "Basta de resolver los turnos en el grupo de la iglesia",
        lead: "Arma el turno en Advenia. Avisa a cada persona, recibe las respuestas y muestra si todavía falta alguien.",
        seeFeatures: "Ver lo que hace",
        meetAssistant: "Conocer al asistente",
    },
    board: {
        days: [
            {
                service: "Culto Divino",
                date: "sábado 9 de enero",
                team: [
                    { role: "welcome", person: "Mateus" },
                    { role: "music", person: "Camila" },
                    { role: "preaching", person: "Pr. Marcos" },
                    { role: "sound", person: "Tiago" },
                    { role: "projection", person: "Sofia" },
                ],
            },
            {
                service: "Culto de miércoles",
                date: "13 de enero",
                team: [
                    { role: "welcome", person: "Helena" },
                    { role: "music", person: "André" },
                    { role: "prayer", person: "Lurdes" },
                    { role: "preaching", person: "Paulo" },
                    { role: "sound", person: "Tiago" },
                ],
            },
            {
                service: "Culto de domingo",
                date: "17 de enero",
                team: [
                    { role: "welcome", person: "Júlia" },
                    { role: "music", person: "Beatriz" },
                    { role: "preaching", person: "Rafael" },
                    { role: "sound", person: "Sofia" },
                    { role: "streaming", person: "Lucas" },
                ],
            },
        ],
        roles: {
            welcome: "Recepción",
            music: "Música",
            preaching: "Predicación",
            sound: "Sonido",
            projection: "Proyección",
            prayer: "Oración",
            streaming: "Transmisión",
        },
        allConfirmed: "Todos confirmados",
        someConfirmed: "{count} de {total} confirmados",
        ready: "Turno listo y equipo confirmado",
        sent: "Avisos enviados al equipo",
        generating: "Generando el turno…",
        replacement: {
            person: "Lucas",
            asked: "¿Tiago?",
            fine: "Todo listo para el miércoles",
            declined: "Lucas: “Ese día voy a trabajar hasta más tarde.”",
            requested: "Lucas le pidió a Tiago que tome su lugar",
            accepted: "Tiago aceptó. El turno ya está actualizado.",
        },
    },
    motion: { pause: "Pausar animaciones", play: "Activar animaciones" },
    situations: {
        heading: "Si armas los turnos, ya pasaste por esto",
        items: [
            {
                face: "😵‍💫",
                title: "¿Cuál es el turno correcto?",
                text: "“Turno_final”, “Turno_final_2” y “Ahora_sí”. Cada hermano guardó uno diferente.",
            },
            {
                face: "🤨",
                title: "El pulgar misterioso",
                text: "Preguntaste quién puede servir. Llegaron tres pulgares y un sticker. ¿Eso es sí o no?",
            },
            {
                face: "😱",
                title: "El viaje sorpresa",
                text: "“Me olvidé de avisar, ya estoy en la ruta.” Mensaje recibido el viernes.",
            },
            {
                face: "🤯",
                title: "Una Camila, dos lugares",
                text: "Está en Recepción y en Alabanza a la misma hora. Es muy dedicada, pero es una sola.",
            },
            {
                face: "🤦",
                title: "“Nadie me avisó”",
                text: "Sí, avisaste. El martes, en el grupo, entre 84 mensajes y un video de buenos días.",
            },
            {
                face: "🥵",
                title: "Lucas otra vez en el sonido",
                text: "Solo él sabe qué botón no se puede tocar. Por eso nunca más tuvo descanso.",
            },
            {
                face: "🫠",
                title: "La planilla secreta",
                text: "Tiene celdas verdes, azules y rayadas. Solo Rafael la entiende, y está de vacaciones.",
            },
            {
                face: "😩",
                title: "El líder que hace todo",
                text: "Faltó gente. Abriste la puerta, encendiste el sonido y hasta buscaste el agua del predicador.",
            },
        ],
        groups: [
            {
                name: "Grupo de Música",
                members: "23 participantes",
                messages: [
                    { from: "Beatriz", text: "Hola a todos, aquí va el turno de enero 🙏" },
                    { from: "Camila", text: "👍" },
                    { from: "André", text: "👍" },
                    { from: "Júlia", text: "¿Ese es el nuevo o el viejo?" },
                    { text: "El nuevo. Ignoren el de ayer." },
                    { from: "André", text: "Hermanos, el sábado no puedo ir" },
                    { text: "André, habías mandado un pulgar…" },
                    { from: "André", text: "Era para decir que lo vi 😅" },
                    { from: "Camila", text: "¡Buenos días, grupo! ¿Cuándo me toca?" },
                ],
            },
            {
                name: "Sonido Iglesia Central",
                members: "12 participantes",
                messages: [
                    { from: "Tiago", text: "¿Quién está en el sonido este sábado?" },
                    { from: "Sofia", text: "Yo pensé que era Lucas" },
                    { from: "Lucas", text: "Yo pensé que era Sofia 😳" },
                    { text: "Está en la planilla" },
                    { from: "Tiago", text: "¿Qué planilla?" },
                    { text: "La que mandé en noviembre 😅" },
                    { from: "Lucas", text: "Cambié de celular y perdí todo" },
                    { from: "Sofia", text: "¿Alguien sabe la clave de la computadora del sonido?" },
                    { from: "Tiago", text: "🙈" },
                ],
            },
            {
                name: "Recepción de la Iglesia",
                members: "31 participantes",
                messages: [
                    { text: "¿Quién puede estar en la puerta el miércoles?" },
                    { from: "Mateus", text: "👀" },
                    { from: "Helena", text: "Depende. ¿A qué hora?" },
                    { text: "A las 19:30, como todos los miércoles 😅" },
                    { from: "Mateus", text: "¡Amén, hermanos! 🙏" },
                    { text: "¿Eso es un sí, Mateus?" },
                    { from: "Paulo", text: "Receta de pan de banana 🍌👇" },
                    { from: "Paulo", text: "¡Perdón, grupo equivocado!" },
                    { text: "Está bien. Yo me quedo en la puerta…" },
                ],
            },
        ],
    },
    steps: {
        heading: "En Advenia son cinco pasos",
        items: [
            {
                title: "Registra los ministerios",
                text: "Sonido, Música, Recepción y otros ya vienen en una lista. Elige los de tu iglesia y di quién lidera cada uno.",
            },
            {
                title: "Registra los cultos",
                text: "Indica el día, la hora y cuántas personas necesita cada ministerio. El culto semanal se registra una sola vez.",
            },
            {
                title: "Elige quién va a servir",
                text: "Hazlo tú o pide una sugerencia. Si alguien ya está en otro ministerio o va a viajar, aparece una alerta.",
            },
            {
                title: "Publica y recibe las respuestas",
                text: "Cada persona recibe el aviso y toca Confirmar o Rechazar. Ves todo en un solo lugar.",
            },
            {
                title: "¿Alguien no puede? Cambian entre ellos",
                text: "Lucas pide, Tiago acepta y el turno se actualiza. Tú solo recibes la buena noticia.",
            },
        ],
        pictures: {
            leader: "Líder: {name}",
            ministries: ["Sonido y Medios", "Música", "Recepción"],
            service: "Culto Divino",
            serviceTime: "Todos los sábados · 10:45",
            month: "Enero",
            generate: "Autocompletar",
            suggestions: [
                ["Tiago Nunes", "Sábado 9"],
                ["Sofia Almeida", "Sábado 16"],
            ],
            notice: "Lucas, tienes un turno",
            noticeDetail: "Consola de sonido · sábado 9 de enero",
            confirm: "Confirmar",
            confirmed: "Confirmado",
            decline: "Rechazar",
            swapped: "Tiago toma el lugar de Lucas",
            updated: "Turno actualizado",
        },
    },
    features: {
        heading: "Un sistema que ayuda a todos",
        leaders: "Para quien arma los turnos",
        volunteers: "Para quien va a servir",
        administrators: "Para quien cuida la iglesia",
        items: {
            generate: {
                title: "Arma los turnos del mes por ti",
                text: "Haz clic en “Autocompletar”. Advenia sugiere los nombres, omite a quien avisó que no puede y llama primero a quien sirvió menos. Tú revisas y cambias lo que quieras.",
            },
            conflict: {
                title: "Avisa cuando alguien está en dos lugares",
                text: "Compara todos los ministerios y muestra el choque antes de que publiques.",
            },
            weekly: {
                title: "El culto de cada sábado se repite solo",
                text: "Regístralo una vez. Los programas especiales van aparte.",
            },
            ready: {
                title: "Los ministerios ya vienen listos",
                text: "Elige en la lista los que tiene tu iglesia o crea otros.",
            },
            pending: {
                title: "Muestra lo que falta en las próximas semanas",
                text: "Las vacantes y las personas sin respuesta aparecen en la pantalla de inicio del líder.",
            },
            load: {
                title: "Muestra quién está sirviendo demasiado",
                text: "Compara a las personas, descubre a quién casi no llamaron y descárgalo en PDF o Excel.",
            },
            message: {
                title: "Lleva tu mensaje",
                text: "Hora de llegada, color de la ropa, ensayo: el mensaje va en los avisos y recordatorios del ministerio.",
            },
            reminders: {
                title: "Le recuerda al equipo por ti",
                text: "Eliges hasta tres recordatorios antes del culto, y Advenia los envía solo.",
            },
            leaders: {
                title: "Te deja compartir el liderazgo",
                text: "Cada ministerio puede tener más de un líder. Tú también tienes derecho a vacaciones.",
            },
            deadline: {
                title: "Da un plazo para responder",
                text: "La iglesia define hasta cuándo confirmar. Quien no respondió recibe un recordatorio un día antes.",
            },
            confirm: {
                title: "Confirmar lleva un toque",
                text: "El aviso llega con el botón Confirmar. La persona responde por el enlace, sin tener que recordar la contraseña.",
            },
            swap: {
                title: "El cambio se resuelve entre compañeros",
                text: "Quien no puede ir le pide a otro. Si acepta, el turno cambia en el momento y tú recibes el aviso.",
            },
            away: {
                title: "Cada uno avisa cuándo va a viajar",
                text: "Vacaciones, guardia, clase todos los miércoles: la persona lo marca y tú lo ves antes de asignarla.",
            },
            history: {
                title: "Cada persona ve cuándo sirvió y cuándo le toca",
                text: "Se acabó la pregunta “hermano, ¿cuándo me toca?”.",
            },
            whatsapp: {
                title: "También funciona en WhatsApp",
                text: "Si la iglesia activa el asistente en WhatsApp, basta con responder “Confirmo” al aviso.",
            },
            privacy: {
                title: "Protege los datos de los hermanos",
                text: "El turno no queda abierto en internet, y cada persona controla sus propios datos.",
            },
            overview: {
                title: "El sábado entero en una pantalla",
                text: "Todos los ministerios lado a lado, para que el pastor y los ancianos los vean de una vez.",
            },
            noticeBoard: {
                title: "Imprime la hoja del tablero",
                text: "Una hoja A4 lista, por culto o con el mes entero del ministerio.",
            },
            churches: {
                title: "Sirve para todo el distrito",
                text: "Varias iglesias en el mismo sistema, cada una con sus datos separados.",
            },
            minors: {
                title: "Cuida a los menores de edad",
                text: "El responsable autoriza y recibe una copia de los avisos.",
            },
            guests: {
                title: "Tiene lugar para el visitante",
                text: "El predicador o músico invitado entra en el turno, aunque no sea de tu iglesia.",
            },
            offline: {
                title: "Incluye a quien no usa el sistema",
                text: "¿La hermana Lurdes no quiere saber de contraseñas? La pones en el turno, y su nombre sale en la hoja del tablero.",
            },
            languages: {
                title: "Habla tres idiomas",
                text: "Cada persona lo usa en español, portugués o inglés.",
            },
            export: {
                title: "Los datos son de tu iglesia",
                text: "Si un día la iglesia cambia de servidor, se lleva todo en un archivo protegido con contraseña.",
            },
            audit: {
                title: "Registra quién cambió qué",
                text: "Los cambios importantes quedan guardados, con el nombre y la fecha.",
            },
            law: {
                title: "Pensado para las leyes de protección de datos",
                text: "Aviso de privacidad, autorización de cada persona y eliminación de los datos, como pide la ley de protección de datos de tu país.",
            },
        },
        published: "Publicado",
        statuses: { confirmed: "Confirmada", declined: "Rechazada", pending: "Pendiente" },
        waiting: "Espera respuesta",
        decline: "Rechazar",
        church: "Iglesia Esperanza Central",
        responses: [
            {
                ministry: "Sonido y Medios",
                service: "Culto Divino · sábado 9 de enero",
                people: [
                    { name: "Sofia Almeida", role: "Proyección", status: "confirmed" },
                    { name: "Lucas Ferreira", role: "Consola de sonido", status: "declined" },
                    { name: "Rafael Mendes", role: "Transmisión", status: "confirmed" },
                ],
            },
            {
                ministry: "Música",
                service: "Culto de miércoles, 13 de enero",
                people: [
                    { name: "Camila Silva", role: "Alabanza", status: "confirmed" },
                    { name: "Beatriz Lima", role: "Piano", status: "confirmed" },
                    { name: "André Costa", role: "Guitarra", status: "confirmed" },
                ],
            },
            {
                ministry: "Predicación",
                service: "Culto de domingo, 17 de enero",
                people: [
                    { name: "Marcos Oliveira", role: "Sermón", status: "confirmed" },
                    { name: "Lurdes Rocha", role: "Oración", status: "confirmed" },
                    { name: "Paulo Dias", role: "Lectura bíblica", status: "pending" },
                ],
            },
        ],
        requests: [
            {
                title: "Culto Divino",
                date: "Sábado 9 de enero · 10:45",
                context: "Sonido y Medios, ",
                role: "Consola de sonido",
                action: "Confirmar",
                done: "Confirmado",
                status: "Confirmada",
            },
            {
                title: "Culto de miércoles",
                date: "13 de enero · 19:30",
                context: "Música, ",
                role: "Guitarra",
                action: "Confirmar",
                done: "Confirmado",
                status: "Confirmada",
            },
            {
                title: "Pedido de cambio",
                date: "Domingo 17 de enero · 19:00",
                context: "Mateus pide: ",
                role: "Recepción",
                action: "Aceptar",
                done: "Aceptado",
                status: "Cambio hecho",
            },
        ],
        sheets: [
            {
                service: "Culto Divino",
                date: "Sábado 9 de enero de 2027",
                rows: [
                    ["Alabanza", "Camila Silva"],
                    ["Piano", "Beatriz Lima"],
                    ["Sermón", "Pr. Marcos Oliveira"],
                    ["Recepción", "Mateus Souza"],
                    ["Consola de sonido", "Tiago Nunes"],
                    ["Proyección", "Sofia Almeida"],
                ],
            },
            {
                service: "Culto de miércoles",
                date: "Miércoles 13 de enero de 2027",
                rows: [
                    ["Alabanza", "André Costa"],
                    ["Guitarra", "Júlia Martins"],
                    ["Oración", "Lurdes Rocha"],
                    ["Sermón", "Paulo Dias"],
                    ["Recepción", "Helena Castro"],
                    ["Consola de sonido", "Tiago Nunes"],
                ],
            },
            {
                service: "Culto Joven",
                date: "Sábado 30 de enero de 2027",
                rows: [
                    ["Alabanza", "Júlia Martins"],
                    ["Teclado", "Beatriz Lima"],
                    ["Apertura", "Camila Silva"],
                    ["Sermón", "Rafael Mendes"],
                    ["Recepción", "Mateus Souza"],
                    ["Transmisión", "Lucas Ferreira"],
                ],
            },
        ],
    },
    assistant: {
        heading: "Pídeselo a Gabriel, el asistente virtual de la iglesia",
        lead: "Escribe a tu manera y pide varias cosas a la vez. Gabriel usa inteligencia artificial para entender el pedido, hace lo que puede en el momento y pregunta antes de lo importante.",
        facts: [
            { title: "En la pantalla y en WhatsApp", text: "Conversa dentro de Advenia o por el número de la iglesia." },
            {
                title: "Pide tu visto bueno",
                text: "Antes de publicar un turno o pedir un cambio, muestra el resumen y espera tu aprobación.",
            },
            {
                title: "Conoce tu iglesia",
                text: "Registra horarios, reglas y documentos. Responde y muestra de dónde sacó la información.",
            },
            { title: "Puede tener otro nombre", text: "Ya viene como Gabriel. Si la iglesia prefiere otro nombre, basta con cambiarlo." },
        ],
        name: "Gabriel",
        role: "Asistente de la Iglesia Esperanza Central",
        placeholder: "Escríbele a Gabriel…",
        conversations: [
            {
                caption: "Rafael, líder de Sonido y Medios, habla con Gabriel",
                exchanges: [
                    {
                        question: "¡Hola, Gabriel! Arma los turnos de sonido de enero. No pongas a Lucas el día 9 y dime si faltó alguien.",
                        opening: "¡Listo, Rafael!",
                        outcomes: [
                            { kind: "done", text: "Borrador de los cinco sábados armado" },
                            { kind: "done", text: "Lucas fuera del día 9" },
                            { kind: "note", text: "Una vacante: proyección, día 23" },
                        ],
                        closing: "Sofia y Tiago están libres el día 23.",
                    },
                    {
                        question: "Pon a Sofia el día 23, ponme en el lugar de Tiago el día 16 y publica todo.",
                        opening: "Hecho:",
                        outcomes: [
                            { kind: "done", text: "Sofia en proyección, día 23" },
                            { kind: "done", text: "Tú en la consola de sonido, día 16" },
                        ],
                        closing:
                            "Para publicar los cinco sábados necesito tu visto bueno. Cuatro personas recibirán el aviso. ¿Puedo publicar?",
                    },
                    {
                        question: "¡Sí! ¿Y quién todavía no respondió para este sábado?",
                        outcomes: [
                            { kind: "done", text: "Enero publicado" },
                            { kind: "done", text: "Equipo avisado" },
                        ],
                        closing: "Para este sábado solo falta Tiago. ¿Quieres que le envíe el aviso de nuevo?",
                    },
                    {
                        question: "Sí, por favor. ¡Gracias, Gabriel!",
                        outcomes: [{ kind: "done", text: "Aviso reenviado a Tiago" }],
                        closing: "¡Buen culto, Rafael!",
                    },
                ],
            },
            {
                caption: "Lucas, voluntario de sonido, habla con Gabriel",
                exchanges: [
                    {
                        question: "Gabriel, ¿cuándo sirvo en enero? Y marca que voy a viajar del 4 al 10.",
                        opening: "Sirves el día 9, en la consola de sonido, y el día 23, en proyección.",
                        outcomes: [{ kind: "done", text: "Viaje marcado, del 4 al 10 de enero" }],
                        closing: "El día 9 cae en tu viaje. ¿Quieres que busque a alguien para tu lugar?",
                    },
                    {
                        question: "¡Sí! Mira quién está libre, haz el pedido y confirma el día 23 por mí.",
                        outcomes: [
                            { kind: "done", text: "Día 23 confirmado" },
                            { kind: "note", text: "Tiago Nunes está libre el día 9" },
                        ],
                        closing: "¿Puedo pedirle a Tiago que tome la consola de sonido el día 9?",
                    },
                    {
                        question: "Adelante. ¿Y si no puede?",
                        outcomes: [{ kind: "done", text: "Pedido enviado a Tiago" }],
                        closing: "Recibes la respuesta apenas él decida. Si no puede, Sofia también está libre.",
                    },
                    {
                        question: "Resuelto en dos minutos. ¡Gracias!",
                        outcomes: [
                            { kind: "done", text: "Tiago aceptó" },
                            { kind: "done", text: "Turno del día 9 actualizado" },
                        ],
                        closing: "¡Buen viaje, Lucas!",
                    },
                ],
            },
            {
                caption: "Helena, de la secretaría, habla con Gabriel",
                exchanges: [
                    {
                        question:
                            "¡Buenos días, Gabriel! ¿Qué falta para el sábado? ¿Y a qué hora abre la secretaría el martes? Me lo acaban de preguntar.",
                        opening: "¡Buenos días, Helena!",
                        outcomes: [
                            { kind: "note", text: "Recepción: falta 1 persona" },
                            { kind: "note", text: "Sonido y Medios: 2 personas no respondieron" },
                            { kind: "note", text: "Martes: secretaría abierta de 14:00 a 18:00 (Horarios de la iglesia)" },
                        ],
                        closing: "¿Quieres que les reenvíe el aviso a los dos?",
                    },
                    {
                        question: "Sí. Y crea un Culto Joven el día 30, a las 19:30, con música, sonido y recepción.",
                        outcomes: [{ kind: "done", text: "Aviso reenviado a 2 personas" }],
                        closing: "Culto Joven, sábado 30 de enero, a las 19:30, con Música, Sonido y Medios y Recepción. ¿Puedo crearlo?",
                    },
                    {
                        question: "¡Sí! Arma un borrador del turno de sonido para ese día y dime quién está libre para recepción.",
                        outcomes: [
                            { kind: "done", text: "Culto Joven creado" },
                            { kind: "done", text: "Borrador de sonido armado" },
                        ],
                        closing: "Para recepción, Mateus y Camila están libres a esa hora.",
                    },
                    {
                        question: "Perfecto. ¡Me salvaste la mañana!",
                        outcomes: [],
                        closing: "¡Qué bueno! Cuando quieras publicar, solo pídelo.",
                    },
                ],
            },
        ],
    },
    knowledge: {
        heading: "Un tablero de avisos que responde preguntas",
        lead: "Guarda los horarios, las reglas y los avisos de la iglesia en un solo lugar: la base de conocimiento. Cuando alguien pregunta, Gabriel busca ahí, responde y muestra de dónde sacó la información.",
        notes: [
            { title: "Secretaría", text: "Martes y jueves, de 14:00 a 18:00.", source: "Texto" },
            { title: "Uso del salón", text: "Pedirlo con 15 días de anticipación y dejar todo limpio.", source: "Archivo PDF" },
            {
                title: "Semana de Oración",
                text: "Del 18 al 23 de enero, a las 19:30.",
                source: "Válido hasta el 23 de enero",
                highlight: true,
            },
            { title: "Bautismo", text: "Hablar con el Pr. Marcos para coordinar los estudios.", source: "Texto" },
            { title: "Agenda del distrito", text: "Encuentro de jóvenes el 6 de febrero, en Vila Nova.", source: "Página web" },
            {
                title: "Encender el sonido",
                text: "Primero la consola, después los parlantes.",
                source: "Solo para Sonido y Medios",
                highlight: true,
            },
        ],
        asks: "{name} pregunta",
        questions: [
            {
                person: "Beatriz",
                question: "Gabriel, ¿la secretaría abre el jueves?",
                answer: "¡Sí! Martes y jueves, de 14:00 a 18:00.",
                note: 0,
            },
            {
                person: "Paulo",
                question: "¿Puedo usar el salón para el cumpleaños de mi hija?",
                answer: "Puedes pedirlo con 15 días de anticipación. Al final de la fiesta hay que dejar todo limpio.",
                note: 1,
            },
            {
                person: "Helena",
                question: "¿A qué hora empieza la Semana de Oración?",
                answer: "A las 19:30, todos los días, del 18 al 23 de enero.",
                note: 2,
            },
            {
                person: "Sofia",
                question: "¿Qué enciendo primero: la consola o los parlantes?",
                answer: "Primero la consola, después los parlantes.",
                note: 5,
            },
        ],
        facts: [
            { title: "Agrega lo que quieras", text: "Escribe un texto, sube un documento o indica una página web." },
            { title: "Elige quién puede verlo", text: "Toda la iglesia, solo los líderes o un único ministerio." },
            {
                title: "El aviso vencido sale solo",
                text: "Marca hasta cuándo vale. Después de esa fecha, Gabriel deja de usarlo.",
            },
            {
                title: "Reparte el trabajo",
                text: "La secretaría cuida los horarios, el diácono cuida el salón. Si quieres, tú apruebas antes.",
            },
        ],
    },
    growing: {
        heading: "Advenia no deja de crecer",
        text: "Está en constante desarrollo, y con el tiempo llegarán nuevos recursos. Quien ya lo usa también recibe las novedades, sin pagar nada por el sistema.",
        items: [
            { title: "Aplicación para Android y iPhone", status: "En desarrollo" },
            { title: "Seguimiento de visitantes", status: "En los planes" },
            { title: "Estudios bíblicos", status: "En los planes" },
        ],
    },
    cost: {
        heading: "Advenia es un regalo. La iglesia solo cuida su casa",
        lead: "Necesita vivir en una computadora que nunca se apaga, para abrir en el celular de todos a cualquier hora. Mira qué entra en la cuenta:",
        domain: "tuiglesia.org",
        parts: {
            system: {
                title: "Advenia",
                text: "El sistema completo, para todas las personas y ministerios que tenga la iglesia.",
                price: "Gratis",
            },
            server: {
                title: "La casa",
                text: "El espacio en esa computadora, alquilado por mes. Es lo que llaman servidor.",
                price: "La iglesia paga",
                tip: "¿Alguien puede prestar uno? Entonces sale gratis.",
            },
            address: {
                title: "La dirección",
                text: "El nombre para entrar, como tuiglesia.org.",
                price: "La iglesia paga",
                tip: "¿La iglesia ya tiene una? Entonces no paga nada.",
            },
            mail: {
                title: "El correo",
                text: "Un servicio de entrega de correos, contratado para enviar las invitaciones y los recordatorios.",
                price: "La iglesia paga",
            },
            extras: { title: "WhatsApp y asistente de IA", text: "Se puede empezar sin ellos.", price: "Solo si quieren" },
        },
    },
    path: {
        heading: "¿Te gustó? Mira con quién hablar",
        lead: "No tienes que resolver todo por tu cuenta. El camino suele ser este:",
        steps: [
            {
                title: "Habla con el pastor y los ancianos",
                text: "Muéstrales esta página y cuéntales qué da más trabajo en los turnos hoy.",
            },
            {
                title: "Reúne a los líderes de la iglesia",
                text: "Decidan juntos si vale la pena usar Advenia. Ya existe una guía lista para esa conversación.",
            },
            {
                title: "Llama a alguien de TI",
                text: "Esa persona instala el sistema, lo cuida y calcula el alojamiento. ¿No tienen a nadie? Busquen una iglesia que ya use Advenia y pidan usarlo juntos.",
            },
            {
                title: "Empieza con uno o dos ministerios",
                text: "Sonido y Recepción, por ejemplo. Cuando se sientan cómodos, invita a los demás.",
            },
        ],
        copyLink: "Copiar el enlace de esta página",
        linkMessage: "Mira Advenia, un sistema gratuito para los turnos de la iglesia: {url}",
        openScript: "Abrir la guía de la conversación",
        seeRequirements: "Ver los requisitos",
        copyMessage: "Copiar un mensaje para enviar",
        requirementsMessage:
            "¡Hola! Nuestra iglesia quiere usar Advenia, un sistema gratuito de turnos. ¿Puedes ver si podemos instalarlo? Los requisitos están aquí: {url}",
        copied: "¡Copiado!",
        copyFailed: "No se pudo copiar",
    },
    questions: {
        heading: "Preguntas frecuentes",
        groups: [
            {
                title: "Sobre Advenia",
                items: [
                    {
                        question: "¿Qué significa Advenia?",
                        answer: "Viene del latín *advenire*, que quiere decir “llegar”. El nombre recuerda dos llegadas: la del visitante, que necesita ser bien recibido, y la de Cristo, que va a volver. La inspiración es Mateo 25, que habla de estar preparado, servir con los dones y recibir a quien llega.",
                    },
                    {
                        question: "¿Advenia es un sistema oficial de la Iglesia Adventista?",
                        answer: "No. Advenia es un proyecto independiente y de código abierto, creado por 7Source para servir a las iglesias adventistas locales.",
                    },
                    {
                        question: "¿Las iglesias que no son adventistas pueden usar Advenia?",
                        answer: "¡Sí! Fue creado pensando en las iglesias adventistas, pero el código es abierto y gratuito. Cada iglesia es libre de usar Advenia y hacer las adaptaciones que quiera.",
                    },
                    {
                        question: "¿Advenia se integra con algún sistema oficial de la Iglesia?",
                        answer: "No. Advenia no tiene integración con ningún sistema de la Iglesia, como el ACMS y el 7me.",
                    },
                    {
                        question: "¿Reemplaza al ACMS?",
                        answer: "¡De ninguna manera! No son competidores: cada uno cuida una parte. El ACMS sigue con la secretaría, la tesorería y el patrimonio. Advenia organiza la rutina de la iglesia local: los ministerios, los cultos y quién va a servir en cada uno.",
                    },
                ],
            },
            {
                title: "En el día a día",
                items: [
                    {
                        question: "¿Necesito saber de tecnología para usar Advenia?",
                        answer: "No. Pastores, líderes y voluntarios usan Advenia como cualquier sitio web, en el celular o en la computadora. Solo quien instala el sistema y lo cuida necesita ser de TI.",
                    },
                    {
                        question: "¿Puedo usar Advenia en el celular?",
                        answer: "Sí. Se abre en el navegador del celular, y los avisos traen un enlace para confirmar o rechazar en el momento. La aplicación para Android y iPhone está en desarrollo.",
                    },
                    {
                        question: "¿Y quien no usa internet?",
                        answer: "También entra en el turno. Registras a la persona con su teléfono, sin crear contraseña, y su nombre sale en la hoja del tablero.",
                    },
                    {
                        question: "¿Todos los ministerios tienen que empezar juntos?",
                        answer: "No. Empieza con uno o dos, como Sonido y Recepción, e invita a los demás de a poco.",
                    },
                    {
                        question: "¿Tenemos que usar WhatsApp y el asistente de IA?",
                        answer: "No. Los turnos funcionan sin ellos, con avisos por correo electrónico. Si la iglesia activa el asistente, cada persona decide si quiere conversar con él.",
                    },
                ],
            },
            {
                title: "Datos y privacidad",
                items: [
                    {
                        question: "¿Advenia sigue las leyes de protección de datos?",
                        answer: "Sí. El sistema tiene lo que estas leyes suelen pedir: aviso de privacidad, registro de la autorización de cada persona y formas de ver, corregir, descargar y eliminar los propios datos. Para los menores de edad, autoriza el responsable. La iglesia hace su parte: publica el aviso, indica quién responde por los datos y revisa las reglas de su país.",
                    },
                    {
                        question: "¿El turno queda abierto en internet?",
                        answer: "No. Solo entra quien fue invitado por la iglesia. Para el tablero, imprimes una hoja solo con los nombres y las funciones.",
                    },
                    {
                        question: "¿Los niños y adolescentes pueden entrar en el turno?",
                        answer: "Sí. La iglesia indica quién es el responsable, que recibe el pedido de autorización y una copia de los avisos.",
                    },
                    {
                        question: "¿7Source ve los datos de nuestra iglesia?",
                        answer: "No. Los datos quedan en el servidor que la iglesia elija, y 7Source no tiene acceso a él.",
                    },
                ],
            },
            {
                title: "Costo e instalación",
                items: [
                    {
                        question: "¿Advenia es gratuito?",
                        answer: "Sí. No hay mensualidad ni cobro por persona, ministerio o iglesia. La iglesia paga solo el servidor, la dirección y el envío de correos. WhatsApp y el asistente de IA son opcionales.",
                    },
                    {
                        question: "¿Puedo crear una cuenta aquí y empezar?",
                        answer: "No. Primero, alguien de TI instala Advenia para tu iglesia. Después, la iglesia invita a las personas.",
                    },
                    {
                        question: "¿Y si nadie de la iglesia sabe de TI?",
                        answer: "Busca una iglesia que ya use Advenia y pide usarlo juntos. No necesita ser de tu distrito ni de tu ciudad. Si no encuentras, invita a alguien de TI de otra iglesia para instalar el sistema y cuidarlo.",
                    },
                    {
                        question: "¿Varias iglesias pueden usar la misma instalación?",
                        answer: "Sí. Una instalación puede recibir muchas iglesias, incluso de distritos y ciudades diferentes. Pueden dividir el costo, y cada una ve solo sus personas, turnos y cultos.",
                    },
                    {
                        question: "¿Quién ayuda si algo sale mal?",
                        answer: "Para dudas sobre un turno, habla con el líder del ministerio o con quien administra Advenia en la iglesia. Si el sistema deja de funcionar, habla con el administrador de la instalación, que cuida el servidor. La documentación tiene guías para todos ellos.",
                    },
                ],
            },
        ],
    },
};
