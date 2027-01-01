/** Everything the home says, in one language. A missing translation fails the type check. */

export interface TitledText {
    title: string;
    text: string;
}

export type RoleId = "welcome" | "music" | "preaching" | "sound" | "projection" | "prayer" | "streaming";

export interface BoardDay {
    service: string;
    date: string;
    team: readonly { role: RoleId; person: string }[];
}

export type FeatureId =
    | "generate"
    | "conflict"
    | "weekly"
    | "ready"
    | "pending"
    | "load"
    | "message"
    | "reminders"
    | "leaders"
    | "deadline"
    | "confirm"
    | "swap"
    | "away"
    | "history"
    | "whatsapp"
    | "privacy"
    | "overview"
    | "noticeBoard"
    | "churches"
    | "minors"
    | "guests"
    | "offline"
    | "languages"
    | "export"
    | "audit"
    | "law";

export type ResponseStatus = "confirmed" | "declined" | "pending";

export interface ResponsesScene {
    ministry: string;
    service: string;
    people: readonly { name: string; role: string; status: ResponseStatus }[];
}

export interface RequestScene {
    title: string;
    date: string;
    context: string;
    role: string;
    action: string;
    done: string;
    status: string;
}

export interface SheetScene {
    service: string;
    date: string;
    rows: readonly (readonly [role: string, person: string])[];
}

/** An outcome of the assistant. "done" gets a check mark and "note" an information mark. */
export interface Outcome {
    kind: "done" | "note";
    text: string;
}

export interface Exchange {
    question: string;
    opening?: string;
    outcomes: readonly Outcome[];
    closing?: string;
}

export interface Conversation {
    caption: string;
    exchanges: readonly Exchange[];
}

export interface HomeContent {
    metadata: { title: string; description: string };
    hero: { title: string; lead: string; seeFeatures: string; meetAssistant: string };
    board: {
        days: readonly [BoardDay, BoardDay, BoardDay];
        roles: Record<RoleId, string>;
        allConfirmed: string;
        /** Uses {count} and {total}. */
        someConfirmed: string;
        ready: string;
        sent: string;
        generating: string;
        replacement: {
            person: string;
            asked: string;
            fine: string;
            declined: string;
            requested: string;
            accepted: string;
        };
    };
    motion: { pause: string; play: string };
    situations: {
        heading: string;
        items: readonly (TitledText & { face: string })[];
        groups: readonly { name: string; members: string; messages: readonly { from?: string; text: string }[] }[];
    };
    steps: {
        heading: string;
        items: readonly [TitledText, TitledText, TitledText, TitledText, TitledText];
        pictures: {
            /** Uses {name}. */
            leader: string;
            ministries: readonly [sound: string, music: string, welcome: string];
            service: string;
            serviceTime: string;
            month: string;
            generate: string;
            suggestions: readonly (readonly [name: string, date: string])[];
            notice: string;
            noticeDetail: string;
            confirm: string;
            confirmed: string;
            decline: string;
            swapped: string;
            updated: string;
        };
    };
    features: {
        heading: string;
        leaders: string;
        volunteers: string;
        administrators: string;
        items: Record<FeatureId, TitledText>;
        published: string;
        statuses: Record<ResponseStatus, string>;
        waiting: string;
        decline: string;
        church: string;
        responses: readonly ResponsesScene[];
        requests: readonly RequestScene[];
        sheets: readonly SheetScene[];
    };
    assistant: {
        heading: string;
        lead: string;
        facts: readonly [TitledText, TitledText, TitledText, TitledText];
        name: string;
        role: string;
        placeholder: string;
        conversations: readonly Conversation[];
    };
    knowledge: {
        heading: string;
        lead: string;
        notes: readonly (TitledText & { source: string; highlight?: boolean })[];
        /** Uses {name}. */
        asks: string;
        questions: readonly { person: string; question: string; answer: string; note: number }[];
        facts: readonly [TitledText, TitledText, TitledText, TitledText];
    };
    growing: { heading: string; text: string; items: readonly { title: string; status: string }[] };
    cost: {
        heading: string;
        lead: string;
        domain: string;
        parts: Record<"system" | "server" | "address" | "mail" | "extras", TitledText & { price: string; tip?: string }>;
    };
    path: {
        heading: string;
        lead: string;
        steps: readonly [TitledText, TitledText, TitledText, TitledText];
        copyLink: string;
        /** Uses {url}. */
        linkMessage: string;
        openScript: string;
        seeRequirements: string;
        copyMessage: string;
        /** Uses {url}. */
        requirementsMessage: string;
        copied: string;
        copyFailed: string;
    };
    questions: {
        heading: string;
        groups: readonly { title: string; items: readonly { question: string; answer: string }[] }[];
    };
}

/** Header and footer, shared by every page outside the documentation. */
export interface ShellContent {
    header: {
        navigation: string;
        situations: string;
        features: string;
        assistant: string;
        questions: string;
        documentation: string;
        documentationShort: string;
        askForStar: string;
        /** Uses {count}. */
        repository: { noCount: string; one: string; many: string };
        lightTheme: string;
        darkTheme: string;
        language: string;
    };
    footer: {
        starHeading: string;
        starText: string;
        starAction: string;
        about: string;
        product: { title: string; assistant: string; knowledge: string; cost: string };
        documentation: { title: string; gettingStarted: string; installation: string; troubleshooting: string; glossary: string };
        project: { title: string; code: string; license: string; contribute: string; privacy: string };
        createdBy: string;
        mission: string;
    };
}
