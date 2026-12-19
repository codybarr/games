// `bun scripts/shot.ts [--og] [--port 4101]`: screenshots of the page (desktop full page, phone full page)
// into shots/, from its own dev server. --og also renders the 1200x630 share card → public/og.png:
// the top of the page (header, intro, the first row of covers; the featured card hidden), which index.html names by its production URL.
import { chromium } from "playwright-core";

const argv = process.argv.slice(2);
const PORT = argv.includes("--port") ? Number(argv[argv.indexOf("--port") + 1]) : 4101;
const base = `http://localhost:${PORT}/`;
const server = Bun.spawn(["bun", "server.ts"], { env: { ...process.env, PORT: String(PORT) }, stdout: "ignore", stderr: "inherit" });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? "/usr/sbin/chromium" });
try {
  for (let i = 0; i < 50 && !(await fetch(base).then((r) => r.ok).catch(() => false)); i++) await Bun.sleep(200);
  const shots: [string, number, number][] = [["desktop", 1440, 900], ["phone", 390, 844]];
  for (const [name, width, height] of shots) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => console.error("pageerror", e.message));
    await page.goto(base, { waitUntil: "networkidle" });
    await page.evaluate(() => document.querySelectorAll("img").forEach((i) => (i.loading = "eager")));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/${name}.png`, fullPage: true });
    console.log(`shots/${name}.png`);
    await page.close();
  }
  if (argv.includes("--og")) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await page.goto(base, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: ".game--featured, .header-link { display: none !important; } .intro { padding-block: 44px 34px; }" });
    await page.waitForTimeout(600);
    await page.screenshot({ path: "public/og.png" });
    console.log("public/og.png");
  }
} finally {
  await browser.close();
  server.kill();
}
