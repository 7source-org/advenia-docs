import type { RouteLocale } from "@/lib/i18n/config";

interface NotFoundContent {
    title: string;
    text: string;
    documentation: string;
    home: string;
}

export const NOT_FOUND_CONTENT: Record<RouteLocale, NotFoundContent> = {
    en: {
        title: "Nobody is scheduled for this address",
        text: "The page may have moved, or the link may have a typo. In the documentation you can search for what you need.",
        documentation: "Search the documentation",
        home: "Go to the home page",
    },
    pt: {
        title: "Ninguém foi escalado para este endereço",
        text: "A página pode ter mudado de lugar, ou o link pode ter um erro de digitação. Na documentação, você pode buscar o que precisa.",
        documentation: "Buscar na documentação",
        home: "Ir para o início",
    },
    es: {
        title: "Nadie tiene turno en esta dirección",
        text: "Puede que la página haya cambiado de lugar o que el enlace tenga un error. En la documentación puedes buscar lo que necesitas.",
        documentation: "Buscar en la documentación",
        home: "Ir al inicio",
    },
};
