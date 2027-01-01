import { Card, Cards } from "fumadocs-ui/components/card";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { AnnotatedScreenshot } from "@/components/annotated-screenshot";
import { ApiReferenceGroup, ApiReferenceWebhooks } from "@/components/api-reference-section";
import { DocsHub } from "@/components/docs-hub";

export function getMDXComponents(components?: MDXComponents): MDXComponents {
    return {
        ...defaultMdxComponents,
        AnnotatedScreenshot,
        ApiReferenceGroup,
        ApiReferenceWebhooks,
        Card,
        Cards,
        DocsHub,
        ...components,
    };
}
