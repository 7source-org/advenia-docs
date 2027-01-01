import type { RouteLocale } from "@/lib/i18n/config";
import { en } from "./en";
import { es } from "./es";
import { pt } from "./pt";
import type { HomeContent } from "./types";

export const HOME_CONTENT: Record<RouteLocale, HomeContent> = { en, pt, es };
