export const PRODUCT_LOCALES = ["en", "pt-BR", "es-419"] as const;
export type ProductLocale = (typeof PRODUCT_LOCALES)[number];

export const PERSONA_ROLES = ["instanceAdministrator", "churchAdministrator", "ministryLeader", "member"] as const;
export type PersonaRole = (typeof PERSONA_ROLES)[number];
