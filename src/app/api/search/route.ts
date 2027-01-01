import { createDocsSearchFromSource } from "@/lib/search/server";
import { source } from "@/lib/source";

export const runtime = "nodejs";

export const { GET } = createDocsSearchFromSource(source);
