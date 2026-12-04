import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
// landscape phone: scroll the framed box into view and shoot just the figure
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
const page = await ctx.newPage();
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(400);
const box = page.locator(".rb-box").first();
await box.scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await box.screenshot({ path: "docs/screenshots/landscape-demo-boxframe-844x390.png" });
await browser.close();
console.log("done");
