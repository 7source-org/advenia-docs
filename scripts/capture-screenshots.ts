import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";
import sharp from "sharp";
import { captureFrames, SHOWCASE_SCREENS, showcaseRoute } from "../src/lib/capture/frames";
import { cropAround, markAround, SCREEN_TARGETS, type CaptureMarks, type ScreenMarks } from "../src/lib/capture/marks";
import {
    CAPTURE_LOCALES,
    DESKTOP_CAPTURE_VIEWPORT,
    FORBIDDEN_DEV_OVERLAY_SELECTORS,
    getGuideCapturePolicies,
    validateCaptureManifest,
    verifyCaptureControlPolicy,
    type CaptureEntry,
    type CaptureLocale,
    type CaptureManifest,
    type CapturePersona,
    type CapturePostNavigationAction,
} from "../src/lib/capture/policy";
import { FICTIONAL_CHURCH_SPEC, churchSlugForLocale, resolveRepresentativePerson } from "../src/lib/fictional-church/spec";
import { RELEASE_MANIFEST } from "../src/lib/release/manifest";
import {
    nextSabbathDate,
    seedCanonicalFictionalChurchForLocale,
    signInOrSignUpPersona,
    type PersonaCredentials,
} from "./seed-fictional-church";

const PERSONA_PASSWORD = process.env.ADVENIA_CAPTURE_PASSWORD ?? "AdveniaCapture#2026!";

interface CliOptions {
    baseUrl: string;
    mailpitUrl: string;
    adminEmail: string;
    adminPassword: string;
    outDir: string;
    showcase: boolean;
    seed: boolean;
    reseed: boolean;
    isolateLocales: boolean;
}

function parseCliOptions(argv: string[]): CliOptions {
    let outDir = "artifacts/captures";
    let seed = false;
    let reseed = false;
    let isolateLocales = false;

    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === "--seed") {
            seed = true;
        } else if (arg === "--reseed") {
            seed = true;
            reseed = true;
        } else if (arg === "--isolate-locales") {
            seed = true;
            reseed = true;
            isolateLocales = true;
        } else if (arg === "--out" && argv[i + 1]) {
            outDir = argv[i + 1]!;
            i += 1;
        }
    }

    return {
        baseUrl: (process.env.ADVENIA_BASE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
        mailpitUrl: (process.env.ADVENIA_MAILPIT_URL ?? "http://localhost:8025").replace(/\/$/, ""),
        adminEmail: process.env.ADVENIA_ADMIN_EMAIL ?? "admin@example.com",
        adminPassword: process.env.ADVENIA_ADMIN_PASSWORD ?? "",
        outDir: path.resolve(process.cwd(), outDir),
        showcase: argv.includes("--showcase"),
        seed,
        reseed,
        isolateLocales,
    };
}

function credentialsForPersona(persona: CapturePersona, options: CliOptions): PersonaCredentials {
    if (persona === "instanceAdministrator") {
        return { name: "Instance Administrator", email: options.adminEmail, password: options.adminPassword };
    }
    const specPerson = resolveRepresentativePerson(FICTIONAL_CHURCH_SPEC, persona);
    return { name: specPerson.name, email: specPerson.email, password: PERSONA_PASSWORD };
}

async function collectVisibleSelectors(page: Page, selectors: readonly string[]): Promise<string[]> {
    const devOverlaySet = new Set<string>(FORBIDDEN_DEV_OVERLAY_SELECTORS);
    const visible: string[] = [];
    for (const selector of selectors) {
        if (devOverlaySet.has(selector)) {
            const existsInDom = await page.evaluate((sel) => document.querySelector(sel) !== null, selector).catch(() => false);
            if (existsInDom) visible.push(selector);
            continue;
        }
        const isVisible = await page
            .locator(selector)
            .first()
            .isVisible()
            .catch(() => false);
        if (isVisible) visible.push(selector);
    }
    return visible;
}

async function navigateToHrefAndAwaitHeading(
    page: Page,
    href: string | null,
    headingName: string,
    missingHrefMessage: string,
): Promise<number | undefined> {
    if (!href) {
        throw new Error(missingHrefMessage);
    }
    const response = await page.goto(href, { waitUntil: "networkidle" });
    await page.getByRole("heading", { level: 1, name: headingName }).waitFor({ state: "visible", timeout: 10_000 });
    return response?.status();
}

