const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const base = process.env.BASE_URL || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  try {
    for (const width of [320, 390, 768, 1024, 1025, 1440]) {
      const errors = [];
      const videoRequests = [];
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("request", (request) => request.url().includes("/videos/") && videoRequests.push(request.url()));
      await page.goto(`${base}/`);
      await page.locator(".home-one-title strong").waitFor();
      assert.equal(await page.locator(".home-one-title strong").innerText(), "Happiness");
      assert.ok(await page.getByRole("link", { name: "Explore Our School" }).isVisible());
      /* Reduced motion: the hero keeps its still and fetches no video until asked. */
      await page.getByRole("button", { name: "Play the video" }).waitFor();
      assert.equal(await page.locator(".home-one-video").evaluate((video) => video.paused), true);
      assert.deepEqual(videoRequests, []);
      if (width === 1025) {
        await page.getByRole("button", { name: "Play the video" }).click();
        await page.locator(".home-one-video[data-shown]").waitFor();
        await page.getByRole("button", { name: "Pause the video" }).click();
        assert.equal(await page.locator(".home-one-video").evaluate((video) => video.paused), true);
      }
      const metrics = await page.evaluate(() => ({
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        brokenImages: [...document.images].filter((image) => image.complete && !image.naturalWidth).map((image) => image.src),
      }));
      assert.ok(metrics.scrollWidth <= metrics.width, `Horizontal overflow at ${width}px`);
      assert.deepEqual(metrics.brokenImages, []);
      if (width <= 1024) {
        await page.getByRole("button", { name: "Open menu", exact: true }).click();
        await page.getByRole("dialog").waitFor({ state: "visible" });
        await page.keyboard.press("Escape");
      }
      const safetyTab = page.getByRole("tab", { name: /Christian Values/ });
      await safetyTab.scrollIntoViewIfNeeded();
      await safetyTab.click();
      assert.equal(await safetyTab.getAttribute("aria-selected"), "true");
      assert.match(await page.locator("#home-feature-panel img").getAttribute("src"), /nursery-graduation-gowns/);
      assert.deepEqual(errors, []);
      console.log(`PASS Home 1: ${width}px`);
      await page.close();
    }
    /* Without reduced motion the hero video plays by itself: the square cut where
       the hero is at least as tall as it is wide (up to 590px), the wide one beyond;
       AV1 where the browser takes it, else H.264. It stops off screen and on the
       button. The H.264 runs block the AV1 files, so the fallback is tested too. */
    for (const [width, h264] of [[390, false], [700, false], [1440, false], [390, true], [1440, true]]) {
      const errors = [];
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.on("pageerror", (error) => errors.push(error.message));
      if (h264) await page.route("**/videos/*-av1.*", (route) => route.abort());
      await page.goto(`${base}/`);
      const video = page.locator(".home-one-video");
      await page.locator(".home-one-video[data-shown]").waitFor({ timeout: 30000 });
      const shape = width <= 590 ? "square" : "wide";
      const av1 = !h264 && (await video.evaluate((element, name) => element.canPlayType(element.querySelector(`source[src*="${name}-av1."]`).type) !== "", `home-hero-${shape}`));
      assert.match(await video.evaluate((element) => element.currentSrc), new RegExp(`/home-hero-${shape}${av1 ? "-av1" : ""}\\.[0-9a-f]{8}\\.mp4$`));
      await page.getByRole("button", { name: "Pause the video" }).click();
      assert.equal(await video.evaluate((element) => element.paused), true);
      await page.getByRole("button", { name: "Play the video" }).click();
      await page.waitForFunction(() => !document.querySelector(".home-one-video").paused);
      await page.locator(".home-cta").scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".home-one-video").paused);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForFunction(() => !document.querySelector(".home-one-video").paused);
      assert.deepEqual(errors, []);
      console.log(`PASS Home 1 video: ${width}px ${h264 ? "H.264" : av1 ? "AV1" : "H.264 (no AV1)"}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exit(1); });
