import { Card, Cards } from "fumadocs-ui/components/card";
import { getDocsCategories, getDocsStartingPaths } from "@/lib/docs/navigation";
import type { RouteLocale } from "@/lib/i18n/config";

export function DocsHub({ locale }: { locale: RouteLocale }) {
    return (
        <Cards>
            {[...getDocsStartingPaths(locale), ...getDocsCategories(locale)].map(({ id, title, description, href }) => (
                <Card key={id} title={title} description={description} href={href} />
            ))}
        </Cards>
    );
}