async function runPostNavigationAction(
    page: Page,
    action: CapturePostNavigationAction,
    locale: CaptureLocale,
): Promise<number | undefined> {
    const soundMinistry = FICTIONAL_CHURCH_SPEC.ministries.find((m) => m.id === "sound");
    const soundName = soundMinistry?.localizedNames[locale] ?? "Sound & Media";

    if (action === "open-sound-ministry") {
        const href = await page.getByRole("link", { name: soundName }).first().getAttribute("href");
        return navigateToHrefAndAwaitHeading(page, href, soundName, `Could not find link href for ministry "${soundName}" (${locale}).`);
    }

    if (action === "open-draft-schedule") {
        const vespersService = FICTIONAL_CHURCH_SPEC.services.find((s) => s.id === "vespers-special");
        const vespersName = vespersService?.localizedNames[locale] ?? "Youth Vespers";
        if (vespersService) {
            const month = nextSabbathDate(vespersService.offsetWeeksFromNextSabbath, vespersService.weekday).slice(0, 7);
            await page.goto(page.url().split("?")[0] + "?month=" + month, { waitUntil: "networkidle" });
        }
        const draftLabel = locale === "pt-BR" ? "Rascunho" : locale === "es-419" ? "Borrador" : "Draft";
        const draftRow = page.locator("li, div").filter({ hasText: draftLabel }).filter({ hasText: soundName }).last();
        const candidate = draftRow.getByRole("link", { name: soundName }).first();
        let href = (await candidate.isVisible().catch(() => false)) ? await candidate.getAttribute("href") : null;
        if (!href) {
            const vespersCard = page.locator("section, article, div").filter({ hasText: vespersName }).last();
            href = await vespersCard.getByRole("link", { name: soundName }).first().getAttribute("href");
        }
        return navigateToHrefAndAwaitHeading(
            page,
            href,
            soundName,
            `Could not find Draft schedule href for "${soundName}" on "${vespersName}" (${locale}).`,
        );
    }

    if (action === "select-first-swap") {
        const swapPartnerId = FICTIONAL_CHURCH_SPEC.swaps[0]?.partnerId;
        const partnerName = FICTIONAL_CHURCH_SPEC.people.find((p) => p.id === swapPartnerId)?.name ?? "Sofia Almeida";
        const requestButton = page.locator("main").getByRole("button").filter({ hasText: partnerName }).first();
        if (await requestButton.isVisible().catch(() => false)) {
            await requestButton.click();
            await page.waitForLoadState("networkidle");
        }
        return undefined;
    }

    if (action === "open-first-conversation") {
        const conversations = { en: "Conversations", "pt-BR": "Conversas", "es-419": "Conversaciones" }[locale];
        await page.getByRole("main").getByRole("button", { name: conversations, exact: true }).click();
        await page.locator("li[data-conversation] button").first().click();
        await page.locator("main article").last().waitFor({ state: "visible", timeout: 10_000 });
        await page.waitForLoadState("networkidle");
        return undefined;
    }

    if (action === "open-unified-schedule") {
        const sabbathService = FICTIONAL_CHURCH_SPEC.services.find((s) => s.id === "sabbath-worship-first");
        const sabbathName = sabbathService?.localizedNames[locale] ?? "Sabbath Divine Worship";
        const href = await page.locator("main").getByRole("link", { name: sabbathName }).first().getAttribute("href");
        return navigateToHrefAndAwaitHeading(
            page,
            href,
            sabbathName,
            `Could not find Unified Schedule link href for "${sabbathName}" (${locale}).`,
        );
    }

    return undefined;
}

/** Headings, paragraphs and list items fill their row, so the mark goes around their content instead. */
function elementBox(element: Element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { x, y, width, height } = (element.matches("h1, h2, h3, p, li:not(:has(button))") ? range : element).getBoundingClientRect();
    return width > 0 && height > 0 ? { x, y, width, height } : null;
}

/** Measures every target of a screen, on a page tall enough to show them all. Leaves the page at that height. */
async function measureMarks(page: Page, screenId: string): Promise<ScreenMarks> {
    const targets = Object.entries(SCREEN_TARGETS[screenId] ?? {});
    const measure = () =>
        Promise.all(
            targets.map(async ([name, selectors]) => {
                const boxes = await Promise.all(
                    selectors.map(async (selector) => {
                        const box = await page
                            .locator(selector)
                            .first()
                            .evaluate(elementBox, null, { timeout: 5_000 })
                            .catch(() => null);
                        if (!box) throw new Error(`Screen "${screenId}" has no element for the target "${name}": ${selector}`);
                        return box;
                    }),
                );
                return { name, boxes };
            }),
        );

    const { width } = DESKTOP_CAPTURE_VIEWPORT;
    const bottom = Math.max(0, ...(await measure()).flatMap(({ boxes }) => boxes.map((box) => box.y + box.height)));
    const height = Math.max(DESKTOP_CAPTURE_VIEWPORT.height, Math.ceil(bottom) + 40);
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    return {
        height,
        targets: Object.fromEntries((await measure()).map(({ name, boxes }) => [name, markAround(boxes, { width, height })])),
    };
}

