// Rewrites index.html with the games in a new order (slugs, first = top): the menu items, the backdrop and frame covers
// in step, the selected (`on`) first game, numbers counting down from the top, and the no-JS stage and accent so they
// show the new first game. Used by the dev server's arrange mode (POST /__dev/order); throws on anything unexpected.
const slugOf = (block: string, re: RegExp) => {
  const m = block.match(re);
  if (!m) throw new Error(`no slug in: ${block.slice(0, 120)}`);
  return m[1]!;
};

function reorderBlock(html: string, block: RegExp, part: RegExp, slugRe: RegExp, slugs: string[], fix: (s: string, i: number) => string) {
  const m = html.match(block);
  if (!m) throw new Error(`block not found: ${block}`);
  const [whole, open, body, close] = m as unknown as [string, string, string, string];
  const parts = body.match(part) ?? [];
  const bySlug = new Map(parts.map((p) => [slugOf(p, slugRe), p]));
  if (bySlug.size !== slugs.length || slugs.some((s) => !bySlug.has(s))) {
    throw new Error(`order [${slugs}] doesn't match the page's games [${[...bySlug.keys()]}]`);
  }
  const indent = body.match(/^\n?([ \t]*)/)![1]!;
  const out = slugs.map((s, i) => fix(bySlug.get(s)!.trim(), i)).join("\n" + indent);
  return html.replace(whole, `${open}\n${indent}${out}\n${close.replace(/^\n/, "")}`);
}

export function reorder(html: string, slugs: string[]): string {
  if (new Set(slugs).size !== slugs.length || slugs.some((s) => !/^[a-z0-9-]+$/.test(s))) throw new Error("bad slugs");
  const n = slugs.length;
  html = reorderBlock(html, /(<ol class="menu"[^>]*>)([\s\S]*?)(\n\s*<\/ol>)/, /<li class="item[\s\S]*?<\/li>/g,
    /href="https:\/\/([a-z0-9-]+)\.codybarr\.dev\/"/, slugs, (li, i) =>
      li.replace(/^<li class="item(?: on)?"/, i === 0 ? '<li class="item on"' : '<li class="item"')
        .replace(/<span class="num">\d+<\/span>/, `<span class="num">${String(n - i).padStart(2, "0")}</span>`));
  const cover = (img: string, i: number) => {
    img = img.replace(/ class="on"| loading="lazy"| fetchpriority="high"/g, "");
    if (i === 0) return img.replace("<img ", '<img class="on" ').replace(/>$/, img.includes("width=") ? ' fetchpriority="high">' : ">");
    return img.replace(/>$/, ' loading="lazy">');
  };
  const coverSlug = /covers\/([a-z0-9-]+)\.webp/;
  html = reorderBlock(html, /(<div class="backdrop"[^>]*>)([\s\S]*?)(\n\s*<\/div>)/, /<img [^\n]*>/g, coverSlug, slugs, cover);
  html = reorderBlock(html, /(<div class="frame">)([\s\S]*?)(\n\s*<\/div>)/, /<img [^\n]*>/g, coverSlug, slugs, cover);

  // the no-JS stage shows the first game
  const first = html.match(/<li class="item on" style="--accent-i: ([^"]+)">[\s\S]*?<\/li>/)!;
  const attr = (name: string) => first[0].match(new RegExp(`${name}="([^"]*)"`))![1]!;
  const title = first[0].match(/<span class="title"[^>]*>([^<]*)<\/span>/)![1]!;
  return html
    .replace(/<body style="--accent: [^"]+">/, `<body style="--accent: ${first[1]}">`)
    .replace(/(<span class="kicker">)[^<]*/, `$1${attr("data-genre")} · ${attr("data-platform")}`)
    .replace(/(<p class="name">)[^<]*/, `$1${title}`)
    .replace(/(<p class="blurb">)[^<]*/, `$1${attr("data-blurb")}`)
    .replace(/(<a class="press" href=")[^"]*/, `$1${attr("href")}`);
}
