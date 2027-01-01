import type { HomeContent } from "./types";

export const en: HomeContent = {
    metadata: {
        title: "Advenia: your church schedules in one place",
        description:
            "Build the church schedule in Advenia. It notifies each person, collects the replies and shows if anyone is still missing. Free and open source.",
    },
    hero: {
        title: "No more sorting out the schedule in the church group chat",
        lead: "Build the schedule in Advenia. It notifies each person, collects the replies and shows if anyone is still missing.",
        seeFeatures: "See what it does",
        meetAssistant: "Meet the assistant",
    },
    board: {
        days: [
            {
                service: "Divine Worship",
                date: "Saturday, January 9",
                team: [
                    { role: "welcome", person: "Mateus" },
                    { role: "music", person: "Camila" },
                    { role: "preaching", person: "Pastor Marcos" },
                    { role: "sound", person: "Tiago" },
                    { role: "projection", person: "Sofia" },
                ],
            },
            {
                service: "Wednesday service",
                date: "January 13",
                team: [
                    { role: "welcome", person: "Helena" },
                    { role: "music", person: "André" },
                    { role: "prayer", person: "Lurdes" },
                    { role: "preaching", person: "Paulo" },
                    { role: "sound", person: "Tiago" },
                ],
            },
            {
                service: "Sunday service",
                date: "January 17",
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
            welcome: "Welcome",
            music: "Music",
            preaching: "Preaching",
            sound: "Sound",
            projection: "Projection",
            prayer: "Prayer",
            streaming: "Streaming",
        },
        allConfirmed: "Everyone confirmed",
        someConfirmed: "{count} of {total} confirmed",
        ready: "Schedule ready and team confirmed",
        sent: "Notices sent to the team",
        generating: "Generating the schedule…",
        replacement: {
            person: "Lucas",
            asked: "Tiago?",
            fine: "All set for Wednesday",
            declined: "Lucas: “I have to work late that day.”",
            requested: "Lucas asked Tiago to take his place",
            accepted: "Tiago accepted. The schedule is already updated.",
        },
    },
    motion: { pause: "Pause animations", play: "Play animations" },
    situations: {
        heading: "If you build the schedule, you have been through this",
        items: [
            {
                face: "😵‍💫",
                title: "Which schedule is the right one?",
                text: "“Schedule_final”, “Schedule_final_2” and “This_is_it”. Everyone saved a different one.",
            },
            {
                face: "🤨",
                title: "The mysterious thumbs-up",
                text: "You asked who can serve. You got three thumbs-up and a sticker. Is that a yes or a no?",
            },
            {
                face: "😱",
                title: "The surprise trip",
                text: "“Forgot to tell you, I’m already on the road.” Message received on Friday.",
            },
            {
                face: "🤯",
                title: "One Camila, two places",
                text: "She is at the door and in the choir at the same time. She is very committed, but there is only one of her.",
            },
            {
                face: "🤦",
                title: "“Nobody told me”",
                text: "You did. On Tuesday, in the group, between 84 messages and a good-morning video.",
            },
            {
                face: "🥵",
                title: "Lucas on sound, again",
                text: "Only he knows which button must never be pressed. That is why he never gets a day off.",
            },
            {
                face: "🫠",
                title: "The secret spreadsheet",
                text: "It has green cells, blue cells and striped cells. Only Rafael understands it, and he is on vacation.",
            },
            {
                face: "😩",
                title: "The leader who does it all",
                text: "People were missing. You opened the door, turned on the sound and even got the preacher’s water.",
            },
        ],
        groups: [
            {
                name: "Music group",
                members: "23 participants",
                messages: [
                    { from: "Beatriz", text: "Hi all, here is the January schedule 🙏" },
                    { from: "Camila", text: "👍" },
                    { from: "André", text: "👍" },
                    { from: "Júlia", text: "Is this the new one or the old one?" },
                    { text: "The new one. Ignore yesterday’s." },
                    { from: "André", text: "Folks, I can’t make it on Sabbath" },
                    { text: "André, you sent a thumbs-up…" },
                    { from: "André", text: "That meant I had seen it 😅" },
                    { from: "Camila", text: "Good morning! When is my turn?" },
                ],
            },
            {
                name: "Central Church sound team",
                members: "12 participants",
                messages: [
                    { from: "Tiago", text: "Who is on sound this Sabbath?" },
                    { from: "Sofia", text: "I thought it was Lucas" },
                    { from: "Lucas", text: "I thought it was Sofia 😳" },
                    { text: "Folks, it’s in the spreadsheet" },
                    { from: "Tiago", text: "Which spreadsheet?" },
                    { text: "The one I sent in November 😅" },
                    { from: "Lucas", text: "I changed phones and lost everything" },
                    { from: "Sofia", text: "Does anyone know the sound computer password?" },
                    { from: "Tiago", text: "🙈" },
                ],
            },
            {
                name: "Church welcome team",
                members: "31 participants",
                messages: [
                    { text: "Who can be at the door on Wednesday?" },
                    { from: "Mateus", text: "👀" },
                    { from: "Helena", text: "Depends. What time?" },
                    { text: "At 7:30 PM, like every Wednesday 😅" },
                    { from: "Mateus", text: "Amen, everyone! 🙏" },
                    { text: "Is that a yes, Mateus?" },
                    { from: "Paulo", text: "Banana bread recipe 🍌👇" },
                    { from: "Paulo", text: "Sorry, wrong group!" },
                    { text: "All right. I’ll take the door…" },
                ],
            },
        ],
    },
    steps: {
        heading: "With Advenia, it takes five steps",
        items: [
            {
                title: "Add the ministries",
                text: "Sound, Music, Welcome and others come in a ready-made list. Pick the ones your church has and say who leads each one.",
            },
            {
                title: "Add the services",
                text: "Set the day, the time and how many people each ministry needs. You add the weekly service only once.",
            },
            {
                title: "Choose who will serve",
                text: "Do it yourself or ask for a suggestion. If someone is already in another ministry or will be away, you see a warning.",
            },
            {
                title: "Publish and get the replies",
                text: "Each person is notified and taps Confirm or Decline. You see everything in one place.",
            },
            {
                title: "Someone can’t come? They swap",
                text: "Lucas asks, Tiago accepts and the schedule updates itself. You only get the good news.",
            },
        ],
        pictures: {
            leader: "Leader: {name}",
            ministries: ["Sound & Media", "Music", "Welcome"],
            service: "Divine Worship",
            serviceTime: "Every Sabbath · 10:45 AM",
            month: "January",
            generate: "Auto-fill",
            suggestions: [
                ["Tiago Nunes", "Saturday, 9"],
                ["Sofia Almeida", "Saturday, 16"],
            ],
            notice: "Lucas, you are on the schedule",
            noticeDetail: "Audio desk · Saturday, January 9",
            confirm: "Confirm",
            confirmed: "Confirmed",
            decline: "Decline",
            swapped: "Tiago takes Lucas’s place",
            updated: "Schedule updated",
        },
    },
    features: {
        heading: "One system that helps everyone",
        leaders: "For those who build the schedule",
        volunteers: "For those who serve",
        administrators: "For those who look after the church",
        items: {
            generate: {
                title: "It builds the month’s schedule for you",
                text: "Click “Auto-fill”. Advenia suggests names, skips anyone who said they can’t and calls first those who served least. You review it and change whatever you like.",
            },
            conflict: {
                title: "Warns you when someone is in two places",
                text: "It compares every ministry and shows the clash before you publish.",
            },
            weekly: {
                title: "The weekly service repeats by itself",
                text: "Add it once. Special programs are added separately.",
            },
            ready: {
                title: "The ministries are already there",
                text: "Pick the ones your church has from the list, or create others.",
            },
            pending: {
                title: "Shows what is missing in the coming weeks",
                text: "Open spots and people who haven’t replied appear on the leader’s home screen.",
            },
            load: {
                title: "Shows who is serving too much",
                text: "Compare people, find out who was hardly called and download it as PDF or Excel.",
            },
            message: {
                title: "Takes your message along",
                text: "Arrival time, dress color, rehearsal: your message goes in the ministry’s notices and reminders.",
            },
            reminders: {
                title: "Reminds the team for you",
                text: "You choose up to three reminders before the service, and Advenia sends them.",
            },
            leaders: {
                title: "Lets you share the leadership",
                text: "Each ministry can have more than one leader. You deserve a vacation too.",
            },
            deadline: {
                title: "Sets a deadline to reply",
                text: "The church decides until when people can confirm. Those who haven’t replied get a reminder the day before.",
            },
            confirm: {
                title: "Confirming takes one tap",
                text: "The notice comes with a Confirm button. People reply through the link, with no password to remember.",
            },
            swap: {
                title: "Teammates sort out the swap",
                text: "Whoever can’t come asks someone else. If they accept, the schedule changes right away and you are told.",
            },
            away: {
                title: "Everyone says when they will be away",
                text: "Vacation, a work shift, a class every Wednesday: they mark it and you see it before you schedule them.",
            },
            history: {
                title: "Everyone sees when they served and when they serve next",
                text: "No more “when is my turn?”.",
            },
            whatsapp: {
                title: "Works on WhatsApp too",
                text: "If the church turns on the assistant on WhatsApp, people just reply “I confirm” to the notice.",
            },
            privacy: {
                title: "Protects everyone’s data",
                text: "The schedule is not open on the internet, and each person controls their own data.",
            },
            overview: {
                title: "The whole Sabbath on one screen",
                text: "Every ministry side by side, so the pastor and the elders see it all at once.",
            },
            noticeBoard: {
                title: "Prints the notice-board sheet",
                text: "A ready A4 page, for one service or for the ministry’s whole month.",
            },
            churches: {
                title: "Works for the whole district",
                text: "Several churches in the same system, each with its own separate data.",
            },
            minors: {
                title: "Looks after minors",
                text: "The guardian gives consent and gets a copy of the notices.",
            },
            guests: {
                title: "Has room for visitors",
                text: "A guest preacher or musician goes on the schedule, even if they are not from your church.",
            },
            offline: {
                title: "Includes those who don’t use the system",
                text: "Sister Lurdes wants nothing to do with passwords? You put her on the schedule, and her name is on the notice-board sheet.",
            },
            languages: {
                title: "Speaks three languages",
                text: "Each person uses it in English, Portuguese or Spanish.",
            },
            export: {
                title: "The data belongs to your church",
                text: "If the church ever moves to another server, it takes everything in a password-protected file.",
            },
            audit: {
                title: "Records who changed what",
                text: "Important changes are kept, with the name and the date.",
            },
            law: {
                title: "Built for data protection laws",
                text: "A privacy notice, each person’s consent and data deletion, as your country’s data protection law requires.",
            },
        },
        published: "Published",
        statuses: { confirmed: "Confirmed", declined: "Declined", pending: "Pending" },
        waiting: "Awaiting reply",
        decline: "Decline",
        church: "Hope Central Church",
        responses: [
            {
                ministry: "Sound & Media",
                service: "Divine Worship · Sat, January 9",
                people: [
                    { name: "Sofia Almeida", role: "Projection", status: "confirmed" },
                    { name: "Lucas Ferreira", role: "Audio desk", status: "declined" },
                    { name: "Rafael Mendes", role: "Streaming", status: "confirmed" },
                ],
            },
            {
                ministry: "Music",
                service: "Wednesday service, January 13",
                people: [
                    { name: "Camila Silva", role: "Singing", status: "confirmed" },
                    { name: "Beatriz Lima", role: "Piano", status: "confirmed" },
                    { name: "André Costa", role: "Guitar", status: "confirmed" },
                ],
            },
            {
                ministry: "Preaching",
                service: "Sunday service, January 17",
                people: [
                    { name: "Marcos Oliveira", role: "Sermon", status: "confirmed" },
                    { name: "Lurdes Rocha", role: "Prayer", status: "confirmed" },
                    { name: "Paulo Dias", role: "Scripture reading", status: "pending" },
                ],
            },
        ],
        requests: [
            {
                title: "Divine Worship",
                date: "Sat, January 9 · 10:45 AM",
                context: "Sound & Media, ",
                role: "Audio desk",
                action: "Confirm",
                done: "Confirmed",
                status: "Confirmed",
            },
            {
                title: "Wednesday service",
                date: "January 13 · 7:30 PM",
                context: "Music, ",
                role: "Guitar",
                action: "Confirm",
                done: "Confirmed",
                status: "Confirmed",
            },
            {
                title: "Swap request",
                date: "Sunday, January 17 · 7:00 PM",
                context: "Mateus asks for: ",
                role: "Welcome",
                action: "Accept",
                done: "Accepted",
                status: "Swap done",
            },
        ],
        sheets: [
            {
                service: "Divine Worship",
                date: "Saturday, January 9, 2027",
                rows: [
                    ["Singing", "Camila Silva"],
                    ["Piano", "Beatriz Lima"],
                    ["Sermon", "Pastor Marcos Oliveira"],
                    ["Welcome", "Mateus Souza"],
                    ["Audio desk", "Tiago Nunes"],
                    ["Projection", "Sofia Almeida"],
                ],
            },
            {
                service: "Wednesday service",
                date: "Wednesday, January 13, 2027",
                rows: [
                    ["Singing", "André Costa"],
                    ["Guitar", "Júlia Martins"],
                    ["Prayer", "Lurdes Rocha"],
                    ["Sermon", "Paulo Dias"],
                    ["Welcome", "Helena Castro"],
                    ["Audio desk", "Tiago Nunes"],
                ],
            },
            {
                service: "Youth service",
                date: "Saturday, January 30, 2027",
                rows: [
                    ["Singing", "Júlia Martins"],
                    ["Keyboard", "Beatriz Lima"],
                    ["Opening", "Camila Silva"],
                    ["Sermon", "Rafael Mendes"],
                    ["Welcome", "Mateus Souza"],
                    ["Streaming", "Lucas Ferreira"],
                ],
            },
        ],
    },
    assistant: {
        heading: "Ask Gabriel, the church’s virtual assistant",
        lead: "Write the way you talk and ask for several things at once. Gabriel uses artificial intelligence to understand the request, does what it can right away and asks before anything important.",
        facts: [
            { title: "On screen and on WhatsApp", text: "Chat inside Advenia or through the church’s number." },
            {
                title: "Asks for your OK",
                text: "Before publishing a schedule or requesting a swap, it shows a summary and waits for your approval.",
            },
            {
                title: "Knows your church",
                text: "Add schedules, rules and documents. It answers and shows where the information came from.",
            },
            { title: "Can have another name", text: "It comes as Gabriel. If the church prefers another name, just change it." },
        ],
        name: "Gabriel",
        role: "Hope Central Church’s assistant",
        placeholder: "Write to Gabriel…",
        conversations: [
            {
                caption: "Rafael, who leads Sound & Media, talks to Gabriel",
                exchanges: [
                    {
                        question:
                            "Hi, Gabriel! Build the January sound schedule. Leave Lucas out on the 9th and tell me if anyone is missing.",
                        opening: "Done, Rafael!",
                        outcomes: [
                            { kind: "done", text: "Draft for all five Sabbaths built" },
                            { kind: "done", text: "Lucas out on the 9th" },
                            { kind: "note", text: "One open spot: projection, on the 23rd" },
                        ],
                        closing: "Sofia and Tiago are free on the 23rd.",
                    },
                    {
                        question: "Put Sofia on the 23rd, put me in Tiago’s place on the 16th and publish everything.",
                        opening: "Done:",
                        outcomes: [
                            { kind: "done", text: "Sofia on projection, the 23rd" },
                            { kind: "done", text: "You at the audio desk, the 16th" },
                        ],
                        closing: "I need your OK to publish the five Sabbaths. Four people will be notified. May I publish?",
                    },
                    {
                        question: "Go ahead! And who hasn’t replied for this Sabbath yet?",
                        outcomes: [
                            { kind: "done", text: "January published" },
                            { kind: "done", text: "Team notified" },
                        ],
                        closing: "For this Sabbath, only Tiago is missing. Should I send the notice again?",
                    },
                    {
                        question: "Yes, please. Thanks, Gabriel!",
                        outcomes: [{ kind: "done", text: "Notice sent to Tiago again" }],
                        closing: "Have a blessed service, Rafael!",
                    },
                ],
            },
            {
                caption: "Lucas, a sound volunteer, talks to Gabriel",
                exchanges: [
                    {
                        question: "Gabriel, when do I serve in January? And mark that I’ll be traveling from the 4th to the 10th.",
                        opening: "You serve on the 9th, at the audio desk, and on the 23rd, on projection.",
                        outcomes: [{ kind: "done", text: "Trip marked, January 4 to 10" }],
                        closing: "The 9th falls during your trip. Should I look for someone to take your place?",
                    },
                    {
                        question: "Yes! See who is free, send the request and confirm the 23rd for me.",
                        outcomes: [
                            { kind: "done", text: "The 23rd confirmed" },
                            { kind: "note", text: "Tiago Nunes is free on the 9th" },
                        ],
                        closing: "May I ask Tiago to take the audio desk on the 9th?",
                    },
                    {
                        question: "Go ahead. What if he can’t?",
                        outcomes: [{ kind: "done", text: "Request sent to Tiago" }],
                        closing: "You will hear as soon as he decides. If he can’t, Sofia is free too.",
                    },
                    {
                        question: "Sorted in two minutes. Thank you!",
                        outcomes: [
                            { kind: "done", text: "Tiago accepted" },
                            { kind: "done", text: "Schedule for the 9th updated" },
                        ],
                        closing: "Have a good trip, Lucas!",
                    },
                ],
            },
            {
                caption: "Helena, from the church office, talks to Gabriel",
                exchanges: [
                    {
                        question:
                            "Good morning, Gabriel! What is missing for Sabbath? And what time does the office open on Tuesday? Someone just asked me.",
                        opening: "Good morning, Helena!",
                        outcomes: [
                            { kind: "note", text: "Welcome: 1 person missing" },
                            { kind: "note", text: "Sound & Media: 2 people haven’t replied" },
                            { kind: "note", text: "Tuesday: office open from 2 PM to 6 PM (Church hours)" },
                        ],
                        closing: "Should I send the notice to those two again?",
                    },
                    {
                        question: "Yes. And create a Youth service on the 30th, at 7:30 PM, with music, sound and welcome.",
                        outcomes: [{ kind: "done", text: "Notice sent again to 2 people" }],
                        closing: "Youth service, Saturday, January 30, at 7:30 PM, with Music, Sound & Media and Welcome. May I create it?",
                    },
                    {
                        question: "Go ahead! Draft the sound schedule for that day and tell me who is free for welcome.",
                        outcomes: [
                            { kind: "done", text: "Youth service created" },
                            { kind: "done", text: "Sound draft ready" },
                        ],
                        closing: "For welcome, Mateus and Camila are free at that time.",
                    },
                    {
                        question: "Perfect. You just saved my morning!",
                        outcomes: [],
                        closing: "Glad to hear it! When you want to publish, just ask.",
                    },
                ],
            },
        ],
    },
    knowledge: {
        heading: "A notice board that answers questions",
        lead: "Keep the church’s hours, rules and notices in one place: the knowledge base. When someone asks, Gabriel looks there, answers and shows where the information came from.",
        notes: [
            { title: "Church office", text: "Tuesdays and Thursdays, 2 PM to 6 PM.", source: "Text" },
            { title: "Using the hall", text: "Ask 15 days ahead and leave everything clean.", source: "PDF file" },
            { title: "Week of Prayer", text: "January 18 to 23, at 7:30 PM.", source: "Valid until January 23", highlight: true },
            { title: "Baptism", text: "Talk to Pastor Marcos to arrange the studies.", source: "Text" },
            { title: "District calendar", text: "Youth gathering on February 6, in Vila Nova.", source: "Web page" },
            {
                title: "Turning on the sound",
                text: "First the desk, then the speakers.",
                source: "Sound & Media only",
                highlight: true,
            },
        ],
        asks: "{name} asks",
        questions: [
            {
                person: "Beatriz",
                question: "Gabriel, is the office open on Thursday?",
                answer: "Yes! Tuesdays and Thursdays, from 2 PM to 6 PM.",
                note: 0,
            },
            {
                person: "Paulo",
                question: "Can I use the hall for my daughter’s birthday?",
                answer: "You can ask for it 15 days ahead. After the party, everything must be left clean.",
                note: 1,
            },
            {
                person: "Helena",
                question: "What time does the Week of Prayer start?",
                answer: "At 7:30 PM, every day, from January 18 to 23.",
                note: 2,
            },
            {
                person: "Sofia",
                question: "What do I turn on first: the desk or the speakers?",
                answer: "First the desk, then the speakers.",
                note: 5,
            },
        ],
        facts: [
            { title: "Add whatever you want", text: "Write a text, upload a document or point to a web page." },
            { title: "Choose who can see it", text: "The whole church, only the leaders or a single ministry." },
            {
                title: "Expired notices leave on their own",
                text: "Set the date a notice is valid until. After that, Gabriel stops using it.",
            },
            {
                title: "Share the work",
                text: "The office looks after the hours, the deacon looks after the hall. If you like, you approve first.",
            },
        ],
    },
    growing: {
        heading: "Advenia keeps growing",
        text: "It is in constant development, and new features will arrive over time. Churches that already use it get them too, and pay nothing for the system.",
        items: [
            { title: "App for Android and iPhone", status: "In development" },
            { title: "Visitor follow-up", status: "Planned" },
            { title: "Bible studies", status: "Planned" },
        ],
    },
    cost: {
        heading: "Advenia is a gift. The church only takes care of its home",
        lead: "It needs to live on a computer that never turns off, so it opens on everyone’s phone at any time. See what goes on the bill:",
        domain: "yourchurch.org",
        parts: {
            system: { title: "Advenia", text: "The whole system, for as many people and ministries as the church has.", price: "Free" },
            server: {
                title: "The house",
                text: "Space on that computer, rented by the month. People call it a server.",
                price: "The church pays",
                tip: "Can someone lend one? Then it’s free.",
            },
            address: {
                title: "The address",
                text: "The name people type, such as yourchurch.org.",
                price: "The church pays",
                tip: "The church already has one? Then pay nothing.",
            },
            mail: {
                title: "The mail",
                text: "An email delivery service, hired to send the invitations and reminders.",
                price: "The church pays",
            },
            extras: { title: "WhatsApp and AI assistant", text: "You can start without them.", price: "Only if you want" },
        },
    },
    path: {
        heading: "Like it? Here is who to talk to",
        lead: "You don’t have to work it all out alone. It usually goes like this:",
        steps: [
            {
                title: "Talk to the pastor and the elders",
                text: "Show them this page and tell them what takes the most work in the schedule today.",
            },
            {
                title: "Bring the church leaders together",
                text: "Decide together whether Advenia is worth using. There is a ready-made outline for that conversation.",
            },
            {
                title: "Call someone from IT",
                text: "This person installs the system, looks after it and works out the hosting. Don’t have anyone? Find a church that already uses Advenia and ask to share it.",
            },
            {
                title: "Start with one or two ministries",
                text: "Sound and Welcome, for example. Once they are comfortable, invite the others.",
            },
        ],
        copyLink: "Copy the link to this page",
        linkMessage: "Take a look at Advenia, a free system for church schedules: {url}",
        openScript: "Open the conversation outline",
        seeRequirements: "See the requirements",
        copyMessage: "Copy a message to send",
        requirementsMessage:
            "Hi! Our church wants to use Advenia, a free scheduling system. Could you check if we can install it? The requirements are here: {url}",
        copied: "Copied!",
        copyFailed: "Could not copy",
    },
    questions: {
        heading: "Frequently asked questions",
        groups: [
            {
                title: "About Advenia",
                items: [
                    {
                        question: "What does Advenia mean?",
                        answer: "It comes from the Latin *advenire*, which means “to arrive”. The name recalls two arrivals: the visitor’s, who should be welcomed well, and Christ’s, who will return. The inspiration is Matthew 25, which speaks of being ready, serving with your gifts and welcoming those who arrive.",
                    },
                    {
                        question: "Is Advenia an official system of the Adventist Church?",
                        answer: "No. Advenia is an independent, open-source project, created by 7Source to serve local Adventist churches.",
                    },
                    {
                        question: "Can churches that are not Adventist use Advenia?",
                        answer: "Yes! It was created with Adventist churches in mind, but the code is open and free. Every church is free to use Advenia and adapt it as it likes.",
                    },
                    {
                        question: "Does Advenia connect to any official Church system?",
                        answer: "No. Advenia does not connect to any of the Church’s systems, such as ACMS and 7me.",
                    },
                    {
                        question: "Does it replace ACMS?",
                        answer: "Not at all! They don’t compete: each one takes care of its own part. ACMS stays with the church clerk, the treasury and the property records. Advenia organizes the routine of the local church: the ministries, the services and who will serve in each one.",
                    },
                ],
            },
            {
                title: "Day to day",
                items: [
                    {
                        question: "Do I need to understand technology to use Advenia?",
                        answer: "No. Pastors, leaders and volunteers use Advenia like any website, on a phone or a computer. Only the person who installs the system and looks after it needs IT skills.",
                    },
                    {
                        question: "Can I use Advenia on my phone?",
                        answer: "Yes. It opens in your phone’s browser, and the notices bring a link to confirm or decline on the spot. The app for Android and iPhone is in development.",
                    },
                    {
                        question: "What about people who don’t use the internet?",
                        answer: "They go on the schedule too. You add the person with a phone number and no password, and their name appears on the notice-board sheet.",
                    },
                    {
                        question: "Do all the ministries have to start together?",
                        answer: "No. Start with one or two, such as Sound and Welcome, and invite the others little by little.",
                    },
                    {
                        question: "Do we have to use WhatsApp and the AI assistant?",
                        answer: "No. The schedule works without them, with notices by email. If the church turns on the assistant, each person still decides whether to talk to it.",
                    },
                ],
            },
            {
                title: "Data and privacy",
                items: [
                    {
                        question: "Does Advenia follow data protection laws?",
                        answer: "Yes. The system has what these laws usually require: a privacy notice, a record of each person’s consent and ways to see, correct, download and delete your own data. For minors, the guardian gives consent. The church does its part: it publishes the notice, names who is responsible for the data and checks the rules of its own country.",
                    },
                    {
                        question: "Is the schedule open on the internet?",
                        answer: "No. Only people the church invited can get in. For the notice board, you print a page with just the names and the roles.",
                    },
                    {
                        question: "Can children and teenagers be on the schedule?",
                        answer: "Yes. The church says who the guardian is, and the guardian gets the consent request and a copy of the notices.",
                    },
                    {
                        question: "Does 7Source see our church’s data?",
                        answer: "No. The data stays on the server the church chooses, and 7Source has no access to it.",
                    },
                ],
            },
            {
                title: "Cost and installation",
                items: [
                    {
                        question: "Is Advenia free?",
                        answer: "Yes. There is no monthly fee and no charge per person, ministry or church. The church pays only for the server, the address and email delivery. WhatsApp and the AI assistant are optional.",
                    },
                    {
                        question: "Can I create an account here and start?",
                        answer: "No. First, someone from IT installs Advenia for your church. Then the church invites people.",
                    },
                    {
                        question: "What if nobody in the church knows IT?",
                        answer: "Find a church that already uses Advenia and ask to share it. It doesn’t need to be in your district or your city. If you don’t find one, invite someone from IT in another church to install the system and look after it.",
                    },
                    {
                        question: "Can several churches use the same installation?",
                        answer: "Yes. One installation can hold many churches, even from different districts and cities. They can split the cost, and each one sees only its own people, schedules and services.",
                    },
                    {
                        question: "Who helps if something goes wrong?",
                        answer: "For questions about a schedule, talk to the ministry leader or to whoever manages Advenia in the church. If the system goes down, talk to the instance administrator, who looks after the server. The documentation has guides for all of them.",
                    },
                ],
            },
        ],
    },
};
