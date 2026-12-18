import { expect, test } from "@playwright/test";

test.describe("M.F. Miller Supply Co. exported production site", () => {
    test("homepage renders core studio identity, products, and executes live WASM preview", async ({
        page,
    }) => {
        const consoleErrors: string[] = [];
        page.on("console", (msg) => {
            if (msg.type() === "error") {
                consoleErrors.push(msg.text());
            }
        });

        await page.goto("/");
        await expect(
            page.getByRole("heading", { level: 1, name: /Software for the things that matter/i }),
        ).toBeVisible();
        await expect(page.getByRole("link", { name: "Homeberry", exact: true }).first()).toBeVisible();
        await expect(page.getByRole("link", { name: "Dispersion", exact: true }).first()).toBeVisible();
        await expect(page.getByRole("link", { name: "Sentinel", exact: true }).first()).toBeVisible();

        // Wait for Rust/WASM preview on homepage to populate real probability metrics
        await expect(page.getByTestId("metric-green-prob")).toContainText("%", { timeout: 10_000 });
        expect(consoleErrors).toEqual([]);
    });

    test("theme toggle persists across page reloads without losing state", async ({ page }) => {
        await page.goto("/");
        const toggleBtn = page.getByTestId("theme-toggle-btn");
        const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme);

        await toggleBtn.click();
        const toggledTheme = await page.evaluate(() => document.documentElement.dataset.theme);
        expect(toggledTheme).not.toBe(initialTheme);

        await page.reload();
        const persistedTheme = await page.evaluate(() => document.documentElement.dataset.theme);
        expect(persistedTheme).toBe(toggledTheme);
    });

    test("1897 General Store Catalog alt view toggles cleanly, persists, and returns to primary studio", async ({
        page,
    }) => {
        await page.goto("/");
        const toggle = page.getByTestId("catalog-mode-toggle");
        await expect(toggle).toBeVisible();

        await toggle.click();
        await expect(page.getByTestId("catalog-masthead")).toBeVisible();
        await expect(page.getByTestId("catalog-home-spread")).toBeVisible();
        const modeAfterClick = await page.evaluate(() => document.documentElement.dataset.viewMode);
        expect(modeAfterClick).toBe("catalog");

        // Zero horizontal overflow in catalog mode across desktop and mobile
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(1);

        // Light / Dark toggle works cleanly inside 1897 Catalog mode (Gaslight Walnut <-> Sunlit Newsprint)
        const themeBefore = await page.evaluate(() => ({
            theme: document.documentElement.dataset.theme,
            catBg: getComputedStyle(document.documentElement).getPropertyValue("--cat-bg").trim(),
        }));
        await page.getByTestId("theme-toggle-btn").click();
        await expect(async () => {
            const themeAfter = await page.evaluate(() => ({
                theme: document.documentElement.dataset.theme,
                catBg: getComputedStyle(document.documentElement).getPropertyValue("--cat-bg").trim(),
            }));
            expect(themeAfter.theme).not.toBe(themeBefore.theme);
            expect(themeAfter.catBg).not.toBe("");
            expect(themeAfter.catBg).not.toBe(themeBefore.catBg);
        }).toPass({ timeout: 2_000 });

        const viewport = page.viewportSize();
        if (viewport && viewport.width < 768) {
            const swipeLeft = async () => {
                await page.getByTestId("catalog-mobile-page").evaluate((el) => {
                    const start = new Touch({ identifier: 7, target: el, clientX: 300, clientY: 320 });
                    const move = new Touch({ identifier: 7, target: el, clientX: 110, clientY: 322 });
                    el.dispatchEvent(
                        new TouchEvent("touchstart", {
                            bubbles: true,
                            cancelable: true,
                            touches: [start],
                            changedTouches: [start],
                        }),
                    );
                    el.dispatchEvent(
                        new TouchEvent("touchmove", {
                            bubbles: true,
                            cancelable: true,
                            touches: [move],
                            changedTouches: [move],
                        }),
                    );
                    el.dispatchEvent(
                        new TouchEvent("touchend", {
                            bubbles: true,
                            cancelable: true,
                            touches: [],
                            changedTouches: [move],
                        }),
                    );
                });
            };

            // Mobile: swipe left twice (Cover Page 01 -> Homeberry Page 02 -> Dispersion Page 03), then jump to Order Blank
            await expect(page.getByTestId("catalog-mobile-page")).toContainText("Page 01 / 06");
            await swipeLeft();
            await expect(page.getByTestId("catalog-mobile-page")).toContainText("Page 02 / 06");
            await expect(page.getByTestId("catalog-mobile-page")).toContainText("Homeberry");

            await swipeLeft();
            await expect(page.getByTestId("catalog-mobile-page")).toContainText("Page 03 / 06");
            await expect(page.getByTestId("catalog-mobile-page")).toContainText("Dispersion");

            await page.getByTestId("catalog-page-tab-5").click();
            await page.getByTestId("catalog-mobile-stamp-btn").click();
            await expect(page.getByTestId("catalog-mobile-stamped")).toBeVisible();
        } else {
            // Desktop: interactive order crate + rubber stamp
            await page.getByTestId("catalog-crate-btn-dispersion").click();
            await page.getByTestId("catalog-stamp-order-btn").click();
            await expect(page.getByTestId("catalog-order-stamped")).toBeVisible();
        }

        // Persists across reload and exits cleanly back to primary studio
        await page.reload();
        await expect(page.getByTestId("catalog-masthead")).toBeVisible();
        await page.getByTestId("catalog-mode-toggle").click();
        await expect(page.getByTestId("catalog-masthead")).toHaveCount(0);
        const restoredMode = await page.evaluate(() => document.documentElement.dataset.viewMode);
        expect(restoredMode).toBe("studio");
    });

    test("command palette searches locally and navigates to product pages", async ({ page }) => {
        await page.goto("/");
        await page.getByTestId("open-command-palette-btn").click();
        const dialog = page.getByTestId("command-palette-dialog");
        await expect(dialog).toBeVisible();

        const input = page.getByTestId("command-palette-input");
        await input.fill("Homeberry");
        const homeberryItem = dialog.getByText("A private workspace for family life.");
        await expect(homeberryItem).toBeVisible({
            timeout: 5_000,
        });
        await homeberryItem.click();

        await expect(page).toHaveURL(/\/products\/homeberry$/);
        await expect(page.getByRole("heading", { level: 1, name: "Homeberry" })).toBeVisible();
    });

    test("keyboard shortcuts dialog opens via Shift+/", async ({ page }) => {
        await page.goto("/about");
        await page.keyboard.press("Shift+/");
        await expect(page.getByTestId("shortcuts-dialog")).toBeVisible();
        await expect(page.getByText("Open Command Palette")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.getByTestId("shortcuts-dialog")).not.toBeVisible();
    });

    test("Field Notes search, article reading, and local bookmarking work end-to-end", async ({ page }) => {
        await page.goto("/field-notes");
        const search = page.getByTestId("field-notes-search");
        await search.fill("averages");

        await expect(page.getByRole("link", { name: "Why Single-Number Golf Averages Lie" })).toBeVisible();
        await page.getByRole("link", { name: "Why Single-Number Golf Averages Lie" }).click();

        await expect(page).toHaveURL(/\/field-notes\/why-golf-averages-lie$/);
        await page.getByTestId("bookmark-article-btn").click();
        await expect(page.getByTestId("bookmark-article-btn")).toContainText("Saved Locally");

        await page.reload();
        await expect(page.getByTestId("bookmark-article-btn")).toContainText("Saved Locally");
    });

    test("Shot Dispersion Explorer executes Rust/WASM in Web Worker and optimizes aim", async ({ page }) => {
        await page.goto("/lab/shot-dispersion-explorer");
        await expect(page.getByTestId("wasm-runtime-status")).toContainText(/rust-wasm/, {
            timeout: 10_000,
        });
        const initialStrokesText = await page.getByTestId("metric-expected-strokes").innerText();
        const initialStrokes = Number(initialStrokesText);
        expect(Number.isFinite(initialStrokes)).toBe(true);

        const applyOptimalBtn = page.getByTestId("apply-optimal-aim-btn");
        await expect(applyOptimalBtn).toBeVisible();
        await applyOptimalBtn.click();

        await expect(async () => {
            const updatedStrokes = Number(await page.getByTestId("metric-expected-strokes").innerText());
            expect(updatedStrokes).toBeLessThan(initialStrokes);
        }).toPass({ timeout: 5_000 });
    });

    test("Local-First Sync Simulator reconciles offline conflicts in Rust/WASM and preserves conflict copies", async ({
        page,
    }) => {
        await page.goto("/lab/local-first-sync");
        await expect(page.getByTestId("sync-runtime-badge")).toContainText(/Rust\/WASM/, {
            timeout: 10_000,
        });
        await expect(page.getByTestId("sync-convergence-badge")).toContainText(/Diverged/);

        // Reconcile the concurrent offline edits preset
        await page.getByTestId("sync-reconcile-btn").click();
        await expect(page.getByTestId("sync-convergence-badge")).toContainText(/Converged/, {
            timeout: 5_000,
        });
        await expect(page.getByTestId("sync-fingerprint-status")).toHaveText("Identical");
        await expect(page.getByTestId("sync-conflicts-badge")).toContainText(/1 conflict copy preserved/);

        // Adopt the preserved conflict copy on iPhone — while online it auto-propagates immediately without clicking Sync again
        await page.getByTestId("adopt-conflict-iphone").click();
        await expect(page.getByTestId("sync-convergence-badge")).toContainText(/Converged/, {
            timeout: 5_000,
        });
        await expect(page.getByTestId("sync-conflicts-badge")).toHaveCount(0);
        await expect(page.getByTestId("block-text-mac-b2")).toContainText("pasture eggs");
        await expect(page.getByTestId("block-text-iphone-b2")).toContainText("pasture eggs");

        // Adding an item while online propagates to the other device automatically
        await page.getByTestId("add-input-mac").fill("Pick up fresh basil");
        await page.getByTestId("add-btn-mac").click();
        await expect(page.getByTestId("sync-device-iphone")).toContainText("Pick up fresh basil", {
            timeout: 5_000,
        });
        await expect(page.getByTestId("sync-convergence-badge")).toContainText(/Converged/);
    });

    test("serves Open Graph PNG cards and scopes KaTeX CSS strictly to math routes", async ({
        page,
        request,
    }) => {
        const ogHome = await request.get("/og/home.png");
        expect(ogHome.status()).toBe(200);
        expect(ogHome.headers()["content-type"]).toContain("image/png");

        const ogLab = await request.get("/og/lab-local-first-sync.png");
        expect(ogLab.status()).toBe(200);

        await page.goto("/");
        const homeOgMeta = await page.locator('meta[property="og:image"]').getAttribute("content");
        expect(homeOgMeta).toContain("/og/home.png");

        // Math route loads KaTeX styling and renders equation nodes
        await page.goto("/field-notes/why-golf-averages-lie");
        await expect(page.locator(".katex").first()).toBeVisible();
    });

    test("serves valid static manifests, feeds, and 404 for unpublished drafts", async ({ request }) => {
        const capabilities = await request.get("/data/capabilities.json");
        expect(capabilities.status()).toBe(200);
        const capJson = (await capabilities.json()) as { commands: unknown[] };
        expect(capJson.commands.length).toBeGreaterThan(10);

        const feed = await request.get("/feed.xml");
        expect(feed.status()).toBe(200);
        const feedText = await feed.text();
        expect(feedText).toContain("M.F. Miller Supply Co.");
        expect(feedText).not.toContain("draft-local-first-sync-notes");

        const fieldNotesRss = await request.get("/rss.xml");
        expect(fieldNotesRss.status()).toBe(200);
        const fieldNotesRssText = await fieldNotesRss.text();
        expect(fieldNotesRssText).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>/);
        expect(fieldNotesRssText).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
        expect(fieldNotesRssText).toContain(
            '<atom:link href="https://mfmillersupplyco.com/rss.xml" rel="self" type="application/rss+xml" />',
        );
        expect(fieldNotesRssText).toContain("Why Single-Number Golf Averages Lie");
        expect(fieldNotesRssText).toContain("<category>");
        expect(fieldNotesRssText).not.toContain("draft-local-first-sync-notes");

        const changelogRss = await request.get("/changelog/rss.xml");
        expect(changelogRss.status()).toBe(200);
        const changelogRssText = await changelogRss.text();
        expect(changelogRssText).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>/);
        expect(changelogRssText).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
        expect(changelogRssText).toContain(
            '<atom:link href="https://mfmillersupplyco.com/changelog/rss.xml" rel="self" type="application/rss+xml" />',
        );
        expect(changelogRssText).toContain("/changelog#");
        expect(changelogRssText).not.toContain("draft-local-first-sync-notes");

        const jsonFeedRes = await request.get("/feed.json");
        expect(jsonFeedRes.status()).toBe(200);
        const jsonFeed = (await jsonFeedRes.json()) as {
            version: string;
            title: string;
            home_page_url: string;
            feed_url: string;
            items: Array<{ id: string; url: string; title: string; date_published: string; tags?: string[] }>;
        };
        expect(jsonFeed.version).toBe("https://jsonfeed.org/version/1.1");
        expect(jsonFeed.title).toBe("M.F. Miller Supply Co.");
        expect(jsonFeed.feed_url).toBe("https://mfmillersupplyco.com/feed.json");
        expect(jsonFeed.items.length).toBeGreaterThan(5);
        expect(jsonFeed.items.some((item) => item.url.includes("/field-notes/"))).toBe(true);
        expect(jsonFeed.items.some((item) => item.url.includes("/changelog#"))).toBe(true);
        expect(JSON.stringify(jsonFeed)).not.toContain("draft-local-first-sync-notes");

        const pressMd = await request.get("/md/press.md");
        expect(pressMd.status()).toBe(200);
        const pressMdText = await pressMd.text();
        expect(pressMdText).toContain("# Press & Media Kit");
        expect(pressMdText).toContain("hello@mfmillersupplyco.com");
        expect(pressMdText).toContain("/brand/assets/mfm-mark-dark.svg");
        expect(pressMdText).toContain("/rss.xml");
        expect(pressMdText).toContain("/feed.json");

        const draftPage = await request.get("/field-notes/draft-local-first-sync-notes");
        expect(draftPage.status()).toBe(404);

        const robots = await request.get("/robots.txt");
        expect(robots.status()).toBe(200);
        expect(await robots.text()).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=no");

        const apiCatalog = await request.get("/.well-known/api-catalog");
        expect(apiCatalog.status()).toBe(200);
        const catalogJson = (await apiCatalog.json()) as { linkset: unknown[] };
        expect(catalogJson.linkset.length).toBeGreaterThan(0);

        const skillsIndex = await request.get("/.well-known/agent-skills/index.json");
        expect(skillsIndex.status()).toBe(200);
        const skillsJson = (await skillsIndex.json()) as { skills: Array<{ name: string }> };
        expect(skillsJson.skills[0]?.name).toBe("studio-discovery");

        const sentinelMd = await request.get("/md/products/sentinel.md");
        expect(sentinelMd.status()).toBe(200);
        const sentinelMdText = await sentinelMd.text();
        expect(sentinelMdText).toContain("github.com/mfmiller-supply-co/sentinel");
        expect(sentinelMdText).toContain("github.com/mfmiller-supply-co/sentinel-studio");
        expect(sentinelMdText).toContain("github.com/mfmiller-supply-co/sentinel-weather-station");
        expect(sentinelMdText).toContain(".stwin");
        expect(sentinelMdText).toContain("Alder Ridge House");

        const openWorksMd = await request.get("/md/open-works.md");
        expect(openWorksMd.status()).toBe(200);
        const openWorksMdText = await openWorksMd.text();
        expect(openWorksMdText).toContain("github.com/mfmiller-supply-co/faro");
        expect(openWorksMdText).toContain("github.com/mfmiller-supply-co/prism");
        expect(openWorksMdText).toContain(
            "github.com/homeberry-app/homeberry-sync/tree/main/crates/homeberry-relay",
        );
        expect(openWorksMdText).toContain("github.com/mfmiller-supply-co/sentinel");
        expect(openWorksMdText).toContain("github.com/mfmiller-supply-co/sentinel-studio");
        expect(openWorksMdText).toContain("github.com/mfmiller-supply-co/sentinel-weather-station");

        const nowMd = await request.get("/md/now.md");
        expect(nowMd.status()).toBe(200);
        expect(await nowMd.text()).toContain("On the Bench");

        const colophonMd = await request.get("/md/colophon.md");
        expect(colophonMd.status()).toBe(200);
        expect(await colophonMd.text()).toContain("Accept: text/markdown");

        const llmsFull = await request.get("/llms-full.txt");
        expect(llmsFull.status()).toBe(200);
        const llmsFullText = await llmsFull.text();
        expect(llmsFullText).toContain("M.F. Miller Supply Co.");
        expect(llmsFullText).not.toContain("draft-local-first-sync-notes");

        const brandTxt = await request.get("/brand.txt");
        expect(brandTxt.status()).toBe(200);
        const brandTxtBody = await brandTxt.text();
        expect(brandTxtBody).toContain("# M.F. MILLER SUPPLY CO. — BRAND & VISUAL SYSTEM GUIDE");
        expect(brandTxtBody).not.toContain("/_next/static/chunks/");

        const brandTokens = await request.get("/brand/tokens.json");
        expect(brandTokens.status()).toBe(200);
        const brandTokensJson = (await brandTokens.json()) as { brand: { name: string } };
        expect(brandTokensJson.brand.name).toBe("M.F. Miller Supply Co.");

        const preferencesTxt = await request.get("/preferences.txt");
        expect(preferencesTxt.status()).toBe(200);
        expect(await preferencesTxt.text()).toContain("M.F. MILLER SUPPLY CO.");
    });

    test("Press & Media Kit renders cleanly in Dark and Light themes, verifies all asset downloads, and exposes feed discovery links", async ({
        page,
        request,
    }) => {
        const consoleErrors: string[] = [];
        page.on("console", (msg) => {
            if (msg.type() === "error") {
                consoleErrors.push(msg.text());
            }
        });

        await page.goto("/press");
        await expect(page.getByRole("heading", { level: 1, name: "Press & Media Kit" })).toBeVisible();
        await expect(page.getByText("Lehigh Valley, Pennsylvania").first()).toBeVisible();
        await expect(page.getByRole("link", { name: "Homeberry", exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: "Dispersion", exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: "Sentinel", exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: "Faro", exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: "Prism", exact: true })).toBeVisible();
        await expect(page.getByTestId("press-brand-guide-link")).toHaveAttribute("href", "/brand");

        // Verify <head> feed discovery links for RSS 2.0 and JSON Feed 1.1
        const headFeeds = await page.evaluate(() =>
            Array.from(document.querySelectorAll('head link[rel="alternate"]')).map((el) => ({
                type: el.getAttribute("type"),
                href: el.getAttribute("href"),
            })),
        );
        expect(headFeeds).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    type: "application/rss+xml",
                    href: "https://mfmillersupplyco.com/rss.xml",
                }),
                expect.objectContaining({
                    type: "application/rss+xml",
                    href: "https://mfmillersupplyco.com/changelog/rss.xml",
                }),
                expect.objectContaining({
                    type: "application/feed+json",
                    href: "https://mfmillersupplyco.com/feed.json",
                }),
            ]),
        );

        // Verify boilerplate & founder bio copy buttons respond cleanly
        await page.getByTestId("copy-boilerplate-short").click();
        await expect(page.getByTestId("copy-boilerplate-short")).toContainText("Copied");
        await page.getByTestId("copy-founder-bio").click();
        await expect(page.getByTestId("copy-founder-bio")).toContainText("Copied");

        // Verify every download link on /press resolves to an existing non-empty file
        const downloadHrefs = await page.evaluate(() =>
            Array.from(document.querySelectorAll<HTMLAnchorElement>("main a[download]"))
                .map((a) => a.getAttribute("href"))
                .filter((href): href is string => Boolean(href)),
        );
        expect(downloadHrefs.length).toBeGreaterThanOrEqual(12);
        for (const href of new Set(downloadHrefs)) {
            const res = await request.get(href);
            expect(res.status(), `Broken asset download link: ${href}`).toBe(200);
            const body = await res.body();
            expect(body.byteLength, `Empty asset download: ${href}`).toBeGreaterThan(0);
        }

        // Verify Dark mode rendering and toggle to Light mode with zero overflow
        const darkTheme = await page.evaluate(() => document.documentElement.dataset.theme);
        expect(darkTheme).toBe("dark");
        const darkOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(darkOverflow).toBeLessThanOrEqual(1);

        await page.getByTestId("theme-toggle-btn").click();
        const lightTheme = await page.evaluate(() => document.documentElement.dataset.theme);
        expect(lightTheme).toBe("light");
        const lightOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(lightOverflow).toBeLessThanOrEqual(1);

        // Verify Press & Media Kit is discoverable from Command Palette
        await page.getByTestId("open-command-palette-btn").click();
        const dialog = page.getByTestId("command-palette-dialog");
        await expect(dialog).toBeVisible();
        await page.getByTestId("command-palette-input").fill("Press");
        await expect(dialog.getByText(/Press & Media Kit/i).first()).toBeVisible({ timeout: 5_000 });
        await page.keyboard.press("Escape");

        expect(consoleErrors).toEqual([]);
    });

    test("contact form validates via TanStack Form and submits to /api/contact", async ({ page }) => {
        // Verify product beta deep-link pre-selects topic and displays TestFlight/Beta banner
        await page.goto("/products/homeberry");
        await page.getByTestId("product-beta-link").click();
        await expect(page).toHaveURL(/\/contact\?topic=homeberry&intent=beta/);
        await expect(page.getByTestId("contact-beta-banner")).toBeVisible();
        await expect(page.getByRole("button", { name: "Homeberry" })).toHaveAttribute("aria-pressed", "true");

        await page.goto("/contact");
        await page.getByTestId("contact-submit-btn").click();
        await expect(page.getByText(/Please enter your name/i)).toBeVisible();

        await page.getByLabel("Name").fill("Alex Rivera");
        await page.getByLabel("Reply Email").fill("alex@example.com");
        await page.getByRole("button", { name: "Homeberry" }).click();
        await page.getByLabel("Message").fill("Interested in Homeberry for macOS and iPhone.");
        await page.getByTestId("contact-submit-btn").click();

        const receipt = page.getByTestId("contact-receipt");
        await expect(receipt).toBeVisible({ timeout: 5_000 });
        await expect(receipt).toContainText(/msg_[a-f0-9]+/);
    });

    test("maintains zero horizontal overflow and comfortable mobile tap targets across key routes", async ({
        page,
    }) => {
        const routes = [
            "/",
            "/products/homeberry",
            "/open-works",
            "/lab/shot-dispersion-explorer",
            "/lab/local-first-sync",
            "/field-notes/why-golf-averages-lie",
            "/now",
            "/colophon",
            "/press",
            "/contact",
        ];

        for (const route of routes) {
            await page.goto(route);
            const audit = await page.evaluate(() => {
                const vw = window.innerWidth;
                const docOverflow = document.documentElement.scrollWidth - vw;
                const prose = document.querySelector(".studio-prose");
                const proseOverflow = prose ? Math.round(prose.getBoundingClientRect().right - vw) : 0;
                return { vw, docOverflow, proseOverflow };
            });
            expect(audit.docOverflow, `Horizontal overflow on ${route}`).toBeLessThanOrEqual(1);
            expect(audit.proseOverflow, `Prose clipping on ${route}`).toBeLessThanOrEqual(1);
        }

        // Verify bottom thumb nav, swipe-down drawer dismissal, and clean search focus on mobile
        const viewport = page.viewportSize();
        if (viewport && viewport.width < 768) {
            await page.goto("/");

            // Ensure no card, box, or QR plate bleeds past the mobile viewport across shelf states
            for (const slug of ["homeberry", "dispersion", "sentinel"]) {
                await page.getByTestId(`shelf-box-${slug}`).locator("button").first().click();
                const bleedCount = await page.evaluate(() => {
                    const vw = window.innerWidth;
                    let count = 0;
                    for (const el of document.querySelectorAll("main *, header *, footer *")) {
                        const style = getComputedStyle(el);
                        if (
                            style.display === "none" ||
                            style.visibility === "hidden" ||
                            style.position === "fixed"
                        ) {
                            continue;
                        }
                        if (
                            el.closest(".sr-only") ||
                            el.tagName.toLowerCase() === "svg" ||
                            el.closest("svg")
                        ) {
                            continue;
                        }
                        const r = el.getBoundingClientRect();
                        if (r.width === 0 || r.height === 0) {
                            continue;
                        }
                        if (r.right > vw + 1 || r.left < -1) {
                            count += 1;
                        }
                    }
                    return count;
                });
                expect(bleedCount, `elements bleeding viewport on / with ${slug} unboxed`).toBe(0);
            }

            // Scroll back to top so Safari-style scroll-hide nav reveals before opening the More sheet
            await page.evaluate(() => window.scrollTo(0, 0));
            const mobileNav = page.getByTestId("mobile-bottom-nav");
            await expect(mobileNav).toBeVisible();
            await expect(mobileNav).toHaveAttribute("data-scroll-hidden", "false");
            await page.getByTestId("mobile-more-nav-btn").click();
            await expect(page.getByTestId("mobile-more-sheet")).toBeVisible();

            // Wait for open animation to settle, then swipe UP to expand medium -> large detent
            await page.waitForTimeout(380);
            const mediumTop = await page
                .getByTestId("mobile-more-sheet")
                .evaluate((el) => el.getBoundingClientRect().top);

            await page.getByTestId("mobile-more-handle").evaluate((el) => {
                const startTouch = new Touch({ identifier: 10, target: el, clientX: 180, clientY: 260 });
                const moveTouch = new Touch({ identifier: 10, target: el, clientX: 180, clientY: 140 });
                el.dispatchEvent(
                    new TouchEvent("touchstart", {
                        bubbles: true,
                        cancelable: true,
                        touches: [startTouch],
                        changedTouches: [startTouch],
                    }),
                );
                el.dispatchEvent(
                    new TouchEvent("touchmove", {
                        bubbles: true,
                        cancelable: true,
                        touches: [moveTouch],
                        changedTouches: [moveTouch],
                    }),
                );
                el.dispatchEvent(
                    new TouchEvent("touchend", {
                        bubbles: true,
                        cancelable: true,
                        touches: [],
                        changedTouches: [moveTouch],
                    }),
                );
            });
            await page.waitForTimeout(380);
            const largeTop = await page
                .getByTestId("mobile-more-sheet")
                .evaluate((el) => el.getBoundingClientRect().top);
            expect(largeTop).toBeLessThan(mediumTop);

            // Swipe down generously on the More drawer handle to dismiss it from large detent
            await page.getByTestId("mobile-more-handle").evaluate((el) => {
                const startTouch = new Touch({ identifier: 1, target: el, clientX: 180, clientY: 120 });
                const moveTouch = new Touch({ identifier: 1, target: el, clientX: 180, clientY: 360 });
                el.dispatchEvent(
                    new TouchEvent("touchstart", {
                        bubbles: true,
                        cancelable: true,
                        touches: [startTouch],
                        changedTouches: [startTouch],
                    }),
                );
                el.dispatchEvent(
                    new TouchEvent("touchmove", {
                        bubbles: true,
                        cancelable: true,
                        touches: [moveTouch],
                        changedTouches: [moveTouch],
                    }),
                );
                el.dispatchEvent(
                    new TouchEvent("touchend", {
                        bubbles: true,
                        cancelable: true,
                        touches: [],
                        changedTouches: [moveTouch],
                    }),
                );
            });
            await expect(page.getByTestId("mobile-more-sheet")).not.toBeVisible();

            // Open search drawer, verify clean input focus (no double/clipped outline), then swipe down to dismiss
            await page.getByTestId("open-command-palette-btn").click();
            const searchInput = page.getByTestId("command-palette-input");
            await expect(searchInput).toBeVisible();
            await searchInput.focus();
            const outlineStyle = await searchInput.evaluate((el) => getComputedStyle(el).outlineStyle);
            expect(outlineStyle).toBe("none");

            await page.getByTestId("command-palette-handle").evaluate((el) => {
                const startTouch = new Touch({ identifier: 2, target: el, clientX: 180, clientY: 80 });
                const moveTouch = new Touch({ identifier: 2, target: el, clientX: 180, clientY: 260 });
                el.dispatchEvent(
                    new TouchEvent("touchstart", {
                        bubbles: true,
                        cancelable: true,
                        touches: [startTouch],
                        changedTouches: [startTouch],
                    }),
                );
                el.dispatchEvent(
                    new TouchEvent("touchmove", {
                        bubbles: true,
                        cancelable: true,
                        touches: [moveTouch],
                        changedTouches: [moveTouch],
                    }),
                );
                el.dispatchEvent(
                    new TouchEvent("touchend", {
                        bubbles: true,
                        cancelable: true,
                        touches: [],
                        changedTouches: [moveTouch],
                    }),
                );
            });
            await expect(page.getByTestId("command-palette-dialog")).not.toBeVisible();

            // Re-open More sheet and navigate to Open Works
            await page.getByTestId("mobile-more-nav-btn").click();
            await page
                .getByTestId("mobile-more-sheet")
                .getByRole("link", { name: /Open Works/i })
                .click();
            await expect(page).toHaveURL(/\/open-works$/);
        }
    });
});
