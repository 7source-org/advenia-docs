import type { ReactNode } from "react";
import { SYMBOL_PATH } from "@/components/brand-logo";
import type { HomeContent } from "@/lib/home/types";

type CostPart = keyof HomeContent["cost"]["parts"];

function drawings(domain: string): Record<CostPart, ReactNode> {
    return {
        system: (
            <>
                <path className="draw-box" d="M36 78h128v88a14 14 0 0 1-14 14H50a14 14 0 0 1-14-14z" />
                <rect className="draw-lid" x="26" y="50" width="148" height="34" rx="10" />
                <path className="draw-ribbon" d="M100 50C84 14 46 18 56 38c6 11 28 12 44 12 16 0 38-1 44-12 10-20-28-24-44 12z" />
                <path className="draw-paper" transform="translate(64 96) scale(.31)" d={SYMBOL_PATH} />
            </>
        ),
        server: (
            <g transform="translate(-34 -29) scale(.55)">
                <path className="draw-wall" d="M118 180h250v200H118z" />
                <path className="draw-wall-side" d="M318 180h50v200h-50z" />
                <path className="draw-roof" d="M90 192 243 62l153 130-20 22L243 101 110 214z" />
                <path className="draw-roof" d="M306 78h34v64l-34-29z" />
                <circle className="draw-wall-side draw-smoke" cx="323" cy="58" r="9" />
                <circle className="draw-wall-side draw-smoke draw-smoke--late" cx="323" cy="58" r="12" />
                <rect className="draw-window" x="146" y="222" width="104" height="82" rx="14" />
                <rect className="draw-lamp" x="146" y="222" width="104" height="82" rx="14" />
                <path className="draw-paper" transform="translate(163 228) scale(.27)" d={SYMBOL_PATH} />
                <path className="draw-door" d="M274 252a10 10 0 0 1 10-10h44a10 10 0 0 1 10 10v128h-64z" />
                <circle className="draw-paper" cx="326" cy="316" r="4" />
            </g>
        ),
        address: (
            <>
                <path className="draw-roof" d="M95 90h10v90H95z" />
                <rect className="draw-roof" x="12" y="50" width="176" height="54" rx="13" />
                <text className="draw-sign" x="100" y="84" textAnchor="middle" fontSize="21" fontWeight="600">
                    {domain}
                </text>
            </>
        ),
        mail: (
            <g transform="translate(-452 -259) scale(1.15)">
                <path className="draw-roof" d="M456 300h9v82h-9z" />
                <path className="draw-wall" d="M420 264a24 24 0 0 1 24-24h46a24 24 0 0 1 24 24v42h-94z" />
                <path className="draw-wall-side" d="M420 264a24 24 0 0 1 48 0v42h-48z" />
                <path className="draw-flag" d="M514 270v-42h26v16h-18v26z" />
                <g className="draw-letter">
                    <rect x="428" y="262" width="38" height="26" rx="4" />
                    <path d="m430 266 17 12 17-12" />
                </g>
            </g>
        ),
        extras: (
            <>
                <rect className="draw-roof" x="54" y="14" width="92" height="166" rx="18" />
                <rect className="draw-wall" x="62" y="24" width="76" height="146" rx="10" />
                <rect className="draw-reply" x="84" y="38" width="46" height="24" rx="9" />
                <rect className="draw-window" x="70" y="72" width="54" height="36" rx="9" />
                <path
                    className="draw-paper"
                    d="M97 78l3.400 8.600 8.600 3.400-8.600 3.400-3.400 8.600-3.400-8.600-8.600-3.400 8.600-3.400z"
                />
                <rect className="draw-reply" x="92" y="118" width="38" height="24" rx="9" />
            </>
        ),
    };
}

export function CostDrawing({ part, domain }: { part: CostPart; domain: string }) {
    return (
        <svg className="cost__drawing" viewBox="0 0 200 180" aria-hidden>
            {drawings(domain)[part]}
        </svg>
    );
}
