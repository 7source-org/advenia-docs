import axe from "axe-core";
import { chromium, type BrowserContextOptions, type Page } from "playwright";
import { LOCALE_COOKIE_NAME, toLanguageTag, type RouteLocale } from "../../src/lib/i18n/config";
import { assertCheck } from "../../src/lib/verification/http-checks";
import { deploymentContext } from "../deployment-context";
import { forEachInParallel } from "./pool";

const PAGES: Record<RouteLocale, { guide: string; swaps: string; reference: string; others: string[] }> = {
    en: {
        guide: "/en/docs/members/unavailability",
        swaps: "/en/docs/members/swap-schedule",
        reference: "/en/docs/reference/swaps",
        others: ["/en/docs/installation", "/en/docs/troubleshooting", "/en/docs/glossary"],
    },
    pt: {
        guide: "/pt/docs/membros/indisponibilidade",
        swaps: "/pt/docs/membros/troca-de-escala",
        reference: "/pt/docs/referencia/trocas-e-repasses",
        others: ["/pt/docs/instalacao", "/pt/docs/solucao-de-problemas", "/pt/docs/glossario"],
    },
    es: {
        guide: "/es/docs/miembros/indisponibilidad",
        swaps: "/es/docs/miembros/intercambio-de-turno",
        reference: "/es/docs/referencia/intercambios-y-relevos",
        others: ["/es/docs/instalacion", "/es/docs/solucion-de-problemas", "/es/docs/glosario"],
    },
};
const LOCALES = Object.keys(PAGES) as RouteLocale[];
const UNKNOWN_PAGE = "no-such-page";
const PHONE = { width: 390, height: 844 };
const WIDTHS = [320, 360, 768, 1024, 1440];

type Journey = (page: Page) => Promise<void>;

