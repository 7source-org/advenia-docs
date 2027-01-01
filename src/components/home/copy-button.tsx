"use client";

import { Copy } from "lucide-react";
import { useEffect, useState } from "react";

interface CopyButtonProps {
    text: string;
    labels: { copy: string; copied: string; failed: string };
}

export function CopyButton({ text, labels }: CopyButtonProps) {
    const [state, setState] = useState<keyof CopyButtonProps["labels"]>("copy");

    useEffect(() => {
        if (state === "copy") return;
        const timer = setTimeout(() => setState("copy"), 2200);
        return () => clearTimeout(timer);
    }, [state]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setState("copied");
        } catch {
            setState("failed");
        }
    };

    return (
        <button type="button" className="text-link" onClick={copy}>
            <Copy className="icon" aria-hidden />
            <span aria-live="polite">{labels[state]}</span>
        </button>
    );
}
