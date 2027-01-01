import { ChevronRight, Clock, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidElement, type ReactNode } from "react";
import { ContentsAside, ContentsMenu } from "@/components/docs/contents-list";
import { GlossaryFilter } from "@/components/docs/glossary-filter";
import { SECTION_ICONS } from "@/components/docs/section-icons";
import { SectionTarget } from "@/components/site/section-target";
import { EmbraceCorner } from "@/components/site/embrace";
import { DOCS_CONTENT } from "@/lib/docs/content";
import { toContents, toReadingMinutes } from "@/lib/docs/contents";
import { getDocsSections, type DocsPageLink } from "@/lib/docs/sections";
import { buildGitHubCorrectionUrl } from "@/lib/editorial/correction-link";
import { fill } from "@/lib/home/fill";
import { requireRouteLocale } from "@/lib/i18n/locale-param";
import { listOperations } from "@/lib/openapi/operations";
import { getAnchorAliasesForPage } from "@/lib/i18n/redirects";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { getPageAlternates, getPublicDocPages, isPublicDocPage, source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";

interface DocsRouteProps {
    params: Promise<{ lang: string; slug?: string[] }>;
}

export default async function Page(props: DocsRouteProps) {
    const locale = await requireRouteLocale(props.params);
    const { slug } = await props.params;
    const page = source.getPage(slug, locale);
    if (!page || !isPublicDocPage(page)) notFound();

    const { body: Guide, toc, structuredData } = await page.data.load();
    const guide = <Guide components={getMDXComponents(locale)} />;
    const sectionTarget = <SectionTarget aliases={getAnchorAliasesForPage(page.data.pageId, page.data.anchorAliases)} />;
    if (page.data.pageId === "docs-home") {
        return (
            <>
                {sectionTarget}
                {guide}
            </>
        );
    }

    const content = DOCS_CONTENT[locale];
    const section = getDocsSections(locale).find(({ pages }) => pages.some(({ url }) => url === page.url));
    if (!section) throw new Error(`The guide ${page.url} is not in the sidebar.`);

    const SectionIcon = SECTION_ICONS[section.id];
    const position = section.pages.findIndex(({ url }) => url === page.url);
    const isGlossary = section.id === "glossary";
    const operations = listOperations(page.data.pageId, locale);
    const contents = toContents(
        toc.map(({ url, depth, title }) => ({ url, depth, title: toPlainText(title) })),
        { withParts: !isGlossary },
    );
    contents.find(({ id }) => id === "operations")?.items.push(...operations);
    const minutes = toReadingMinutes(structuredData.contents.map((passage) => passage.content));
    const correctionUrl = buildGitHubCorrectionUrl({
        pageId: page.data.pageId,
        pageUrl: `${resolveSiteUrl()}${page.url}`,
        locale,
        pageTitle: page.data.title,
    });

    return (
        <>
            {sectionTarget}
            <header className="guide-header">
                <EmbraceCorner />
                <p className="guide-header__place">
                    <Link href={`/${locale}/docs`}>{content.documentation}</Link>
                    <ChevronRight className="icon" aria-hidden />
                    <Link href={section.pages[0]!.url}>
                        <SectionIcon className="icon" aria-hidden />
                        {section.title}
                    </Link>
                </p>
                <h1>{page.data.title}</h1>
                <p className="guide-header__lead">{page.data.description}</p>
                <p className="guide-header__time">
                    <Clock className="icon" aria-hidden />
                    {fill(content.guide.readingTime, { minutes })}
                </p>
            </header>
            <div className="guide-page" data-wide={operations.length > 0 || undefined}>
                <article className="guide">
                    {contents.length > 1 && <ContentsMenu title={content.guide.contents} contents={contents} />}
                    {isGlossary && <GlossaryFilter content={content.glossary} />}
                    {guide}
                    <p className="guide__correction">
                        <Pencil className="icon" aria-hidden />
                        <span>
                            {content.guide.correctionQuestion}{" "}
                            <a href={correctionUrl} data-correction-link="true" target="_blank" rel="noopener noreferrer">
                                {content.guide.correctionAction}
                            </a>
                        </span>
                    </p>
                    <nav className="guide__others" aria-label={content.guide.otherGuides}>
                        <NeighborLink page={section.pages[position - 1]} label={content.guide.previous} rel="prev" />
                        <NeighborLink page={section.pages[position + 1]} label={content.guide.next} rel="next" />
                    </nav>
                </article>
                {contents.length > 1 && operations.length === 0 && <ContentsAside title={content.guide.contents} contents={contents} />}
            </div>
        </>
    );
}

function NeighborLink({ page, label, rel }: { page?: DocsPageLink; label: string; rel: "prev" | "next" }) {
    if (!page) return null;
    return (
        <Link href={page.url} rel={rel}>
            <small>{label}</small>
            <b>{page.title}</b>
        </Link>
    );
}

function toPlainText(node: ReactNode): string {
    if (Array.isArray(node)) return node.map(toPlainText).join("");
    if (isValidElement<{ children?: ReactNode }>(node)) return toPlainText(node.props.children);
    return typeof node === "string" || typeof node === "number" ? String(node) : "";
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
