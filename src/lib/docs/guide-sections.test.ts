import { evaluate } from "@mdx-js/mdx";
import { remarkGfm, remarkHeading } from "fumadocs-core/mdx-plugins";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as runtime from "react/jsx-runtime";
import { describe, expect, it } from "vitest";
import { rehypeGuideSections } from "./guide-sections";

const GuideIcon = ({ name }: { name: string }) => createElement("i", null, name);
const ApiReferenceGroup = () => null;

async function render(markdown: string, path = "content/docs/members/guide.mdx"): Promise<string> {
    const { default: Guide } = await evaluate(
        { value: markdown, path },
        { ...runtime, remarkPlugins: [remarkGfm, remarkHeading], rehypePlugins: [rehypeGuideSections] },
    );
    return renderToStaticMarkup(createElement(Guide, { components: { GuideIcon, ApiReferenceGroup } })).replace(/\n\s*/g, "");
}

describe("the shape of a guide", () => {
    it("joins prerequisites and permissions in one part that opens, in the language of the file", async () => {
        const guide =
            "Intro\n\n## Objetivo [#goal]\n\nServir\n\n## Antes [#prerequisites]\n\nA\n\n## Quem [#permissions]\n\nB\n\n## Passos [#steps]\n\nC";
        const html = await render(guide, "content/docs/members/guide.pt.mdx");
        expect(html).toContain('<div class="guide-intro"><p>Intro</p></div><section class="guide-goal"><h2 id="goal" class="sr-only">');
        expect(html).toContain("<summary><i>before</i><span>Antes de começar</span><i>chevron</i></summary>");
        expect(html).toMatch(/<details class="guide-before">.*id="prerequisites".*id="permissions".*<\/details><section><h2 id="steps">/);
        expect(await render(guide, "content/docs/instance-administrators/guide.pt.mdx")).toContain(
            '<details class="guide-before" open="">',
        );
    });

    it("opens each problem from its bold opening, in loose and tight lists", async () => {
        const tight = await render("## Problems [#common-problems]\n\n- **No button:** ask the leader.\n- Plain item");
        expect(tight).toContain("<summary><span>No button</span><i>chevron</i></summary><div><p>ask the leader.</p></div>");
        expect(tight).toContain('<div class="disclosures__plain">Plain item</div>');
        const loose = await render("## Problems [#common-problems]\n\n- **No button?** Ask.\n\n    1. One\n\n- **Other**\n\n    Text");
        expect(loose).toMatch(/<span>No button\?<\/span>.*<p>Ask\.<\/p><ol/);
        expect(loose).toContain("<span>Other</span><i>chevron</i></summary><div><p>Text</p></div>");
    });

    it("turns questions into parts that open and keeps their ids", async () => {
        const html = await render("## FAQ [#faq]\n\n### Is it free? [#free]\n\nYes.\n\n### Why? [#why]\n\nBecause.");
        expect(html).toContain(
            '<details id="free"><summary><span>Is it free?</span><i>chevron</i></summary><div><p>Yes.</p></div></details>',
        );
        expect(html).toContain('<details id="why">');
    });

    it("numbers steps from the number in the file", async () => {
        expect(await render("3. Three\n4. Four")).toContain('<ol start="3" class="steps-list" style="counter-reset:step 2">');
    });

    it("turns lists of guides into cards, and leaves other lists alone", async () => {
        expect(await render("- [Swap](/swap) — Ask **first**\n- [Help](/help)")).toBe(
            '<div class="guide-intro"><div class="link-cards"><a href="/swap"><b>Swap</b><span>Ask <strong>first</strong></span></a><a href="/help"><b>Help</b></a></div></div>',
        );
        expect(await render("- [Swap](/swap) — One\n- Two")).toContain("<ul>");
    });

    it("keeps every table inside the page", async () => {
        const narrow = await render("| A | B |\n| - | - |\n| 1 | `LONG_NAME` |");
        expect(narrow).toContain('<div class="table-box" data-columns="2"><table>');
        expect(narrow).toContain('<td data-label="A">A 1</td><td data-label="B"><code>LONG_<wbr/>NAME</code></td>');
        const wide = await render("| A | B | C | D | E |\n| - | - | - | - | - |\n| a | b | c | d | e |");
        expect(wide).toContain('data-columns="5" data-cards="true"');
    });

    it("shows endpoints with their method and links them to the operation on reference pages", async () => {
        expect(await render("Call `GET /api/v1/me`")).toContain(
            '<span class="endpoint"><span class="method" data-method="get">GET</span><code>/api/v1/me</code></span>',
        );
        expect(await render("- `GET /api/v1/me`\n\n<ApiReferenceGroup />")).toContain('<a class="endpoint" href="#get-api-v1-me">');
    });

    it("offers the recipes before the first one", async () => {
        const html = await render("## Recipe 1: Local [#local]\n\nA\n\n## Recipe 2: Server [#server]\n\nB");
        expect(html).toMatch(/^<nav class="recipes".*href="#local".*<b>Local<\/b>.*href="#server".*<\/nav><section><h2 id="local">/);
    });

    it("makes one entry for each glossary term, with its links apart", async () => {
        const path = "content/docs/glossary/index.pt.mdx";
        const html = await render("## Papéis [#roles]\n\n### Login [#login]\n\nO acesso. Veja também: [Entrar](/entrar).", path);
        expect(html).toContain(
            '<article class="term" data-term="true"><h3 id="login">Login</h3><p>O acesso.<span class="term__links">Veja também: <a href="/entrar">Entrar</a>.</span></p></article>',
        );
    });
});
