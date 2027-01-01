"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFetchSearch } from "fumadocs-core/search/client";
import { createContext, useContext, useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import type { DocsContent } from "@/lib/docs/content-types";
import type { DocsSection } from "@/lib/docs/sections";
import { fill } from "@/lib/home/fill";
import { toSearchEntries, type SearchEntry } from "@/lib/search/entries";
import type { RouteLocale } from "@/lib/i18n/config";
import { Dialog } from "./dialog";
import { SECTION_ICONS } from "./section-icons";

const OpenSearchContext = createContext<() => void>(() => {});

interface SearchProviderProps {
    locale: RouteLocale;
    content: DocsContent["search"];
    sections: DocsSection[];
    popular: string[];
    troubleshootingUrl: string;
    children: ReactNode;
}

export function SearchProvider({ children, ...search }: SearchProviderProps) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const openOnShortcut = (event: globalThis.KeyboardEvent) => {
            if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
            event.preventDefault();
            setOpen(true);
        };
        document.addEventListener("keydown", openOnShortcut);
        return () => document.removeEventListener("keydown", openOnShortcut);
    }, []);

    const openSearch = useMemo(() => () => setOpen(true), []);
    const close = () => setOpen(false);

    return (
        <OpenSearchContext value={openSearch}>
            {children}
            <Dialog open={open} onClose={close} label={search.content.open} closeLabel={search.content.close} className="docs-search">
                <SearchPanel {...search} onLeave={close} />
            </Dialog>
        </OpenSearchContext>
    );
}

export function SearchButton({ className, children }: { className: string; children: ReactNode }) {
    return (
        <button type="button" className={className} onClick={useContext(OpenSearchContext)}>
            <Search className="icon" aria-hidden />
            {children}
        </button>
    );
}

type SearchPanelProps = Omit<SearchProviderProps, "children"> & { onLeave: () => void };

function SearchPanel({ locale, content, sections, popular, troubleshootingUrl, onLeave }: SearchPanelProps) {
    const router = useRouter();
    const { search, onSearchChange, isLoading, data, error } = useFetchSearch({ locale });
    const [active, setActive] = useState(0);
    const hasQuery = search.trim().length > 0;
    const found = data?.items;

    const entries = useMemo(() => {
        const results = hasQuery
            ? (found ?? []).filter((item) => item.type !== "table")
            : popular.map((url) => ({ type: "page" as const, url, content: "" }));
        return toSearchEntries(results, sections);
    }, [found, hasQuery, popular, sections]);

    const moveWithArrows = (event: KeyboardEvent) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (step && entries.length > 0) {
            event.preventDefault();
            const next = (active + step + entries.length) % entries.length;
            setActive(next);
            document.getElementById(`search-result-${next}`)?.scrollIntoView({ block: "nearest", behavior: "instant" });
        }
        const chosen = entries[active];
        if (event.key === "Enter" && chosen && !isLoading) {
            event.preventDefault();
            onLeave();
            if (!openOnThisPage(chosen.url)) router.push(chosen.url);
        }
    };

    return (
        <>
            <div className="docs-search__field">
                <Search className="icon" aria-hidden />
                <input
                    type="search"
                    role="combobox"
                    // eslint-disable-next-line jsx-a11y/no-autofocus -- the person opened this dialog to type
                    autoFocus
                    autoComplete="off"
                    aria-label={content.question}
                    aria-expanded={entries.length > 0}
                    aria-controls="search-results"
                    aria-activedescendant={entries.length > 0 ? `search-result-${active}` : undefined}
                    placeholder={content.question}
                    value={search}
                    maxLength={200}
                    onChange={(event) => {
                        setActive(0);
                        onSearchChange(event.target.value);
                    }}
                    onKeyDown={moveWithArrows}
                />
            </div>
            <div className="docs-search__results">
                {!hasQuery && <p>{content.popular}</p>}
                <div id="search-results" role="listbox" aria-label={hasQuery ? content.open : content.popular}>
                    {entries.map((entry, index) => (
                        <ResultLink
                            key={`${entry.url} ${entry.title}`}
                            id={`search-result-${index}`}
                            entry={entry}
                            active={index === active}
                            onPoint={() => setActive(index)}
                            onLeave={onLeave}
                        />
                    ))}
                </div>
                <div role="status">
                    {hasQuery && entries.length === 0 && (isLoading || (!found && !error)) && <p>{content.loading}</p>}
                    {hasQuery && error && !isLoading && <p>{content.failed}</p>}
                    {hasQuery && entries.length === 0 && found && !isLoading && !error && (
                        <p>
                            {fill(content.empty, { query: search.trim() })}{" "}
                            <Link href={troubleshootingUrl} onClick={onLeave}>
                                {content.emptyLink}
                            </Link>
                            .
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}

/** A section of the open guide needs a real hash change, which opens it when it is closed. The router makes none. */
function openOnThisPage(url: string): boolean {
    const target = new URL(url, window.location.href);
    if (target.pathname !== window.location.pathname || !target.hash) return false;
    if (target.hash === window.location.hash) window.dispatchEvent(new Event("hashchange"));
    else window.location.hash = target.hash;
    return true;
}

interface ResultLinkProps {
    id: string;
    entry: SearchEntry;
    active: boolean;
    onPoint: () => void;
    onLeave: () => void;
}

function ResultLink({ id, entry, active, onPoint, onLeave }: ResultLinkProps) {
    const Icon = SECTION_ICONS[entry.section];
    return (
        <Link
            id={id}
            role="option"
            aria-selected={active}
            tabIndex={-1}
            prefetch={false}
            href={entry.url}
            onClick={(event) => {
                onLeave();
                if (!event.metaKey && !event.ctrlKey && !event.shiftKey && openOnThisPage(entry.url)) event.preventDefault();
            }}
            onPointerMove={onPoint}>
            <Icon className="icon" aria-hidden />
            <span>
                <b>{entry.title}</b>
                <small>{entry.place}</small>
            </span>
        </Link>
    );
}