/** One close-up for each target, at twice the size so the text stays sharp. */
async function captureCrops(page: Page, marks: ScreenMarks, toFile: (target: string) => string): Promise<void> {
    for (const [target, mark] of Object.entries(marks.targets)) {
        const [x, y, width, height] = cropAround(mark, { width: DESKTOP_CAPTURE_VIEWPORT.width, height: marks.height });
        const image = await page.screenshot({ clip: { x, y, width, height } });
        await sharp(image).webp({ quality: 82 }).toFile(toFile(target));
    }
}

async function deleteExistingSeededChurches(
    browser: Awaited<ReturnType<typeof chromium.launch>>,
    options: CliOptions,
    slugsToDelete: readonly string[],
): Promise<void> {
    const adminContext = await signInOrSignUpPersona(
        browser,
        options.baseUrl,
        credentialsForPersona("instanceAdministrator", options),
        false,
    );
    try {
        const res = await adminContext.request.get("/api/v1/churches?pageSize=100");
        if (!res.ok()) return;
        const payload = (await res.json()) as { data?: Array<{ id: string; slug: string; name: string }> };
        for (const church of payload.data ?? []) {
            if (slugsToDelete.includes(church.slug)) {
                await adminContext.request.delete(`/api/v1/churches/${church.id}`, { data: { name: church.name } });
            }
        }
    } finally {
        await adminContext.close();
    }
}

