import { Star } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ADVENIA_REPOSITORY_URL } from "@/lib/github/stars";
import { SHELL_CONTENT } from "@/lib/home/shell";
import type { RouteLocale } from "@/lib/i18n/config";
import { getDocsPath } from "@/lib/source";
import { GitHubMark } from "./github-mark";

const ORGANIZATION_URL = "https://7source.org";

export function SiteFooter({ locale }: { locale: RouteLocale }) {
    const { header, footer } = SHELL_CONTENT[locale];
    const home = `/${locale}`;
    const columns = [
        {
            title: footer.product.title,
            links: [
                { label: header.features, href: `${home}#features` },
                { label: footer.product.assistant, href: `${home}#assistant` },
                { label: footer.product.knowledge, href: `${home}#knowledge` },
                { label: header.questions, href: `${home}#questions` },
                { label: footer.product.cost, href: `${home}#cost` },
            ],
        },
        {
            title: footer.documentation.title,
            links: [
                { label: footer.documentation.gettingStarted, href: getDocsPath("getting-started", locale) },
                { label: footer.documentation.installation, href: getDocsPath("installation", locale) },
                { label: footer.documentation.troubleshooting, href: getDocsPath("troubleshooting-index", locale) },
                { label: footer.documentation.glossary, href: getDocsPath("glossary-index", locale) },
            ],
        },
        {
            title: footer.project.title,
            links: [
                { label: footer.project.code, href: ADVENIA_REPOSITORY_URL },
                { label: footer.project.license, href: `${ADVENIA_REPOSITORY_URL}/blob/main/LICENSE` },
                { label: footer.project.contribute, href: getDocsPath("contributors-index", locale) },
                { label: footer.project.privacy, href: `${home}#privacy` },
            ],
        },
    ];

    return (
        <footer className="site-footer">
            <div className="wrap">
                <div className="star-invite">
                    <span className="star-invite__badge" aria-hidden>
                        <Star className="icon star" />
                    </span>
                    <div className="star-invite__text">
                        <h2>{footer.starHeading}</h2>
                        <p>{footer.starText}</p>
                    </div>
                    <a className="button button--white" href={ADVENIA_REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
                        <GitHubMark />
                        {footer.starAction}
                    </a>
                </div>
                <div className="site-footer__columns">
                    <div className="site-footer__about">
                        <BrandLogo />
                        <p>{footer.about}</p>
                    </div>
                    {columns.map((column) => (
                        <nav key={column.title} aria-label={column.title}>
                            <b>{column.title}</b>
                            <ul>
                                {column.links.map(({ label, href }) => (
                                    <li key={label}>
                                        {href.startsWith("http") ? (
                                            <a href={href} target="_blank" rel="noopener noreferrer">
                                                {label}
                                            </a>
                                        ) : (
                                            <Link href={href}>{label}</Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    ))}
                </div>
                <div className="maker">
                    <div>
                        <span>{footer.createdBy}</span>
                        <a href={ORGANIZATION_URL} target="_blank" rel="noopener noreferrer">
                            {/* eslint-disable-next-line @next/next/no-img-element -- a local vector logo needs no optimization */}
                            <img src="/brand/7source-white.svg" alt="7Source" width="173" height="36" />
                        </a>
                    </div>
                    <p>{footer.mission}</p>
                    <div className="maker__links">
                        <a href={ORGANIZATION_URL} target="_blank" rel="noopener noreferrer">
                            7source.org
                        </a>
                        <a href="mailto:hello@7source.org">hello@7source.org</a>
                    </div>
                </div>
                <p className="site-footer__end">© {new Date().getFullYear()} 7Source</p>
            </div>
        </footer>
    );
}
