import type { MetadataRoute } from "next";
import { buildSitemapEntries } from "@/lib/seo/metadata";
import { getSiteRouteMap } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
    return buildSitemapEntries(getSiteRouteMap());
}
