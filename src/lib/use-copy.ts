import { useEffect, useState } from "react";

export type CopyState = "copy" | "copied" | "failed";

/** Copies a text and keeps the result for two seconds, so the button can confirm it. */
export function useCopy(read: () => string): [CopyState, () => Promise<void>] {
    const [state, setState] = useState<CopyState>("copy");

    useEffect(() => {
        if (state === "copy") return;
        const timer = setTimeout(() => setState("copy"), 2200);
        return () => clearTimeout(timer);
    }, [state]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(read());
            setState("copied");
        } catch {
            setState("failed");
        }
    };

    return [state, copy];
}
