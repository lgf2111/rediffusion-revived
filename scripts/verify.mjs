import { webkit, devices } from "playwright";

const BASE = "http://localhost:3000";
let pass = true;
const log = (ok, msg) => {
  if (!ok) pass = false;
  console.log((ok ? "  ok  " : " FAIL ") + msg);
};

const browser = await webkit.launch();
const ctx = await browser.newContext({ ...devices["iPhone 13"] });
const page = await ctx.newPage();

// 1) Loading indicator visible on / before data settles.
await page.goto(BASE + "/", { waitUntil: "commit" });
let sawLoading = false;
for (let i = 0; i < 40; i++) {
  const n = await page.getByText(/载入中|Loading/).count().catch(() => 0);
  if (n > 0) { sawLoading = true; break; }
  await page.waitForTimeout(10);
}
log(sawLoading, "loading indicator visible within first paint");

// 2) Box shows the weather news default once settled.
await page.waitForLoadState("networkidle");
await page.getByRole("button", { name: /📻/ }).first().click().catch(() => {});
await page.waitForTimeout(400);
const hasWeather =
  (await page.getByText("今日有雷雨").count()) > 0 &&
  (await page.getByText("Thunderstorms").count()) > 0;
log(hasWeather, "box shows weather news (今日有雷雨 / Thunderstorms)");

// 3) Tapping Listen toggles 听 Listen <-> 暂停 Pause.
const listen = page.getByRole("button", { name: /Listen again in Cantonese|Pause/ }).first();
const before = await listen.getAttribute("aria-pressed");
await listen.click();
await page.waitForTimeout(500);
const pausedLabel = (await page.getByText("暂停 Pause").count()) > 0;
const after = await listen.getAttribute("aria-pressed");
log(before === "false" && pausedLabel && after === "true", "Listen toggles to 暂停 Pause (aria-pressed true)");
await listen.click();
await page.waitForTimeout(400);
const backToListen = (await page.getByText("听 Listen").count()) > 0;
log(backToListen, "Listen toggles back to 听 Listen");

await browser.close();
console.log(pass ? "\nPASS" : "\nFAIL");
process.exit(pass ? 0 : 1);