async function runCapture(options: CliOptions): Promise<void> {
    mkdirSync(options.outDir, { recursive: true });

    const browser = await chromium.launch({ headless: true });
    try {
        const captures: CaptureEntry[] = [];
        const marks: CaptureMarks = {};
        const personas: CapturePersona[] = ["member", "ministryLeader", "churchAdministrator", "instanceAdministrator"];
        const allLocaleSlugs = CAPTURE_LOCALES.map((loc) => churchSlugForLocale(loc));

        const seedLocale = (locale: CaptureLocale, reseed: boolean) =>
            seedCanonicalFictionalChurchForLocale(browser, locale, {
                baseUrl: options.baseUrl,
                mailpitUrl: options.mailpitUrl,
                admin: credentialsForPersona("instanceAdministrator", options),
                personaPassword: PERSONA_PASSWORD,
                skipAssistant: options.showcase,
                reseed,
            });

        if (options.seed && !options.isolateLocales) {
            for (const locale of CAPTURE_LOCALES) {
                await seedLocale(locale, options.reseed);
            }
        }

        const captureForLocale = async (locale: CaptureLocale) => {
            const localeSlug = churchSlugForLocale(locale);
            for (const persona of personas) {
                const policies = getGuideCapturePolicies(localeSlug)
                    .filter((p) => p.persona === persona)
                    .flatMap((policy) => captureFrames(policy.id, locale, options.showcase).map((frame) => ({ policy, frame })));
                if (policies.length === 0) continue;

                const creds = credentialsForPersona(persona, options);
                const context = await signInOrSignUpPersona(browser, options.baseUrl, creds, false, options.showcase ? 1 : 2);
                try {
                    const prefRes = await context.request.patch("/api/v1/me/preferences", {
                        data: { locale },
                    });
                    if (!prefRes.ok()) {
                        throw new Error(`Failed to set locale ${locale} for ${persona} (HTTP ${prefRes.status()}).`);
                    }

                    const page = await context.newPage();
                    for (const { policy, frame } of policies) {
                        if (frame.theme) await page.emulateMedia({ colorScheme: frame.theme });
                        const consoleErrors: string[] = [];
                        const onConsole = (msg: { type: () => string; text: () => string }) => {
                            if (msg.type() === "error") consoleErrors.push(msg.text());
                        };
                        const onPageError = (err: Error) => {
                            consoleErrors.push(err.message);
                        };

                        page.on("console", onConsole);
                        page.on("pageerror", onPageError);

                        try {
                            const route = showcaseRoute(policy.route, nextSabbathDate(0, "saturday"));
                            const response = await page.goto(route, { waitUntil: "networkidle" });
                            let httpStatus = response?.status() ?? 0;

                            await page
                                .locator("h1")
                                .first()
                                .waitFor({ state: "visible", timeout: 10_000 })
                                .catch(() => {});

                            if (policy.postNavigationAction) {
                                const postStatus = await runPostNavigationAction(page, policy.postNavigationAction, locale);
                                if (typeof postStatus === "number") {
                                    httpStatus = postStatus;
                                }
                            }

                            const htmlLang = await page.locator("html").getAttribute("lang");
                            if (htmlLang !== locale) {
                                consoleErrors.push(`Expected <html lang="${locale}"> but got "${htmlLang ?? "null"}".`);
                            }

                            if (frame.theme && !(await page.locator(`html.${frame.theme}`).count())) {
                                consoleErrors.push(`Expected the ${frame.theme} theme.`);
                            }
                            const presentRequiredSelectors = await collectVisibleSelectors(page, policy.requiredSelectors);
                            const visibleForbiddenSelectors = await collectVisibleSelectors(page, policy.forbiddenSelectors);

                            const check = verifyCaptureControlPolicy(policy, {
                                httpStatus,
                                presentRequiredSelectors,
                                visibleForbiddenSelectors,
                                consoleErrors,
                            });

                            const relativeFile = frame.filePath;
                            const outputFile = path.join(options.outDir, relativeFile);
                            mkdirSync(path.dirname(outputFile), { recursive: true });

                            let sha256: string | undefined;
                            if (check.verified) {
                                const screen = options.showcase ? undefined : await measureMarks(page, policy.id);
                                await page.screenshot({ path: outputFile, clip: frame.clip, scale: "css" });
                                if (screen) {
                                    (marks[policy.id] ??= {})[locale] = screen;
                                    await captureCrops(page, screen, (target) =>
                                        path.join(path.dirname(outputFile), `${locale}-${target}.webp`),
                                    );
                                    await page.setViewportSize(DESKTOP_CAPTURE_VIEWPORT);
                                }
                                sha256 = createHash("sha256").update(readFileSync(outputFile)).digest("hex");
                            } else {
                                console.error(`Skipping unverified screenshot ${policy.id} (${locale}):`, check.errors);
                            }

                            captures.push({
                                screenId: frame.screenId,
                                persona: policy.persona,
                                locale,
                                route: new URL(page.url()).pathname,
                                filePath: relativeFile,
                                ...(sha256 ? { sha256 } : {}),
                                verified: check.verified,
                                errors: check.errors,
                            });
                        } finally {
                            page.off("console", onConsole);
                            page.off("pageerror", onPageError);
                        }
                    }
                } finally {
                    await context.close();
                }
            }
        };

        for (const locale of CAPTURE_LOCALES) {
            if (options.isolateLocales) {
                await deleteExistingSeededChurches(browser, options, allLocaleSlugs);
                await seedLocale(locale, true);
            }
            await captureForLocale(locale);
        }

        const manifest: CaptureManifest = {
            releaseRevision:
                options.showcase && process.env.ADVENIA_SOURCE_REVISION
                    ? process.env.ADVENIA_SOURCE_REVISION
                    : RELEASE_MANIFEST.product.sourceRevision,
            churchSlug: FICTIONAL_CHURCH_SPEC.church.slug,
            viewport: { ...DESKTOP_CAPTURE_VIEWPORT },
            capturedAt: new Date().toISOString(),
            captures,
        };

        const manifestPath = path.join(options.outDir, "capture-manifest.json");
        writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

        if (!options.showcase) {
            writeFileSync(path.join(options.outDir, "marks.json"), `${JSON.stringify(marks)}\n`, "utf8");
        }

        const validation = validateCaptureManifest(manifest, options.outDir, options.showcase ? SHOWCASE_SCREENS : []);
        if (!validation.valid) {
            console.error("Screenshot capture validation failed:");
            for (const err of validation.errors) {
                console.error(`  - ${err}`);
            }
            process.exitCode = 1;
            return;
        }

        console.log(`Captured and verified ${captures.length} localized desktop screenshots in ${options.outDir}.`);
    } finally {
        await browser.close();
    }
}

const cliOptions = parseCliOptions(process.argv.slice(2));
runCapture(cliOptions).catch((err) => {
    console.error(err);
    process.exitCode = 1;
});
