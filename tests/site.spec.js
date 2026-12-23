// Run with: cd tests && npm ci && npx playwright test
const { test: base, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const site = path.join(__dirname, "..");
const languages = [["en", "./"], ["he", "./?lang=he"]];
const phone = () => base.info().project.name === "phone";

// Other hosts are stubbed, so results depend only on this repository. Any page error or missing file fails the test.
const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const problems = [];
    await page.route((url) => url.origin !== baseURL, (route) =>
      route.fulfill({ contentType: route.request().resourceType() === "stylesheet" ? "text/css" : "text/html", body: "" }));
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await use(page);
    expect(problems).toEqual([]);
  },
});
const openRequest = (page) => page.locator("#booking .contact").click();

for (const [lang, url] of languages) {
  test.describe(lang, () => {
    test.beforeEach(({ page }) => page.goto(url));

    test("loads in the right language without sideways scrolling", async ({ page }) => {
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      for (const img of await page.locator("main img[src]").all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((i) => i.naturalWidth)).toBeGreaterThan(0);
      }
    });

    test("every press kit button downloads its PDF", async ({ page }) => {
      const kits = page.locator("a.epk");
      await expect(kits).toHaveCount(3);
      for (const kit of await kits.all()) {
        const [download] = await Promise.all([page.waitForEvent("download"), kit.click()]);
        expect(download.suggestedFilename()).toBe(`REFAIM-EPK-${lang.toUpperCase()}.pdf`);
        expect(fs.readFileSync(await download.path()).subarray(0, 5).toString()).toBe("%PDF-");
      }
    });

    test("has no detectable accessibility violations", async ({ page }) => {
      const check = async () => (await new AxeBuilder({ page }).exclude("iframe").analyze()).violations
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`);
      expect(await check()).toEqual([]);
      await openRequest(page);
      expect(await check()).toEqual([]);
    });
  });
}

test("the language link switches both ways", async ({ page }) => {
  await page.goto("./");
  await page.locator("#language").click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.locator("#language").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("cache versions in index.html match the files", () => {
  const index = fs.readFileSync(path.join(site, "index.html"), "utf8");
  for (const file of ["home.css", "band.js", "app.js"]) {
    const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(site, file))).digest("hex").slice(0, 12);
    expect(index).toContain(`${file}?v=${hash}`);
  }
});

test("section links point to sections", async ({ page }) => {
  await page.goto("./");
  const missing = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.querySelector(a.hash)).map((a) => a.hash));
  expect(missing).toEqual([]);
});

test("the opening can be skipped", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, reducedMotion: "no-preference" });
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveClass(/opening/);
  await page.keyboard.press("Space");
  await expect(page.locator("#intro")).toBeHidden();
  await page.close();
});

test.describe("music", () => {
  test.beforeEach(({ page }) => page.goto("./"));

  test("every track opens its own Bandcamp player", async ({ page }) => {
    const seen = new Set();
    for (const tab of await page.locator("#tabs button").all()) {
      await tab.click();
      for (const row of await page.locator("#records article:not([hidden]) [data-stop]").all()) {
        await row.click();
        await expect(row).toHaveAttribute("aria-current", "true");
        await expect(page.locator("#playing")).toHaveText(await row.locator("bdi").textContent());
        seen.add(await page.locator("#screen iframe").getAttribute("src"));
      }
    }
    expect(seen.size).toBe(13);
  });

  test("the wheel turns with the arrow keys and wraps round", async ({ page }) => {
    const pressed = page.locator('#ring [aria-pressed="true"]');
    await pressed.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(pressed).toHaveAttribute("aria-label", "Tchusha (Live at Rehem)");
    await expect(pressed).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(pressed).toHaveAttribute("aria-label", "Olam Ha Tal");
  });

  test("dragging the wheel chooses a sign without playing it", async ({ page }) => {
    test.skip(phone(), "mouse only");
    await page.locator("#wheel").scrollIntoViewIfNeeded();
    const box = await page.locator("#wheel").boundingBox();
    const at = (deg) => [box.x + box.width / 2 + Math.sin(deg * Math.PI / 180) * box.width * .3,
      box.y + box.height / 2 - Math.cos(deg * Math.PI / 180) * box.height * .3];
    await page.mouse.move(...at(0));
    await page.mouse.down();
    for (let deg = 0; deg >= -52; deg -= 4) await page.mouse.move(...at(deg));
    await page.mouse.up();
    await expect(page.locator("#now bdi")).toHaveText("Tsiur O Chalom");
    await expect(page.locator("#dock")).toBeHidden();
  });

  test("Escape closes the player and returns focus", async ({ page }) => {
    await page.locator("#play").click();
    await expect(page.locator("#dock")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#dock")).toBeHidden();
    await expect(page.locator("#screen iframe")).toHaveCount(0);
    await expect(page.locator("#play")).toBeFocused();
  });
});

test.describe("films", () => {
  test.beforeEach(({ page }) => page.goto("./"));

  test("only one player runs at a time", async ({ page }) => {
    await page.locator("#play").click();
    await page.locator("#films .screen button").nth(1).click();
    await expect(page.locator("#dock")).toBeHidden();
    await expect(page.locator("iframe")).toHaveCount(1);
    await page.locator("#films .screen button").first().click();
    await expect(page.locator("iframe")).toHaveCount(1);
  });

  test("Watch live always plays the main film", async ({ page }) => {
    const main = page.locator("#films figure").first().locator("iframe");
    await page.locator("#watch").click();
    await expect(main).toHaveCount(1);
    await page.evaluate(() => scrollTo(0, 0));
    await page.locator("#watch").click();
    await expect(main).toHaveCount(1);
  });
});

test.describe("photographs", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
    await page.locator("#photos button").first().click();
  });

  test("open, step and close", async ({ page }) => {
    await expect(page.locator("#count")).toHaveText("1 / 12");
    await expect(page.locator("#before")).toBeDisabled();
    for (let n = 2; n <= 12; n++) {
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#count")).toHaveText(`${n} / 12`);
    }
    await expect(page.locator("#after")).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(page.locator("#viewer")).toBeHidden();
  });

  test("quick presses of Next are all counted", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    // The smooth scroll takes several frames; press again in the middle of it.
    await page.evaluate(async () => {
      for (let i = 0; i < 4; i++) {
        document.querySelector("#after").click();
        await new Promise((done) => setTimeout(done, 90));
      }
    });
    await page.waitForTimeout(1200);
    await expect(page.locator("#count")).toHaveText("5 / 12");
  });

  test("swiping updates the count", async ({ page }) => {
    await page.locator("#strip").evaluate((strip) => strip.scrollTo({ left: strip.clientWidth * 3, behavior: "instant" }));
    await expect(page.locator("#count")).toHaveText("4 / 12");
  });

  test("keep their place when the window changes size", async ({ page }) => {
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#count")).toHaveText("3 / 12");
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(400);
    await expect(page.locator("#count")).toHaveText("3 / 12");
  });
});

test.describe("booking", () => {
  test.beforeEach(({ page }) => page.goto("./"));
  const fill = async (page) => {
    await page.locator("[name=name]").fill("Test Person");
    await page.locator("[name=email]").fill("person@example.com");
    await page.locator("[name=event]").fill("1 May, Club & Bar, 50% off?");
  };

  test("the dialog stays open for clicks inside and closes outside", async ({ page }) => {
    await openRequest(page);
    const dialog = page.locator("#request");
    const box = await dialog.boundingBox();
    await page.mouse.click(box.x + 8, box.y + box.height / 2);
    await expect(dialog).toBeVisible();
    // Selecting text and letting go outside is not a click outside.
    await fill(page);
    const field = await page.locator("[name=name]").boundingBox();
    await page.mouse.move(field.x + 40, field.y + 15);
    await page.mouse.down();
    await page.mouse.move(3, 3);
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    await page.mouse.click(3, 3);
    await expect(dialog).toBeHidden();
  });

  test("blank answers are refused", async ({ page }) => {
    await openRequest(page);
    await fill(page);
    await page.locator("[name=name]").fill("   ");
    expect(await page.locator("form").evaluate((form) => form.checkValidity())).toBe(false);
    await page.locator("[name=name]").fill("Someone");
    expect(await page.locator("form").evaluate((form) => form.checkValidity())).toBe(true);
  });

  test("the inquiry can be copied", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openRequest(page);
    await fill(page);
    await page.locator("#copy").click();
    await expect(page.locator("#status")).toContainText("Copied");
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain("refaim.music@gmail.com");
    expect(text).toContain("1 May, Club & Bar, 50% off?");
  });

  test("the phone menu leads to the form", async ({ page }) => {
    test.skip(!phone(), "phone only");
    await page.locator("#toggle").click();
    await page.locator("#menu .contact").click();
    await expect(page.locator("#menu")).toBeHidden();
    await expect(page.locator("#request")).toBeVisible();
    expect(await page.evaluate(() => !!document.activeElement.closest("#request"))).toBe(true);
  });
});
