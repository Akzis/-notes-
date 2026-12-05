import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
const out = "ui-evidence";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } }, locale: "ru-RU", timezoneId: "UTC" });
    try {
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date("2026-12-04T12:00:00Z"));
      await page.goto("http://127.0.0.1:1420/?section=calendar&theme=" + theme);
      const event = page.locator('.cal-col[data-day="2026-12-04"] .cal-event').filter({ hasText: "созвон с командой" });
      await event.waitFor({state:"visible"});
      await page.locator(".cal-scroll").evaluate(el => el.scrollTop = 8 * 44);
      await page.waitForTimeout(1000);
      const source = await event.boundingBox();
      const destination = await page.locator('.cal-col[data-day="2026-12-05"]').boundingBox();
      assert(source && destination);
      const x = destination.x + destination.width / 2;
      const y = source.y + Math.min(source.height / 2, 12);
      await page.mouse.move(source.x + source.width / 2, y);
      await page.mouse.down();
      await page.mouse.move(x, y, {steps: 12});
      const samples = [];
      for (let i=0; i<20; i++) {
        await page.mouse.move(x + (i % 2), y);
        const box = await event.boundingBox();
        samples.push(box?.x ?? null);
        await page.waitForTimeout(25);
      }
      await writeFile(out + "/calendar-" + theme + ".json", JSON.stringify(samples));
      assert(samples.every(v => v !== null && v >= destination.x - 1 && v < destination.x + destination.width), "card returned to source column");
      await page.screenshot({path:out + "/drag-" + theme + ".png"});
      await page.mouse.up();
      const saved = page.locator('.cal-col[data-day="2026-12-05"] .cal-event').filter({hasText:"созвон с командой"});
      await saved.waitFor({state:"visible"});
      await page.locator('[data-mode="day"]').click();
      await page.locator('[data-mode="week"]').click();
      await saved.waitFor({state:"visible"});
      await page.waitForTimeout(700);
      await page.screenshot({path:out + "/calendar-" + theme + ".png"});
      results.push({theme, calendar:"pass", samples});
    } finally { await context.close(); }
  }
} finally {
  await writeFile(out + "/results.json", JSON.stringify(results, null, 2));
  await browser.close();
}
