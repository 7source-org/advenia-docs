import { createRelativeLink } from "fumadocs-ui/mdx";
import { DocsBody, DocsDescription, DocsPage, DocsTitle, EditOnGitHub } from "fumadocs-ui/layouts/docs/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnchorAliasResolver } from "@/components/anchor-alias-resolver";
import { buildGitHubCorrectionUrl } from "@/lib/editorial/correction-link";
import type { RouteLocale } from "@/lib/i18n/config";
import { requireRouteLocale } from "@/lib/i18n/locale-param";
import { getAnchorAliasesForPage } from "@/lib/i18n/redirects";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { getPageAlternates, getPublicDocPages, isPublicDocPage, source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";

interface DocsRouteProps {
    params: Promise<{ lang: string; slug?: string[] }>;
}

const CORRECTION_HINT: Record<RouteLocale, string> = {
    en: "Spot an error or a clearer way to phrase a passage?",
    pt: "Encontrou um erro ou uma forma mais clara de redigir um trecho?",
    es: "¿Encontraste un error o una forma más clara de redactar un pasaje?",
};

export default async function Page(props: DocsRouteProps) {
    const lang = await requireRouteLocale(props.params);
    const { slug } = await props.params;

    const page = source.getPage(slug, lang);
    if (!page || !isPublicDocPage(page)) {
        notFound();
    }

    const loaded = await page.data.load();
    const MDX = loaded.body;
    const aliases = getAnchorAliasesForPage(page.data.pageId, page.data.anchorAliases);
    const canonicalPageUrl = `${resolveSiteUrl()}${page.url}`;
    const correctionHref = buildGitHubCorrectionUrl({
        pageId: page.data.pageId,
        pageUrl: canonicalPageUrl,
        locale: lang,
        pageTitle: page.data.title,
    });

    return (
        <DocsPage toc={loaded.toc} breadcrumb={{ enabled: true }} footer={{ enabled: true }} tableOfContent={{ enabled: true }}>
            <AnchorAliasResolver aliases={aliases} />
            <DocsTitle>{page.data.title}</DocsTitle>
            <DocsDescription>{page.data.description}</DocsDescription>
            <DocsBody>
                <MDX
                    components={getMDXComponents({
                        a: createRelativeLink(source, page),
                    })}
                />
            </DocsBody>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <span>{CORRECTION_HINT[lang]}</span>
                <EditOnGitHub href={correctionHref} data-correction-link="true" target="_blank" rel="noopener noreferrer" />
            </div>
        </DocsPage>
    );
}

export function generateStaticParams() {
    return getPublicDocPages().map((page) => ({
        lang: page.locale ?? "en",
        slug: page.slugs,
    }));
}

export async function generateMetadata(props: DocsRouteProps): Promise<Metadata> {
    const lang = await requireRouteLocale(props.params);
    const { slug } = await props.params;

    const page = source.getPage(slug, lang);
    if (!page || !isPublicDocPage(page)) {
        notFound();
    }

    return buildPageMetadata({
        locale: lang,
        title: page.data.title,
        description: page.data.description ?? "",
        pathname: page.url,
        alternatesByLocale: getPageAlternates(page.data.pageId),
        kind: "docs",
    });
}