/** What a visitor does with the mouse and the keyboard. Each one starts in a new browser session. */
const JOURNEYS: Record<string, { options?: BrowserContextOptions; run: Journey }> = {
    "changes the language and remembers it": {
        run: async (page) => {
            await page.goto("/pt");
            await page.locator(".site-header .language-menu summary").click();
            await page.locator(".site-header .language-menu a", { hasText: /espa/i }).click();
            await page.waitForURL("**/es");
            await page.locator('html[lang="es-419"]').waitFor();
            const cookies = await page.context().cookies();
            assertCheck(cookies.find(({ name }) => name === LOCALE_COOKIE_NAME)?.value === "es", "The language was not saved");
            await page.goto("/docs");
            await page.waitForURL("**/es/docs");
        },
    },
    "keeps the guide and the section in another language": {
        run: async (page) => {
            await page.goto(`${PAGES.pt.guide}#prerequisites`);
            await page.locator(".docs-side .language-menu summary").click();
            await page.locator(".docs-side .language-menu a", { hasText: "English" }).click();
            await page.waitForURL(`**${PAGES.en.guide}#prerequisites`);
        },
    },
    "keeps the chosen theme": {
        options: { colorScheme: "light" },
        run: async (page) => {
            await page.goto("/en");
            await page.locator("html.light").waitFor();
            await page.locator(".site-header__controls > .round-button").click();
            await page.locator("html.dark").waitFor();
            await page.goto("/en/docs");
            await page.locator("html.dark").waitFor();
        },
    },
    "pauses everything that moves": {
        run: async (page) => {
            await page.goto("/en");
            // The server sends the page paused, so a click before the scripts take over would be lost.
            await page.locator('[data-motion="playing"]').waitFor();
            await page.locator(".pause-button").first().click();
            await page.locator('[data-motion="paused"]').waitFor();
            // Short color transitions may still be ending. Anything that runs for longer was not paused.
            await page.waitForTimeout(1000);
            const running = await page.evaluate(
                () => document.getAnimations().filter((animation) => animation.playState === "running").length,
            );
            assertCheck(running === 0, `${running} animations still run after the pause`);
            const before = await page.locator("main").innerText();
            await page.waitForTimeout(4000);
            assertCheck((await page.locator("main").innerText()) === before, "The text still changes after the pause");
        },
    },
    "finds a guide with the keyboard": {
        run: async (page) => {
            await page.goto("/en/docs", { waitUntil: "networkidle" });
            await page.keyboard.press("Control+k");
            await page.locator(".docs-search input").fill("swap with someone");
            await page.locator(`.docs-search [role="option"][aria-selected="true"][href="${PAGES.en.swaps}"]`).waitFor();
            await page.keyboard.press("Enter");
            await page.waitForURL(`**${PAGES.en.swaps}`);
            await page.locator(".docs-search[open]").waitFor({ state: "detached" });
        },
    },
    "opens the menu on a phone": {
        options: { viewport: PHONE },
        run: async (page) => {
            await page.goto(PAGES.es.guide, { waitUntil: "networkidle" });
            await page.locator(".docs-top button").last().click();
            await page.locator(`.docs-drawer [aria-current="page"][href="${PAGES.es.guide}"]`).waitFor();
            await page.locator(`.docs-drawer a[href="${PAGES.es.swaps}"]`).click();
            await page.waitForURL(`**${PAGES.es.swaps}`);
            await page.locator(".docs-drawer[open]").waitFor({ state: "detached" });
        },
    },
    "shows close-ups and the whole screen": {
        run: async (page) => {
            await page.goto(PAGES.pt.guide, { waitUntil: "networkidle" });
            const screen = page.locator("main .screen").first();
            await screen.scrollIntoViewIfNeeded();
            await screen.locator(".screen__crop .screen__mark").first().waitFor();
            await page.waitForFunction(() => (document.querySelector<HTMLImageElement>(".screen__crop img")?.naturalWidth ?? 0) > 0);
            await screen.locator(".screen__enlarge").click();
            await page.locator(".docs-viewer[open] .screen__number").first().waitFor();
            await page.keyboard.press("Escape");
            await page.locator(".docs-viewer[open]").waitFor({ state: "detached" });
        },
    },
    "opens a closed part and an old section name": {
        run: async (page) => {
            await page.goto(`${PAGES.pt.guide}#prerequisites`);
            await page.locator("details[open] #prerequisites, details[open]#prerequisites").waitFor();
            await page.goto("/pt/docs/membros/minha-escala#minha-escala-do-sabado");
            await page.waitForURL("**/consultar-escala#sabbath-assignment");
            await page.goto("/pt#depoimentos");
            await page.waitForURL("**/pt#getting-started");
            await page.goto("/en/docs");
            await page.goto("/pt#privacy");
            await page.waitForFunction(() => {
                const top = document.getElementById("privacy")?.getBoundingClientRect().top ?? -1;
                return window.location.hash === "#privacy" && top >= 0 && top < window.innerHeight;
            });
        },
    },
    "opens a closed part of the same guide from the search": {
        run: async (page) => {
            await page.goto(PAGES.en.guide, { waitUntil: "networkidle" });
            const part = page.locator("details:not([open]) #prerequisites, details:not([open])#prerequisites");
            await part.waitFor({ state: "attached" });
            await page.keyboard.press("Control+k");
            await page.locator(".docs-search input").fill("vacation unavailability prerequisites");
            await page.locator(`.docs-search [role="option"][href="${PAGES.en.guide}#prerequisites"]`).click();
            await part.waitFor({ state: "detached" });
        },
    },
    "copies a command": {
        options: { permissions: ["clipboard-read", "clipboard-write"] },
        run: async (page) => {
            await page.goto("/es/docs/instalacion", { waitUntil: "networkidle" });
            await page.locator(".copy-code").first().click();
            await page.locator('.copy-code[data-result="copied"]').waitFor();
            const copied = await page.evaluate(() => navigator.clipboard.readText());
            assertCheck(copied === (await page.locator(".code-box pre").first().textContent()), "The copied command is different");
        },
    },
    "filters the glossary": {
        run: async (page) => {
            await page.goto("/pt/docs/glossario", { waitUntil: "networkidle" });
            const terms = page.locator("[data-term]:visible");
            const all = await terms.count();
            await page.locator(".glossary-filter input").fill("indisponi");
            await page.waitForFunction((count) => document.querySelectorAll("[data-term]:not([hidden])").length < count, all);
            assertCheck((await terms.count()) > 0, "The glossary filter found nothing");
        },
    },
    "shows the API in four languages and sends nothing": {
        run: async (page) => {
            await page.goto(PAGES.en.reference, { waitUntil: "networkidle" });
            const example = page.locator(".operation .code-box").first();
            const shown = new Set<string>();
            for (const name of ["cURL", "JavaScript", "TypeScript", "Python"]) {
                await example.getByRole("tab", { name }).click();
                shown.add(await example.getByRole("tabpanel", { name }).innerText());
            }
            assertCheck(shown.size === 4, "The examples do not change with the language");
            assertCheck((await page.locator("main form").count()) === 0, "The API reference has a form");
        },
    },
    "returns from an unknown address": {
        run: async (page) => {
            for (const locale of LOCALES) {
                for (const path of [`/${locale}/${UNKNOWN_PAGE}`, `/${locale}/docs/${UNKNOWN_PAGE}`]) {
                    const response = await page.goto(path);
                    assertCheck(response?.status() === 404, `Expected 404 on ${path}, got ${response?.status()}`);
                    await page.locator(`html[lang="${toLanguageTag(locale)}"] main a[href="/${locale}/docs"]`).waitFor();
                }
            }
            await page.locator('main a[href="/es/docs"]').click();
            await page.waitForURL("**/es/docs");
        },
    },
};

