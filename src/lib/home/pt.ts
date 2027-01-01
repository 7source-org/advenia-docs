import type { HomeContent } from "./types";

export const pt: HomeContent = {
    metadata: {
        title: "Advenia: escalas da igreja em um só lugar",
        description:
            "Monte a escala da igreja no Advenia. Ele avisa cada pessoa, recebe as respostas e mostra se ainda falta alguém. Gratuito e de código aberto.",
    },
    hero: {
        title: "Chega de resolver a escala no grupo da igreja",
        lead: "Monte a escala no Advenia. Ele avisa cada pessoa, recebe as respostas e mostra se ainda falta alguém.",
        seeFeatures: "Ver o que ele faz",
        meetAssistant: "Conhecer o assistente",
    },
    board: {
        days: [
            {
                service: "Culto Divino",
                date: "sábado, 9 de janeiro",
                team: [
                    { role: "welcome", person: "Mateus" },
                    { role: "music", person: "Camila" },
                    { role: "preaching", person: "Pr. Marcos" },
                    { role: "sound", person: "Tiago" },
                    { role: "projection", person: "Sofia" },
                ],
            },
            {
                service: "Culto de quarta-feira",
                date: "13 de janeiro",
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
                date: "17 de janeiro",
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
            welcome: "Recepção",
            music: "Música",
            preaching: "Pregação",
            sound: "Som",
            projection: "Projeção",
            prayer: "Oração",
            streaming: "Transmissão",
        },
        allConfirmed: "Todos confirmados",
        someConfirmed: "{count} de {total} confirmados",
        ready: "Escala pronta e equipe confirmada",
        sent: "Avisos enviados para a equipe",
        generating: "Gerando a escala…",
        replacement: {
            person: "Lucas",
            asked: "Tiago?",
            fine: "Tudo certo para a quarta-feira",
            declined: "Lucas: “Vou precisar trabalhar até mais tarde.”",
            requested: "Lucas pediu ao Tiago para ficar no lugar dele",
            accepted: "Tiago aceitou. A escala já está atualizada.",
        },
    },
    motion: { pause: "Pausar animações", play: "Ativar animações" },
    situations: {
        heading: "Se você monta escala, já passou por isto",
        items: [
            {
                face: "😵‍💫",
                title: "Qual é a escala certa?",
                text: "“Escala_final”, “Escala_final_2” e “Agora_vai”. Cada irmão salvou uma diferente.",
            },
            {
                face: "🤨",
                title: "O joinha misterioso",
                text: "Você perguntou quem pode servir. Vieram três joinhas e uma figurinha. Isso é sim ou não?",
            },
            {
                face: "😱",
                title: "A viagem surpresa",
                text: "“Esqueci de avisar, já estou na estrada.” Mensagem recebida na sexta-feira.",
            },
            {
                face: "🤯",
                title: "Uma Camila, dois lugares",
                text: "Ela está na Recepção e no Louvor, no mesmo horário. É muito dedicada, mas é uma só.",
            },
            {
                face: "🤦",
                title: "“Ninguém me avisou”",
                text: "Avisou, sim. Na terça, no grupo, entre 84 mensagens e um vídeo de bom-dia.",
            },
            {
                face: "🥵",
                title: "O Lucas de novo no som",
                text: "Só ele sabe qual botão não pode apertar. Por isso, nunca mais teve folga.",
            },
            {
                face: "🫠",
                title: "A planilha secreta",
                text: "Tem célula verde, azul e listrada. Só o Rafael entende, e ele está de férias.",
            },
            {
                face: "😩",
                title: "O líder faz-tudo",
                text: "Faltou gente. Você abriu a porta, ligou o som e ainda buscou a água do pregador.",
            },
        ],
        groups: [
            {
                name: "Grupo da Música",
                members: "23 participantes",
                messages: [
                    { from: "Beatriz", text: "Pessoal, segue a escala de janeiro 🙏" },
                    { from: "Camila", text: "👍" },
                    { from: "André", text: "👍" },
                    { from: "Júlia", text: "Essa é a nova ou a antiga?" },
                    { text: "A nova. Ignorem a de ontem." },
                    { from: "André", text: "Gente, sábado eu não consigo ir" },
                    { text: "André, você tinha mandado joinha…" },
                    { from: "André", text: "Era pra dizer que eu vi 😅" },
                    { from: "Camila", text: "Bom dia, grupo! Quando é a minha vez?" },
                ],
            },
            {
                name: "Sonoplastia Igreja Central",
                members: "12 participantes",
                messages: [
                    { from: "Tiago", text: "Quem fica no som neste sábado?" },
                    { from: "Sofia", text: "Eu achei que era o Lucas" },
                    { from: "Lucas", text: "Eu achei que era a Sofia 😳" },
                    { text: "Gente, está na planilha" },
                    { from: "Tiago", text: "Qual planilha?" },
                    { text: "A que eu mandei em novembro 😅" },
                    { from: "Lucas", text: "Troquei de celular, perdi tudo" },
                    { from: "Sofia", text: "Alguém sabe a senha do computador do som?" },
                    { from: "Tiago", text: "🙈" },
                ],
            },
            {
                name: "Recepção da Igreja",
                members: "31 participantes",
                messages: [
                    { text: "Quem pode ficar na porta quarta-feira?" },
                    { from: "Mateus", text: "👀" },
                    { from: "Helena", text: "Depende. Que horas?" },
                    { text: "Às 19h30, como toda quarta 😅" },
                    { from: "Mateus", text: "Amém, irmãos! 🙏" },
                    { text: "Isso é um sim, Mateus?" },
                    { from: "Paulo", text: "Receita de bolo de banana 🍌👇" },
                    { from: "Paulo", text: "Desculpa, grupo errado!" },
                    { text: "Tudo bem, gente. Eu fico na porta…" },
                ],
            },
        ],
    },
    steps: {
        heading: "No Advenia, são cinco passos",
        items: [
            {
                title: "Cadastre os ministérios",
                text: "Som, Música, Recepção e outros já vêm em uma lista pronta. Escolha os da sua igreja e diga quem lidera cada um.",
            },
            {
                title: "Cadastre os cultos",
                text: "Diga o dia, o horário e quantas pessoas cada ministério precisa. O culto semanal só é cadastrado uma vez.",
            },
            {
                title: "Escolha quem vai servir",
                text: "Monte você mesmo ou peça uma sugestão. Se alguém já estiver em outro ministério ou for viajar, aparece um alerta.",
            },
            {
                title: "Publique e receba as respostas",
                text: "Cada pessoa é avisada e toca em Confirmar ou Recusar. Você vê tudo em um lugar só.",
            },
            {
                title: "Alguém não pode? Eles trocam entre si",
                text: "Lucas pede, Tiago aceita, a escala se atualiza. Você só recebe a notícia boa.",
            },
        ],
        pictures: {
            leader: "Líder: {name}",
            ministries: ["Som e Mídia", "Música", "Recepção"],
            service: "Culto Divino",
            serviceTime: "Todo sábado · 10:45",
            month: "Janeiro",
            generate: "Gerar escalas",
            suggestions: [
                ["Tiago Nunes", "Sábado, 9"],
                ["Sofia Almeida", "Sábado, 16"],
            ],
            notice: "Lucas, você está na escala",
            noticeDetail: "Mesa de som · sábado, 9 de janeiro",
            confirm: "Confirmar",
            confirmed: "Confirmado",
            decline: "Recusar",
            swapped: "Tiago fica no lugar do Lucas",
            updated: "Escala atualizada",
        },
    },
    features: {
        heading: "Um sistema que ajuda todo mundo",
        leaders: "Para quem monta a escala",
        volunteers: "Para quem vai servir",
        administrators: "Para quem cuida da igreja",
        items: {
            generate: {
                title: "Ele monta a escala do mês por você",
                text: "Clique em “Gerar escalas”. O Advenia sugere os nomes, pula quem avisou que não pode e chama primeiro quem serviu menos. Você revisa e muda o que quiser.",
            },
            conflict: {
                title: "Avisa quando alguém está em dois lugares",
                text: "Ele compara todos os ministérios e mostra o choque antes de você publicar.",
            },
            weekly: {
                title: "O culto de todo sábado se repete sozinho",
                text: "Cadastre uma vez. Programas especiais entram à parte.",
            },
            ready: {
                title: "Os ministérios já vêm prontos",
                text: "Escolha na lista os que sua igreja tem ou crie outros.",
            },
            pending: {
                title: "Mostra o que falta nas próximas semanas",
                text: "Vagas abertas e pessoas sem resposta aparecem na tela inicial do líder.",
            },
            load: {
                title: "Mostra quem está servindo demais",
                text: "Compare as pessoas, descubra quem quase não foi chamado e baixe em PDF ou Excel.",
            },
            message: {
                title: "Leva o seu recado junto",
                text: "Horário de chegada, cor da roupa, ensaio: o recado vai nos avisos e nos lembretes do ministério.",
            },
            reminders: {
                title: "Lembra a equipe no seu lugar",
                text: "Você escolhe até três lembretes antes do culto, e o Advenia envia sozinho.",
            },
            leaders: {
                title: "Deixa você dividir a liderança",
                text: "Cada ministério pode ter mais de um líder. Você também tem direito a férias.",
            },
            deadline: {
                title: "Dá um prazo para responder",
                text: "A igreja define até quando confirmar. Quem não respondeu recebe um lembrete na véspera do prazo.",
            },
            confirm: {
                title: "Confirmar leva um toque",
                text: "O aviso chega com o botão Confirmar. A pessoa responde pelo link, sem precisar lembrar a senha.",
            },
            swap: {
                title: "A troca se resolve entre os colegas",
                text: "Quem não pode ir pede a outro. Se ele aceitar, a escala muda na hora e você recebe o aviso.",
            },
            away: {
                title: "Cada um avisa quando vai viajar",
                text: "Férias, plantão, aula toda quarta: a pessoa marca e você vê antes de escalar.",
            },
            history: {
                title: "Cada pessoa vê quando serviu e quando serve",
                text: "Fim da pergunta “irmão, quando é a minha vez?”.",
            },
            whatsapp: {
                title: "Funciona também no WhatsApp",
                text: "Se a igreja ligar o assistente no WhatsApp, basta responder “Confirmo” ao aviso.",
            },
            privacy: {
                title: "Protege os dados dos irmãos",
                text: "A escala não fica aberta na internet, e cada pessoa controla os próprios dados.",
            },
            overview: {
                title: "O sábado inteiro em uma tela",
                text: "Todos os ministérios lado a lado, para o pastor e os anciãos verem de uma vez.",
            },
            noticeBoard: {
                title: "Imprime a folha do mural",
                text: "Uma folha A4 pronta, por culto ou com o mês inteiro do ministério.",
            },
            churches: {
                title: "Serve para o distrito inteiro",
                text: "Várias igrejas no mesmo sistema, cada uma com seus dados separados.",
            },
            minors: {
                title: "Cuida de quem é menor de idade",
                text: "O responsável autoriza e recebe uma cópia dos avisos.",
            },
            guests: {
                title: "Tem lugar para o visitante",
                text: "O pregador ou músico convidado entra na escala, mesmo sem ser da sua igreja.",
            },
            offline: {
                title: "Inclui quem não usa o sistema",
                text: "A Dona Lurdes não quer saber de senha? Você a coloca na escala, e o nome dela sai na folha do mural.",
            },
            languages: {
                title: "Fala três línguas",
                text: "Cada pessoa usa em português, inglês ou espanhol.",
            },
            export: {
                title: "Os dados são da sua igreja",
                text: "Se um dia a igreja mudar de servidor, leva tudo em um arquivo protegido por senha.",
            },
            audit: {
                title: "Registra quem mudou o quê",
                text: "As mudanças importantes ficam guardadas, com o nome e a data.",
            },
            law: {
                title: "Está em conformidade com a LGPD",
                text: "Aviso de privacidade, autorização de cada pessoa e exclusão dos dados, como a lei pede.",
            },
        },
        published: "Publicada",
        statuses: { confirmed: "Confirmada", declined: "Recusada", pending: "Pendente" },
        waiting: "Aguarda resposta",
        decline: "Recusar",
        church: "Igreja Esperança Central",
        responses: [
            {
                ministry: "Som e Mídia",
                service: "Culto Divino · sábado, 9 de janeiro",
                people: [
                    { name: "Sofia Almeida", role: "Projeção", status: "confirmed" },
                    { name: "Lucas Ferreira", role: "Mesa de som", status: "declined" },
                    { name: "Rafael Mendes", role: "Transmissão", status: "confirmed" },
                ],
            },
            {
                ministry: "Música",
                service: "Culto de quarta-feira, 13 de janeiro",
                people: [
                    { name: "Camila Silva", role: "Louvor", status: "confirmed" },
                    { name: "Beatriz Lima", role: "Piano", status: "confirmed" },
                    { name: "André Costa", role: "Violão", status: "confirmed" },
                ],
            },
            {
                ministry: "Pregação",
                service: "Culto de domingo, 17 de janeiro",
                people: [
                    { name: "Marcos Oliveira", role: "Pregação", status: "confirmed" },
                    { name: "Lurdes Rocha", role: "Oração", status: "confirmed" },
                    { name: "Paulo Dias", role: "Leitura da Bíblia", status: "pending" },
                ],
            },
        ],
        requests: [
            {
                title: "Culto Divino",
                date: "Sábado, 9 de janeiro · 10:45",
                context: "Som e Mídia, ",
                role: "Mesa de som",
                action: "Confirmar",
                done: "Confirmado",
                status: "Confirmada",
            },
            {
                title: "Culto de quarta-feira",
                date: "13 de janeiro · 19:30",
                context: "Música, ",
                role: "Violão",
                action: "Confirmar",
                done: "Confirmado",
                status: "Confirmada",
            },
            {
                title: "Pedido de troca",
                date: "Domingo, 17 de janeiro · 19:00",
                context: "Mateus pede: ",
                role: "Recepção",
                action: "Aceitar",
                done: "Aceito",
                status: "Troca feita",
            },
        ],
        sheets: [
            {
                service: "Culto Divino",
                date: "Sábado, 9 de janeiro de 2027",
                rows: [
                    ["Louvor", "Camila Silva"],
                    ["Piano", "Beatriz Lima"],
                    ["Pregação", "Pr. Marcos Oliveira"],
                    ["Recepção", "Mateus Souza"],
                    ["Mesa de som", "Tiago Nunes"],
                    ["Projeção", "Sofia Almeida"],
                ],
            },
            {
                service: "Culto de quarta-feira",
                date: "Quarta-feira, 13 de janeiro de 2027",
                rows: [
                    ["Louvor", "André Costa"],
                    ["Violão", "Júlia Martins"],
                    ["Oração", "Lurdes Rocha"],
                    ["Pregação", "Paulo Dias"],
                    ["Recepção", "Helena Castro"],
                    ["Mesa de som", "Tiago Nunes"],
                ],
            },
            {
                service: "Culto Jovem",
                date: "Sábado, 30 de janeiro de 2027",
                rows: [
                    ["Louvor", "Júlia Martins"],
                    ["Teclado", "Beatriz Lima"],
                    ["Abertura", "Camila Silva"],
                    ["Pregação", "Rafael Mendes"],
                    ["Recepção", "Mateus Souza"],
                    ["Transmissão", "Lucas Ferreira"],
                ],
            },
        ],
    },
    assistant: {
        heading: "Peça ao Gabriel, o assistente virtual da igreja",
        lead: "Escreva do seu jeito e peça várias coisas de uma vez. O Gabriel usa inteligência artificial para entender o pedido, faz o que pode na hora e pergunta antes do que é importante.",
        facts: [
            { title: "Na tela e no WhatsApp", text: "Converse dentro do Advenia ou pelo número da igreja." },
            {
                title: "Pede o seu ok",
                text: "Antes de publicar uma escala ou pedir uma troca, ele mostra o resumo e espera a sua aprovação.",
            },
            {
                title: "Conhece a sua igreja",
                text: "Cadastre horários, regras e documentos. Ele responde e mostra de onde tirou a informação.",
            },
            { title: "Pode ter outro nome", text: "Ele já vem como Gabriel. Se a igreja preferir outro nome, é só trocar." },
        ],
        name: "Gabriel",
        role: "Assistente da Igreja Esperança Central",
        placeholder: "Escreva para o Gabriel…",
        conversations: [
            {
                caption: "Rafael, líder do Som e Mídia, fala com o Gabriel",
                exchanges: [
                    {
                        question: "Oi, Gabriel! Monta a escala de janeiro do som. Não coloca o Lucas no dia 9 e me diz se faltou alguém.",
                        opening: "Pronto, Rafael!",
                        outcomes: [
                            { kind: "done", text: "Rascunho dos cinco sábados montado" },
                            { kind: "done", text: "Lucas fora do dia 9" },
                            { kind: "note", text: "Uma vaga aberta: projeção, dia 23" },
                        ],
                        closing: "A Sofia e o Tiago estão livres no dia 23.",
                    },
                    {
                        question: "Coloca a Sofia no dia 23, me põe no lugar do Tiago no dia 16 e publica tudo.",
                        opening: "Feito:",
                        outcomes: [
                            { kind: "done", text: "Sofia na projeção, dia 23" },
                            { kind: "done", text: "Você na mesa de som, dia 16" },
                        ],
                        closing: "Para publicar os cinco sábados, preciso do seu ok. Quatro pessoas serão avisadas. Posso publicar?",
                    },
                    {
                        question: "Pode! E quem ainda não respondeu para este sábado?",
                        outcomes: [
                            { kind: "done", text: "Janeiro publicado" },
                            { kind: "done", text: "Equipe avisada" },
                        ],
                        closing: "Para este sábado, só falta o Tiago. Quer que eu mande o aviso de novo?",
                    },
                    {
                        question: "Quero. Valeu, Gabriel!",
                        outcomes: [{ kind: "done", text: "Aviso reenviado ao Tiago" }],
                        closing: "Bom culto, Rafael!",
                    },
                ],
            },
            {
                caption: "Lucas, voluntário do som, fala com o Gabriel",
                exchanges: [
                    {
                        question: "Gabriel, quando eu sirvo em janeiro? E já marca aí que vou viajar do dia 4 ao dia 10.",
                        opening: "Você serve no dia 9, na mesa de som, e no dia 23, na projeção.",
                        outcomes: [{ kind: "done", text: "Viagem marcada, de 4 a 10 de janeiro" }],
                        closing: "O dia 9 cai na sua viagem. Quer que eu procure alguém para o seu lugar?",
                    },
                    {
                        question: "Quero! Vê quem está livre, faz o pedido e já confirma o dia 23 para mim.",
                        outcomes: [
                            { kind: "done", text: "Dia 23 confirmado" },
                            { kind: "note", text: "Tiago Nunes está livre no dia 9" },
                        ],
                        closing: "Posso enviar ao Tiago o pedido para ficar na mesa de som no dia 9?",
                    },
                    {
                        question: "Pode mandar. E se ele não puder?",
                        outcomes: [{ kind: "done", text: "Pedido enviado ao Tiago" }],
                        closing: "Você recebe a resposta assim que ele decidir. Se ele não puder, a Sofia também está livre.",
                    },
                    {
                        question: "Resolvido em dois minutos. Obrigado!",
                        outcomes: [
                            { kind: "done", text: "Tiago aceitou" },
                            { kind: "done", text: "Escala do dia 9 atualizada" },
                        ],
                        closing: "Boa viagem, Lucas!",
                    },
                ],
            },
            {
                caption: "Helena, da secretaria, fala com o Gabriel",
                exchanges: [
                    {
                        question:
                            "Bom dia, Gabriel! O que está faltando para sábado? E que horas a secretaria abre na terça? Me perguntaram aqui.",
                        opening: "Bom dia, Helena!",
                        outcomes: [
                            { kind: "note", text: "Recepção: falta 1 pessoa" },
                            { kind: "note", text: "Som e Mídia: 2 pessoas não responderam" },
                            { kind: "note", text: "Terça: secretaria aberta das 14h às 18h (Horários da igreja)" },
                        ],
                        closing: "Quer que eu reenvie o aviso para os dois?",
                    },
                    {
                        question: "Reenvia. E cria um Culto Jovem no dia 30, às 19h30, com música, som e recepção.",
                        outcomes: [{ kind: "done", text: "Aviso reenviado para 2 pessoas" }],
                        closing: "Culto Jovem, sábado, 30 de janeiro, às 19h30, com Música, Som e Mídia e Recepção. Posso criar?",
                    },
                    {
                        question: "Pode! Já monta um rascunho da escala do som para esse dia e me diz quem está livre para a recepção.",
                        outcomes: [
                            { kind: "done", text: "Culto Jovem criado" },
                            { kind: "done", text: "Rascunho do som montado" },
                        ],
                        closing: "Para a recepção, Mateus e Camila estão livres nesse horário.",
                    },
                    {
                        question: "Perfeito. Já ganhei a manhã!",
                        outcomes: [],
                        closing: "Que bom! Quando quiser publicar, é só pedir.",
                    },
                ],
            },
        ],
    },
    knowledge: {
        heading: "Um quadro de avisos que responde às perguntas",
        lead: "Guarde os horários, as regras e os avisos da igreja em um lugar só: a base de conhecimento. Quando alguém pergunta, o Gabriel procura ali, responde e mostra de onde tirou a informação.",
        notes: [
            { title: "Secretaria", text: "Terças e quintas, das 14h às 18h.", source: "Texto" },
            { title: "Uso do salão", text: "Pedir com 15 dias de antecedência e deixar tudo limpo.", source: "Arquivo PDF" },
            {
                title: "Semana de Oração",
                text: "De 18 a 23 de janeiro, às 19h30.",
                source: "Vale até 23 de janeiro",
                highlight: true,
            },
            { title: "Batismo", text: "Falar com o Pr. Marcos para combinar os estudos.", source: "Texto" },
            {
                title: "Agenda do distrito",
                text: "Encontro de jovens em 6 de fevereiro, na Vila Nova.",
                source: "Página da internet",
            },
            { title: "Ligar o som", text: "Primeiro a mesa, depois as caixas.", source: "Só para Som e Mídia", highlight: true },
        ],
        asks: "{name} pergunta",
        questions: [
            {
                person: "Beatriz",
                question: "Gabriel, a secretaria abre na quinta?",
                answer: "Abre, sim! Terças e quintas, das 14h às 18h.",
                note: 0,
            },
            {
                person: "Paulo",
                question: "Posso usar o salão no aniversário da minha filha?",
                answer: "Pode pedir, com 15 dias de antecedência. No fim da festa, é preciso deixar tudo limpo.",
                note: 1,
            },
            {
                person: "Helena",
                question: "Que horas começa a Semana de Oração?",
                answer: "Às 19h30, todos os dias, de 18 a 23 de janeiro.",
                note: 2,
            },
            {
                person: "Sofia",
                question: "O que eu ligo primeiro: a mesa ou as caixas?",
                answer: "Primeiro a mesa, depois as caixas.",
                note: 5,
            },
        ],
        facts: [
            {
                title: "Coloque o que quiser",
                text: "Escreva um texto, envie um documento ou indique uma página da internet.",
            },
            { title: "Escolha quem pode ver", text: "Toda a igreja, só os líderes ou apenas um ministério." },
            {
                title: "O aviso vencido sai sozinho",
                text: "Marque até quando ele vale. Depois dessa data, o Gabriel não o usa mais.",
            },
            {
                title: "Divida o trabalho",
                text: "A secretaria cuida dos horários, o diácono cuida do salão. Se quiser, você aprova antes.",
            },
        ],
    },
    growing: {
        heading: "O Advenia não para de crescer",
        text: "Ele está em constante desenvolvimento, e novos recursos vão chegar com o tempo. Quem já usa também recebe as novidades, sem pagar nada pelo sistema.",
        items: [
            { title: "Aplicativo para Android e iPhone", status: "Em desenvolvimento" },
            { title: "Acompanhamento de visitantes", status: "Nos planos" },
            { title: "Estudos bíblicos", status: "Nos planos" },
        ],
    },
    cost: {
        heading: "O Advenia é um presente. A igreja só cuida da casa dele",
        lead: "Ele precisa morar em um computador que nunca desliga, para abrir no celular de todos a qualquer hora. Veja o que entra na conta:",
        domain: "suaigreja.org",
        parts: {
            system: {
                title: "O Advenia",
                text: "O sistema inteiro, para quantas pessoas e ministérios a igreja tiver.",
                price: "De graça",
            },
            server: {
                title: "A casa",
                text: "O espaço nesse computador, alugado por mês. É o que chamam de servidor.",
                price: "A igreja paga",
                tip: "Alguém pode emprestar? Então sai de graça.",
            },
            address: {
                title: "O endereço",
                text: "O nome para acessar, como suaigreja.org.",
                price: "A igreja paga",
                tip: "A igreja já tem um? Então não paga nada.",
            },
            mail: {
                title: "O correio",
                text: "Um serviço de entrega de e\u2011mails, contratado para enviar os convites e lembretes.",
                price: "A igreja paga",
            },
            extras: { title: "WhatsApp e assistente de IA", text: "Dá para começar sem eles.", price: "Só se quiser" },
        },
    },
    path: {
        heading: "Gostou? Veja com quem falar",
        lead: "Você não precisa resolver tudo sozinho. O caminho costuma ser este:",
        steps: [
            {
                title: "Fale com o pastor e os anciãos",
                text: "Mostre esta página e conte o que mais dá trabalho na escala hoje.",
            },
            {
                title: "Reúna os líderes da igreja",
                text: "Decidam juntos se vale a pena usar o Advenia. Já existe um roteiro pronto para essa conversa.",
            },
            {
                title: "Chame alguém de TI",
                text: "Essa pessoa instala o sistema, cuida dele e calcula a hospedagem. Não tem ninguém? Procure uma igreja que já usa o Advenia e peça para usar junto.",
            },
            {
                title: "Comece com um ou dois ministérios",
                text: "Som e Recepção, por exemplo. Quando eles estiverem à vontade, convide os outros.",
            },
        ],
        copyLink: "Copiar o link desta página",
        linkMessage: "Veja o Advenia, um sistema gratuito para as escalas da igreja: {url}",
        openScript: "Abrir o roteiro da conversa",
        seeRequirements: "Ver os requisitos",
        copyMessage: "Copiar mensagem para enviar",
        requirementsMessage:
            "Oi! Nossa igreja quer usar o Advenia, um sistema gratuito de escalas. Você pode ver se conseguimos instalar? Os requisitos estão aqui: {url}",
        copied: "Copiado!",
        copyFailed: "Não foi possível copiar",
    },
    questions: {
        heading: "Perguntas frequentes",
        groups: [
            {
                title: "Sobre o Advenia",
                items: [
                    {
                        question: "O que significa Advenia?",
                        answer: "Vem do latim *advenire*, que quer dizer “chegar”. O nome lembra duas chegadas: a do visitante, que precisa ser bem recebido, e a de Cristo, que vai voltar. A inspiração é Mateus 25, que fala de estar preparado, servir com os seus dons e acolher quem chega.",
                    },
                    {
                        question: "O Advenia é um sistema oficial da Igreja Adventista?",
                        answer: "Não. O Advenia é um projeto independente e de código aberto, criado pela 7Source para servir às igrejas adventistas locais.",
                    },
                    {
                        question: "Igrejas que não são adventistas podem usar o Advenia?",
                        answer: "Podem! Ele foi criado pensando nas igrejas adventistas, mas o código é aberto e gratuito. Cada igreja é livre para usar o Advenia e fazer as adaptações que quiser.",
                    },
                    {
                        question: "O Advenia se integra com algum sistema oficial da Igreja?",
                        answer: "Não. O Advenia não tem integração com nenhum sistema da Igreja, como o ACMS e o 7me.",
                    },
                    {
                        question: "Ele substitui o ACMS?",
                        answer: "De maneira alguma! Os dois não são concorrentes: cada um cuida de uma parte. O ACMS continua com a secretaria, a tesouraria e o patrimônio. O Advenia organiza a rotina da igreja local: os ministérios, os cultos e quem vai servir em cada um.",
                    },
                ],
            },
            {
                title: "No dia a dia",
                items: [
                    {
                        question: "Preciso entender de tecnologia para usar o Advenia?",
                        answer: "Não. Pastores, líderes e voluntários usam o Advenia como qualquer site, no celular ou no computador. Só quem instala o sistema e cuida dele precisa ser de TI.",
                    },
                    {
                        question: "Posso usar o Advenia pelo celular?",
                        answer: "Sim. Ele abre no navegador do celular, e os avisos trazem um link para confirmar ou recusar na hora. O aplicativo para Android e iPhone está em desenvolvimento.",
                    },
                    {
                        question: "E quem não usa internet?",
                        answer: "Também entra na escala. Você cadastra a pessoa com o telefone, sem criar senha, e o nome dela sai na folha do mural.",
                    },
                    {
                        question: "Todos os ministérios precisam começar juntos?",
                        answer: "Não. Comece com um ou dois, como Som e Recepção, e convide os outros aos poucos.",
                    },
                    {
                        question: "Precisamos usar o WhatsApp e o assistente de IA?",
                        answer: "Não. A escala funciona sem os dois, com avisos por e-mail. Se a igreja ligar o assistente, cada pessoa ainda decide se quer conversar com ele.",
                    },
                ],
            },
            {
                title: "Dados e privacidade",
                items: [
                    {
                        question: "O Advenia está em conformidade com a LGPD?",
                        answer: "Sim. O sistema atende aos requisitos da lei: tem aviso de privacidade, pede e guarda a autorização de cada pessoa e permite ver, corrigir, baixar e apagar os próprios dados. Para menores de idade, quem autoriza é o responsável. A igreja faz a parte dela: publica o aviso e indica quem responde pelos dados.",
                    },
                    {
                        question: "A escala fica aberta na internet?",
                        answer: "Não. Só entra quem a igreja convidou. Para o mural, você imprime uma folha apenas com os nomes e as funções.",
                    },
                    {
                        question: "Crianças e adolescentes podem entrar na escala?",
                        answer: "Podem. A igreja informa quem é o responsável, que recebe o pedido de autorização e uma cópia dos avisos.",
                    },
                    {
                        question: "A 7Source vê os dados da nossa igreja?",
                        answer: "Não. Os dados ficam no servidor que a igreja escolher, e a 7Source não tem acesso a ele.",
                    },
                ],
            },
            {
                title: "Custo e instalação",
                items: [
                    {
                        question: "O Advenia é gratuito?",
                        answer: "Sim. Não há mensalidade nem cobrança por pessoa, ministério ou igreja. A igreja paga só o servidor, o endereço e o envio de e-mails. WhatsApp e assistente de IA são opcionais.",
                    },
                    {
                        question: "Posso criar uma conta aqui e começar?",
                        answer: "Não. Primeiro, alguém de TI instala o Advenia para a sua igreja. Depois, a igreja convida as pessoas.",
                    },
                    {
                        question: "E se ninguém da igreja entende de TI?",
                        answer: "Procure uma igreja que já usa o Advenia e peça para usar junto. Ela não precisa ser do seu distrito nem da sua cidade. Se não encontrar, convide alguém de TI de outra igreja para instalar o sistema e cuidar dele.",
                    },
                    {
                        question: "Várias igrejas podem usar a mesma instalação?",
                        answer: "Sim. Uma instalação pode receber muitas igrejas, mesmo de distritos e cidades diferentes. Elas podem dividir o custo, e cada uma vê apenas as suas pessoas, escalas e cultos.",
                    },
                    {
                        question: "Quem ajuda se algo der errado?",
                        answer: "Para dúvidas de escala, fale com o líder do ministério ou com quem administra o Advenia na igreja. Se o sistema sair do ar, fale com o administrador da instalação, que é quem cuida do servidor. A documentação tem guias para todos eles.",
                    },
                ],
            },
        ],
    },
};
