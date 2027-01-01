import type { Metadata } from "next";
import { Assistant } from "@/components/home/assistant";
import { Cost } from "@/components/home/cost";
import { Features } from "@/components/home/features";
import { Growing } from "@/components/home/growing";
import { Hero } from "@/components/home/hero";
import { Knowledge } from "@/components/home/knowledge";
import { Path } from "@/components/home/path";
import { Questions } from "@/components/home/questions";
import { Situations } from "@/components/home/situations";
import { Steps } from "@/components/home/steps";
import { MotionProvider } from "@/components/motion/use-scene";
import { SectionTarget } from "@/components/site/section-target";
import { SiteFooter } from "@/components/site/site-footer";
import { HOME_CONTENT } from "@/lib/home/content";
import { getAnchorAliasesForPage } from "@/lib/i18n/redirects";
import { requireRouteLocale } from "@/lib/i18n/locale-param";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getPageAlternates } from "@/lib/source";
import "@/styles/site.css";
import "@/styles/home.css";

interface HomePageProps {
    params: Promise<{ lang: string }>;
}

/** The star count in the header is refreshed every hour. */
export const revalidate = 3600;

export default async function HomePage({ params }: HomePageProps) {
    const locale = await requireRouteLocale(params);
    const content = HOME_CONTENT[locale];

    return (
        <MotionProvider className="site">
            <SectionTarget aliases={getAnchorAliasesForPage("home")} />
            <main>
                <Hero locale={locale} content={content} />
                <Situations content={content.situations} />
                <Steps content={content.steps} />
                <Features content={content.features} />
                <Assistant content={content.assistant} />
                <Knowledge content={content.knowledge} assistantName={content.assistant.name} />
                <Growing content={content.growing} />
                <Cost content={content.cost} />
                <Path locale={locale} content={content.path} />
                <Questions content={content.questions} />
            </main>
            <SiteFooter locale={locale} />
        </MotionProvider>
    );
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
    const locale = await requireRouteLocale(params);
    return buildPageMetadata({
        locale,
        ...HOME_CONTENT[locale].metadata,
        pathname: `/${locale}`,
        alternatesByLocale: getPageAlternates("home"),
        kind: "home",
    });
}
