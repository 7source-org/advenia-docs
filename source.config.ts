import { defineConfig } from "fumadocs-mdx/config";
import { CODE_THEME } from "./src/lib/docs/code-theme";
import { rehypeGuideSections } from "./src/lib/docs/guide-sections";

export default defineConfig({
    mdxOptions: {
        preset: "fumadocs",
        rehypeCodeOptions: { theme: CODE_THEME, themes: undefined, icon: false, tab: false, addLanguageClass: true },
        // After the Fumadocs plugins, so headings have ids and the table of contents is already read.
        rehypePlugins: (plugins) => [...plugins, rehypeGuideSections],
    },
});
