import { redirect } from "next/navigation";
import { requireRouteLocale } from "@/lib/i18n/locale-param";

interface HomePageProps {
    params: Promise<{ lang: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
    redirect(`/${await requireRouteLocale(params)}/docs`);
}
