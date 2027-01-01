"use client";

import { createHighlights } from "fumadocs-core/highlight/highlights";
import { useCodeUsage, useOperation } from "fumadocs-openapi/operation";
import { createOpenAPIPage, type OpenAPIPageProps_Spec } from "fumadocs-openapi/ui";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock.core";
import { createContext, useContext, useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { CODE_THEME } from "@/lib/docs/code-theme";
import type { DocsContent } from "@/lib/docs/content-types";
import { createAdveniaCodeUsageRegistry } from "@/lib/openapi/code-samples";
import { toOperationId } from "@/lib/openapi/operation-id";
import { CodeText, CopyCode } from "../code-box";

const highlighter = createHighlights({ theme: CODE_THEME, themes: undefined });
const CodeContentContext = createContext<DocsContent["code"] | null>(null);

/**
 * The Fumadocs API pages with our layout. The playground is off, so the page cannot ask for a key or send a request.
 */
const OpenAPIPage = createOpenAPIPage({
    playground: { enabled: false },
    codeUsages: createAdveniaCodeUsageRegistry(),
    highlighter,
    showResponseSchema: true,
    content: {
        renderAPIExampleUsageTabs: () => <ExampleTabs />,
        renderOperationLayout: (slots, { path, method, operation }) => (
            <OperationLayout
                id={toOperationId(method, path)}
                title={operation.summary ?? path}
                endpoint={<Endpoint method={method} path={path} />}
                example={slots.apiExample}>
                {slots.description}
                {slots.authSchemes}
                {slots.parameters}
                {slots.body}
                {slots.responses}
            </OperationLayout>
        ),
        renderWebhookLayout: (slots) => (
            <WebhookLayout example={slots.requests}>
                {slots.description}
                {slots.parameters}
                {slots.body}
                {slots.responses}
            </WebhookLayout>
        ),
    },
});

type OperationsProps = Pick<OpenAPIPageProps_Spec, "operations" | "webhooks" | "payload"> & { code: DocsContent["code"] };

export function Operations({ code, ...page }: OperationsProps) {
    return (
        <CodeContentContext value={code}>
            <OpenAPIPage {...page} showDescription />
        </CodeContentContext>
    );
}

interface OperationLayoutProps {
    id: string;
    title: string;
    endpoint?: ReactNode;
    example: ReactNode;
    children: ReactNode;
}

function OperationLayout({ id, title, endpoint, example, children }: OperationLayoutProps) {
    return (
        <section className="operation">
            <div className="operation__text">
                <h3 id={id}>{title}</h3>
                {endpoint}
                {children}
            </div>
            <div className="operation__example">{example}</div>
        </section>
    );
}

function WebhookLayout({ example, children }: Pick<OperationLayoutProps, "example" | "children">) {
    const { path } = useOperation();
    return (
        <OperationLayout id={toOperationId("webhook", path)} title={path} example={example}>
            {children}
        </OperationLayout>
    );
}

function Endpoint({ method, path }: { method: string; path: string }) {
    return (
        <p className="endpoint endpoint--large">
            <span className="method" data-method={method}>
                {method.toUpperCase()}
            </span>
            <code>{path.split(/(\{\w+\})/).map((part, index) => (index % 2 === 1 ? <var key={index}>{part}</var> : part))}</code>
        </p>
    );
}

function ExampleTabs() {
    const { codeUsages } = useOperation();
    const content = useContext(CodeContentContext)!;
    const generators = [...codeUsages.map()];
    const [selected, setSelected] = useState(generators[0]![0]);
    const code = useCodeUsage(selected) ?? "";
    const base = useId();

    const moveWithArrows = (event: KeyboardEvent) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        const index = generators.findIndex(([id]) => id === selected);
        const [next] = generators[(index + step + generators.length) % generators.length]!;
        setSelected(next);
        document.getElementById(`${base}-${next}`)?.focus();
    };

    return (
        <div className="code-box">
            <div className="code-box__top code-box__top--tabs">
                <div role="tablist" aria-label={content.label}>
                    {generators.map(([id, generator]) => (
                        <button
                            key={id}
                            id={`${base}-${id}`}
                            type="button"
                            role="tab"
                            aria-selected={id === selected}
                            aria-controls={`${base}-panel`}
                            tabIndex={id === selected ? 0 : -1}
                            onClick={() => setSelected(id)}
                            onKeyDown={moveWithArrows}>
                            {generator.label ?? generator.lang}
                        </button>
                    ))}
                </div>
                <CopyCode content={content} read={() => code} />
            </div>
            <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-${selected}`}>
                <DynamicCodeBlock
                    highlighter={highlighter}
                    lang={codeUsages.map().get(selected)?.lang ?? "text"}
                    code={code}
                    components={{ pre: ({ children }) => <CodeText>{children}</CodeText> }}
                />
            </div>
        </div>
    );
}
