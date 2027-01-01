"use client";

import { Check, Copy } from "lucide-react";
import { useRef, type ReactNode } from "react";
import type { DocsContent } from "@/lib/docs/content-types";
import { useCopy } from "@/lib/use-copy";

interface CodeBoxProps {
    title: string;
    content: DocsContent["code"];
    children: ReactNode;
}

export function CodeBox({ title, content, children }: CodeBoxProps) {
    const box = useRef<HTMLDivElement>(null);
    return (
        <div ref={box} className="code-box">
            <div className="code-box__top">
                <span>{title}</span>
                <CopyCode content={content} read={() => box.current?.querySelector("pre")?.textContent ?? ""} />
            </div>
            {children}
        </div>
    );
}

export function CodeText({ children }: { children: ReactNode }) {
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- lets the keyboard scroll long lines
    return <pre tabIndex={0}>{children}</pre>;
}

interface CopyCodeProps {
    content: DocsContent["code"];
    read: () => string;
}

export function CopyCode({ content, read }: CopyCodeProps) {
    const [state, copy] = useCopy(read);
    return (
        <button type="button" className="copy-code" data-result={state === "copy" ? undefined : state} onClick={copy}>
            {state === "copied" ? <Check className="icon" aria-hidden /> : <Copy className="icon" aria-hidden />}
            <span aria-live="polite">{content[state]}</span>
        </button>
    );
}
