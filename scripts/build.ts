/**
 * Static production build → dist/ (what `alchemy deploy` uploads).
 *
 *   dist/index.html              the page, never cached long (it names the hashed files)
 *   dist/static/<name>-<hash>.*  styles.css, covers, favicon: everything index.html references, content-hashed
 *   dist/og.png                  public/ copied as is (the share card)
 *
 * `bun scripts/build.ts --serve [port]` serves dist/ afterwards for a quick local check (default port 4173).
 */
import { cp, readdir, rm, stat } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

const root = resolve(import.meta.dir, "..");
const outdir = join(root, "dist");

await rm(outdir, { recursive: true, force: true });

const result = await Bun.build({
  entrypoints: [join(root, "index.html")],
  outdir,
  minify: true,
  // Hashed files go under /static/ so one header rule can cache them forever.
  naming: { asset: "static/[name]-[hash].[ext]", chunk: "static/[name]-[hash].[ext]" },
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

// Bun emits an empty JS chunk for a page with no scripts: drop it and its <script> tag.
{
  const html = join(outdir, "index.html");
  let page = await Bun.file(html).text();
  for (const m of page.matchAll(/<script type="module"[^>]*src="\.\/(static\/[^"]+\.js)"><\/script>/g)) {
    const file = join(outdir, m[1]!);
    if ((await stat(file)).size === 0) {
      await rm(file);
      page = page.replace(m[0], "");
    }
  }
  await Bun.write(html, page);
}

await cp(join(root, "public"), outdir, { recursive: true });

// size report
const files: { path: string; size: number }[] = [];
const walk = async (dir: string) => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) await walk(p);
    else files.push({ path: relative(outdir, p), size: (await stat(p)).size });
  }
};
await walk(outdir);
files.sort((a, b) => b.size - a.size);
const kb = (n: number) => `${(n / 1024).toFixed(0).padStart(6)} KB`;
for (const f of files.slice(0, 8)) console.log(`${kb(f.size)}  ${f.path}`);
if (files.length > 8) console.log(`${kb(files.slice(8).reduce((s, f) => s + f.size, 0))}  …${files.length - 8} more`);
console.log(`${kb(files.reduce((s, f) => s + f.size, 0))}  total, ${files.length} files → dist/`);

if (process.argv.includes("--serve")) {
  const port = Number(process.argv[process.argv.indexOf("--serve") + 1]) || 4173;
  const server = Bun.serve({
    port,
    async fetch(req) {
      const pathname = decodeURIComponent(new URL(req.url).pathname);
      const path = resolve(outdir, "." + (pathname.endsWith("/") ? pathname + "index.html" : pathname));
      const file = Bun.file(path);
      if (!path.startsWith(outdir + sep) || !(await file.exists())) return new Response("Not found", { status: 404 });
      return new Response(file);
    },
  });
  console.log(`serving dist/ → ${server.url}`);
}
