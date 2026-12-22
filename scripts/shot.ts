// `bun scripts/shot.ts [--og] [--port 4101]`, from its own dev server:
//   shots/<page>-desktop.png (1440x900 viewport), <page>-laptop.png (1280x720), <page>-phone.png (390 wide, full page)
//   and a fold check: does every game in the menu sit above the fold at common desktop sizes, and does each
//   selected (wider) title clear its platform tag?
// --og also renders the 1200x630 share card → public/og.png (the live page at 1600x840, scaled down), which index.html
// names by its production URL.
import { chromium } from "playwright-core";

const argv = process.argv.slice(2);
const PORT = argv.includes("--port") ? Number(argv[argv.indexOf("--port") + 1]) : 4101;
const base = `http://localhost:${PORT}`;
const pages: [string, string][] = [["index", "/"]];
const GAMES = 10; // cards every page must show
const CARDS = ".menu .item";

const server = Bun.spawn(["bun", "server.ts"], { env: { ...process.env, PORT: String(PORT) }, stdout: "ignore", stderr: "inherit" });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? "/usr/sbin/chromium" });
try {
  for (let i = 0; i < 50 && !(await fetch(base).then((r) => r.ok).catch(() => false)); i++) await Bun.sleep(200);
  for (const [name, path] of pages) {
    for (const [kind, width, height, full] of [["desktop", 1440, 900, false], ["laptop", 1280, 720, false], ["phone", 390, 844, true]] as const) {
      const page = await browser.newPage({ viewport: { width, height } });
      page.on("pageerror", (e) => console.error(`${name} pageerror`, e.message));
      await page.goto(base + path, { waitUntil: "networkidle" });
      await page.evaluate(() => document.querySelectorAll("img").forEach((i) => (i.loading = "eager")));
      await page.waitForTimeout(700);
      await page.screenshot({ path: `shots/${name}-${kind}.png`, fullPage: full });
      await page.close();
    }
    const fold: string[] = [];
    for (const [width, height] of [[1280, 720], [1366, 768], [1440, 900], [1536, 864], [1920, 1080]] as const) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(base + path, { waitUntil: "networkidle" });
      const r = await page.evaluate((sel) => {
        const els = [...document.querySelectorAll(sel)];
        return { n: els.length, bottom: Math.max(...els.map((e) => e.getBoundingClientRect().bottom)) };
      }, CARDS);
      fold.push(r.bottom <= height ? `${width}x${height} ✓` : `${width}x${height} ✗ ${Math.round(r.bottom - height)}px below`);
      // the selected title widens: it must still clear its platform tag
      for (let i = 1; i <= r.n; i++) {
        await page.hover(`.menu .item:nth-child(${i}) a`);
        await page.waitForTimeout(400);
        const clash = await page.evaluate((i) => {
          const li = document.querySelector(`.menu .item:nth-child(${i})`)!;
          const range = document.createRange();
          range.selectNodeContents(li.querySelector(".title")!);
          const gap = li.querySelector(".tag")!.getBoundingClientRect().left - range.getBoundingClientRect().right;
          return gap < 8 ? `${li.querySelector(".title")!.textContent} hits its tag (${Math.round(gap)}px)` : "";
        }, i);
        if (clash) fold.push(`${width}x${height} ✗ ${clash}`);
      }
      if (r.n !== GAMES) fold.push(`(${r.n} cards!)`);
      await page.close();
    }
    console.log(`${name.padEnd(7)} shots/${name}-*.png  fold: ${fold.join("  ")}`);
  }
  if (argv.includes("--og")) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: 0.75 });
    await page.goto(base, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    await page.screenshot({ path: "public/og.png" });
    console.log("public/og.png");
  }
} finally {
  await browser.close();
  server.kill();
}
