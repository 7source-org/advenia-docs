"use client";

import { Copy } from "lucide-react";
import { useCopy, type CopyState } from "@/lib/use-copy";

interface CopyButtonProps {
    text: string;
    labels: Record<CopyState, string>;
}

export function CopyButton({ text, labels }: CopyButtonProps) {
    const [state, copy] = useCopy(() => text);
    return (
        <button type="button" className="text-link" onClick={copy}>
            <Copy className="icon" aria-hidden />
            <span aria-live="polite">{labels[state]}</span>
        </button>
    );
}
