import { ArrowRight, Church, FileText, HandHeart, Server, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LitList } from "@/components/motion/lit-list";
import { EmbraceHands } from "@/components/site/embrace";
import { fill } from "@/lib/home/fill";
import type { HomeContent } from "@/lib/home/types";
import type { RouteLocale } from "@/lib/i18n/config";
import { resolveSiteUrl } from "@/lib/seo/metadata";
import { getDocsPath } from "@/lib/source";
import { CopyButton } from "./copy-button";

const STEP_ICONS = [Church, Users, Server, HandHeart];
const INSTALL_STEP = 2;

export function Path({ locale, content }: { locale: RouteLocale; content: HomeContent["path"] }) {
    const siteUrl = resolveSiteUrl();
    const installationPath = getDocsPath("installation", locale);
    const copyLabels = (copy: string) => ({ copy, copied: content.copied, failed: content.copyFailed });

    const actions: ReactNode[] = [
        <CopyButton key="link" text={fill(content.linkMessage, { url: `${siteUrl}/${locale}` })} labels={copyLabels(content.copyLink)} />,
        <Link key="script" className="text-link" href={getDocsPath("getting-started-leadership", locale)}>
            <FileText className="icon" aria-hidden />
            <span>{content.openScript}</span>
        </Link>,
        <>
            <Link className="button button--royal" href={installationPath}>
                {content.seeRequirements}
                <ArrowRight className="icon" aria-hidden />
            </Link>
            <CopyButton
                text={fill(content.requirementsMessage, { url: `${siteUrl}${installationPath}` })}
                labels={copyLabels(content.copyMessage)}
            />
        </>,
    ];

    return (
        <section className="path" id="getting-started">
            <EmbraceHands />
            <div className="wrap">
                <h2>{content.heading}</h2>
                <p className="lead">{content.lead}</p>
                <LitList
                    ordered
                    interval={2000}
                    items={content.steps.map(({ title, text }, index) => {
                        const Icon = STEP_ICONS[index];
                        return {
                            key: title,
                            className: index === INSTALL_STEP ? "path__install" : undefined,
                            content: (
                                <>
                                    <span className="path__pin">
                                        <Icon className="icon" aria-hidden />
                                    </span>
                                    <h3>{title}</h3>
                                    <p>{text}</p>
                                    {actions[index] && <div className="path__actions">{actions[index]}</div>}
                                </>
                            ),
                        };
                    })}
                />
            </div>
        </section>
    );
}
