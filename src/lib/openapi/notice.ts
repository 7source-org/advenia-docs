import type { RouteLocale } from "@/lib/i18n/config";

export const READ_ONLY_BANNER_COPY: Record<RouteLocale, { badge: string; note: string; revisionLabel: string }> = {
    en: {
        badge: "Read-only reference",
        note: "Copy the cURL, JavaScript, TypeScript, or Python examples into your own environment. This site never requests your API key or sends live requests.",
        revisionLabel: "Extracted from revision",
    },
    pt: {
        badge: "Referência somente leitura",
        note: "Copie os exemplos em cURL, JavaScript, TypeScript ou Python para o seu próprio ambiente. Este site nunca pede sua chave de API nem envia requisições ao vivo.",
        revisionLabel: "Extraído da revisão",
    },
    es: {
        badge: "Referencia de solo lectura",
        note: "Copia los ejemplos en cURL, JavaScript, TypeScript o Python a tu propio entorno. Este sitio nunca solicita tu clave de API ni envía solicitudes en vivo.",
        revisionLabel: "Extraído de la revisión",
    },
};
