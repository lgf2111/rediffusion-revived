import { chromium, webkit } from "playwright";

const BASE = "http://localhost:3000";
const SHOTS = "docs/screenshots";
let fail = false;
function ok(name, cond) {
  console.log((cond ? "PASS" : "FAIL") + " — " + name);
  if (!cond) fail = true;
}

// 1) Screenshots with chromium at the requested viewports.
{
  const browser = await chromium.launch();

  // /box landscape 800x480
  let ctx = await browser.newContext({ viewport: { width: 800, height: 480 } });
  let page = await ctx.newPage();
  await page.goto(BASE + "/box", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOTS + "/landscape-box-800x480.png" });
  await ctx.close();

  // demo / at 1440x900
  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOTS + "/landscape-demo-1440x900.png", fullPage: false });
  await ctx.close();

  // demo / at landscape phone 844x390
  ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
  page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOTS + "/landscape-demo-844x390.png" });
  await ctx.close();

  // /box portrait 390x844 → rotate hint should show
  ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  page = await ctx.newPage();
  await page.goto(BASE + "/box", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOTS + "/landscape-box-portrait-390x844.png" });
  await ctx.close();

  await browser.close();
  console.log("screenshots written to " + SHOTS);
}

// 2) WebKit, touch, landscape phone: knob / OK / Listen visible + tappable,
//    Listen toggles 听 ⇄ 暂停.
{
  const browser = await webkit.launch();
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(BASE + "/box", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);

  const knob = page.locator(".rb-knob");
  const okBtn = page.locator(".rb-ok");
  const listen = page.locator(".rb-listen");

  ok("landscape: knob visible", await knob.isVisible());
  ok("landscape: I'm OK visible", await okBtn.isVisible());
  ok("landscape: Listen visible", await listen.isVisible());

  // tappable: tap the knob and confirm the dial channel changes
  const dialBefore = (await page.locator(".rb-dial-label").innerText()).trim();
  await knob.tap();
  await page.waitForTimeout(300);
  const dialAfter = (await page.locator(".rb-dial-label").innerText()).trim();
  ok("landscape: knob tap changes channel (" + dialBefore + " -> " + dialAfter + ")", dialBefore !== dialAfter);

  // Listen toggles label 听 -> 暂停
  const listenBefore = (await listen.innerText()).trim();
  ok("landscape: Listen starts as 听 Listen", /听/.test(listenBefore));
  await listen.tap();
  await page.waitForTimeout(500);
  const listenAfter = (await listen.innerText()).trim();
  ok("landscape: Listen toggles to 暂停 Pause (" + listenBefore.replace(/\s+/g, " ") + " -> " + listenAfter.replace(/\s+/g, " ") + ")", /暂停/.test(listenAfter));
  // tap again returns to 听
  await listen.tap();
  await page.waitForTimeout(400);
  const listenReset = (await listen.innerText()).trim();
  ok("landscape: Listen toggles back to 听 Listen", /听/.test(listenReset));

  // OK button tappable, lights up
  await okBtn.tap();
  await page.waitForTimeout(300);
  ok("landscape: I'm OK press confirms 已报平安", (await page.locator(".rb-now").innerText()).includes("已报平安"));
  await ctx.close();

  // 3) Portrait: rotate hint visible, cabinet hidden
  const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page2 = await ctx2.newPage();
  await page2.goto(BASE + "/box", { waitUntil: "networkidle" });
  await page2.waitForTimeout(400);
  ok("portrait: rotate hint visible", await page2.locator(".rb-rotate").isVisible());
  ok("portrait: rotate hint shows 请打横睇", (await page2.locator(".rb-rotate").innerText()).includes("请打横睇"));
  ok("portrait: cabinet hidden", !(await page2.locator(".rb-box").isVisible()));
  await ctx2.close();

  await browser.close();
}

console.log(fail ? "\nRESULT: FAIL" : "\nRESULT: PASS");
process.exit(fail ? 1 : 0);