const SCANS = LOCALES.flatMap((locale) =>
    (["light", "dark"] as const).map((theme) => ({
        locale,
        theme,
        paths: [
            `/${locale}`,
            `/${locale}/docs`,
            PAGES[locale].guide,
            PAGES[locale].reference,
            ...PAGES[locale].others,
            `/${locale}/${UNKNOWN_PAGE}`,
        ],
    })),
);

/** WCAG rules and sideways scrolling on each kind of page, in one language and theme. */
async function scan(page: Page, paths: string[]) {
    const problems: string[] = [];
    for (const path of paths) {
        await page.setViewportSize(PHONE);
        await page.goto(path, { waitUntil: "networkidle" });
        // The switches of the API reference get their names from the scripts. The scan reports those that never do.
        await page
            .waitForFunction(() => !document.querySelector('[role="switch"]:not([aria-labelledby], [aria-label])'), null, { timeout: 5000 })
            .catch(() => undefined);
        const pause = page.locator(".pause-button").first();
        if (await pause.count()) await pause.click();
        await page.evaluate(() => {
            for (const part of document.querySelectorAll("details:not(.language-menu)")) part.setAttribute("open", "");
        });
        // A color in the middle of its transition has the wrong contrast.
        await page.evaluate(() => Promise.allSettled(document.getAnimations().map(({ finished }) => finished)));
        await page.evaluate(axe.source);
        for (const viewport of [PHONE, { width: 1440, height: 900 }]) {
            await page.setViewportSize(viewport);
            const violations = await page.evaluate(async () => {
                const { axe: scanner } = window as unknown as { axe: typeof axe };
                const result = await scanner.run({
                    runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
                    resultTypes: ["violations"],
                });
                return result.violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(" ")).join(", ")}`);
            });
            problems.push(...violations.map((violation) => `${path} at ${viewport.width}px: ${violation.slice(0, 300)}`));
        }
        for (const width of WIDTHS) {
            await page.setViewportSize({ width, height: 900 });
            const wide = await page.evaluate(() => {
                const tables = [...document.querySelectorAll(".table-box")].filter((box) => box.scrollWidth > box.clientWidth + 1);
                return document.documentElement.scrollWidth > window.innerWidth || tables.length > 0;
            });
            if (wide) problems.push(`${path} at ${width}px scrolls sideways`);
        }
    }
    assertCheck(problems.length === 0, problems.join("\n  "));
}

export async function verifyInBrowser(baseUrl: string): Promise<string> {
    const browser = await chromium.launch();
    const failures: string[] = [];
    const inNewSession = async (name: string, options: BrowserContextOptions, run: Journey) => {
        const context = await deploymentContext(browser, baseUrl, { locale: "en", ...options });
        const page = await context.newPage();
        page.setDefaultTimeout(15_000);
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        try {
            await run(page);
            assertCheck(errors.length === 0, `Page errors: ${errors.join("; ")}`);
            console.log(`✓ ${name}`);
        } catch (error) {
            failures.push(`✗ ${name}\n  ${error instanceof Error ? error.message : error}`);
        } finally {
            await context.close();
        }
    };

    try {
        const checks = [
            ...Object.entries(JOURNEYS).map(
                ([name, { options = {}, run }]) =>
                    () =>
                        inNewSession(`A visitor ${name}`, options, run),
            ),
            ...SCANS.map(
                ({ locale, theme, paths }) =>
                    () =>
                        inNewSession(`Accessibility and width, ${locale}, ${theme}`, { colorScheme: theme }, (page) => scan(page, paths)),
            ),
        ];
        await forEachInParallel(checks, 4, (check) => check());
    } finally {
        await browser.close();
    }
    if (failures.length > 0) throw new Error(failures.join("\n"));
    return `${Object.keys(JOURNEYS).length} journeys, ${SCANS.length} accessibility scans`;
}
