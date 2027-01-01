"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { DocsContent } from "@/lib/docs/content-types";

const toPlain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Hides the terms without the typed word. The terms come ready from the server, so they also work without JavaScript. */
export function GlossaryFilter({ content }: { content: DocsContent["glossary"] }) {
    const [isEmpty, setIsEmpty] = useState(false);

    const filter = (word: string) => {
        const wanted = toPlain(word.trim());
        let found = 0;
        for (const section of document.querySelectorAll<HTMLElement>("[data-terms]")) {
            let foundHere = 0;
            for (const term of section.querySelectorAll<HTMLElement>("[data-term]")) {
                term.hidden = !toPlain(term.textContent ?? "").includes(wanted);
                if (!term.hidden) foundHere += 1;
            }
            section.hidden = foundHere === 0;
            found += foundHere;
        }
        setIsEmpty(found === 0);
    };

    return (
        <>
            <label className="glossary-filter">
                <Search className="icon" aria-hidden />
                <span className="sr-only">{content.filter}</span>
                <input type="search" placeholder={content.example} autoComplete="off" onChange={(event) => filter(event.target.value)} />
            </label>
            <p role="status">{isEmpty && content.empty}</p>
        </>
    );
}
