import { webkit, devices } from "playwright";

const BASE = "http://localhost:3000";
const prefix = process.argv[2] || "v3";

const shots = [
  { url: "/", file: `docs/screenshots/${prefix}-landing-1440.png`, width: 1440, height: 900 },
  { url: "/", file: `docs/screenshots/${prefix}-landing-390.png`, width: 390, height: 844, mobile: true },
  { url: "/box", file: `docs/screenshots/${prefix}-box-480x800.png`, width: 480, height: 800 },
];

const browser = await webkit.launch();
for (const s of shots) {
  const ctx = await browser.newContext(
    s.mobile ? { ...devices["iPhone 13"] } : { viewport: { width: s.width, height: s.height } },
  );
  const page = await ctx.newPage();
  if (!s.mobile) await page.setViewportSize({ width: s.width, height: s.height });
  await page.goto(BASE + s.url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: s.file });
  console.log("shot", s.file);
  await ctx.close();
}
await browser.close();
