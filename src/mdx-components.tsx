import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import { isValidElement, type ComponentProps, type ReactNode } from "react";
import { ApiReferenceGroup, ApiReferenceWebhooks } from "@/components/docs/api/reference";
import { AnnotatedScreenshot, type AnnotatedScreenshotProps } from "@/components/docs/annotated-screenshot";
import { CodeBox, CodeText } from "@/components/docs/code-box";
import { GuideIcon } from "@/components/docs/guide-icon";
import { DocsHub } from "@/components/docs/hub";
import { DOCS_CONTENT } from "@/lib/docs/content";
import type { RouteLocale } from "@/lib/i18n/config";

/** Links inside the page stay native, so the browser moves and opens the section. */
function GuideLink({ href = "", children, ...props }: ComponentProps<"a">) {
    if (href.startsWith("#")) {
        return (
            <a href={href} {...props}>
                {children}
            </a>
        );
    }
    if (/^[a-z]+:/i.test(href)) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                {children}
            </a>
        );
    }
    return (
        <Link href={href} prefetch={false} {...props}>
            {children}
        </Link>
    );
}

const LANGUAGE_NAMES: Record<string, string> = {
    dotenv: ".env",
    yaml: "YAML",
    json: "JSON",
    js: "JavaScript",
    ts: "TypeScript",
    python: "Python",
    nginx: "Nginx",
};

export function getMDXComponents(locale: RouteLocale): MDXComponents {
    const { code, figure } = DOCS_CONTENT[locale];

    const titleOf = (children: ReactNode): string => {
        const className = isValidElement<{ className?: string }>(children) ? children.props.className : undefined;
        const language = /language-(\w+)/.exec(className ?? "")?.[1] ?? "";
        if (language === "bash") return code.terminal;
        return LANGUAGE_NAMES[language] ?? (language === "text" ? code.file : code.label);
    };

    return {
        a: GuideLink,
        pre: ({ children }: ComponentProps<"pre">) => (
            <CodeBox title={titleOf(children)} content={code}>
                <CodeText>{children}</CodeText>
            </CodeBox>
        ),
        GuideIcon,
        AnnotatedScreenshot: (props: AnnotatedScreenshotProps) => <AnnotatedScreenshot {...props} content={figure} />,
        ApiReferenceGroup,
        ApiReferenceWebhooks,
        Cards: ({ children }: { children: ReactNode }) => <div className="link-cards">{children}</div>,
        Card: ({ title, description, href }: { title: string; description: string; href: string }) => (
            <GuideLink href={href}>
                <b>{title}</b>
                <span>{description}</span>
            </GuideLink>
        ),
        DocsHub,
    };
}
