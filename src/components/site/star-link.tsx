import { Star } from "lucide-react";
import { ADVENIA_REPOSITORY_URL, readStarCount } from "@/lib/github/stars";
import { fill } from "@/lib/home/fill";
import { SHELL_CONTENT } from "@/lib/home/shell";
import { toLanguageTag, type RouteLocale } from "@/lib/i18n/config";
import { GitHubMark } from "./github-mark";

export async function StarLink({ locale }: { locale: RouteLocale }) {
    const { askForStar, repository } = SHELL_CONTENT[locale].header;
    const stars = await readStarCount();
    const label = stars === null ? repository.noCount : fill(stars === 1 ? repository.one : repository.many, { count: stars });
    const shortCount =
        stars === null
            ? null
            : new Intl.NumberFormat(toLanguageTag(locale), { notation: "compact", maximumFractionDigits: 1 }).format(stars);

    return (
        <a className="star-link" href={ADVENIA_REPOSITORY_URL} target="_blank" rel="noopener noreferrer" title={label}>
            <GitHubMark />
            <span className="sr-only">{label}</span>
            <span className="star-link__ask" aria-hidden>
                {askForStar}
            </span>
            {shortCount !== null && (
                <>
                    <Star className="icon star" aria-hidden />
                    <b aria-hidden>{shortCount}</b>
                </>
            )}
        </a>
    );
}
