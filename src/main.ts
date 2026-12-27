// The library: hovering or focusing a game selects it. The selected cover fills the backdrop and the frame, the stage
// shows its name, genre, platform and blurb; the arrow keys move through the grid and Enter plays the selection.
// Without this script the page is still a plain list of links with the newest game shown on the stage.
const $ = <T extends Element>(sel: string) => document.querySelector<T>(sel)!;
const items = [...document.querySelectorAll<HTMLLIElement>(".menu .item")];
const links = items.map((li) => li.querySelector("a")!);
const backdrop = [...document.querySelectorAll<HTMLImageElement>(".backdrop img")];
const frame = [...document.querySelectorAll<HTMLImageElement>(".frame img")];
const menu = $(".menu");
const kicker = $(".stage .kicker");
const name = $(".stage .name");
const blurb = $(".stage .blurb");
const press = $<HTMLAnchorElement>(".press");

let active = 0;
function select(i: number) {
  if (i === active) return;
  active = i;
  const a = links[i]!;
  items.forEach((li, j) => li.classList.toggle("on", j === i));
  for (const imgs of [backdrop, frame]) imgs.forEach((img, j) => img.classList.toggle("on", j === i));
  document.body.style.setProperty("--accent", items[i]!.style.getPropertyValue("--accent-i"));
  kicker.textContent = `${a.dataset.genre} · ${a.dataset.platform}`;
  name.textContent = a.querySelector(".title")!.textContent;
  blurb.textContent = a.dataset.blurb ?? "";
  press.href = a.href;
  tintFavicon(items[i]!.style.getPropertyValue("--accent-i").trim());
}

// The favicon is the menu in miniature; its selected line takes the selected game's colour.
const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!;
const iconSvg = fetch(icon.href).then((r) => r.text()).catch(() => null);
async function tintFavicon(accent: string) {
  const svg = await iconSvg;
  if (svg && /^#[0-9a-f]{6}$/i.test(accent)) icon.href = `data:image/svg+xml,${encodeURIComponent(svg.replaceAll("#7df5a6", accent))}`;
}

links.forEach((a, i) => {
  a.addEventListener("mouseenter", () => select(i));
  a.addEventListener("focus", () => select(i));
});
// ←/→ step through the games, ↑/↓ by a row of the grid (one game on a phone, where the grid is a single column).
const columns = () => getComputedStyle(menu).gridTemplateColumns.split(" ").length;
const steps: Record<string, () => number> = { ArrowLeft: () => -1, ArrowRight: () => 1, ArrowUp: () => -columns(), ArrowDown: () => columns() };
window.addEventListener("keydown", (e: KeyboardEvent) => {
  const step = steps[e.key]?.();
  if (step) {
    e.preventDefault();
    const next = active + step;
    // a row step off the grid stops at the edge; a single step wraps round
    const i = Math.abs(step) > 1 ? Math.min(Math.max(next, 0), links.length - 1) : (next + links.length) % links.length;
    links[i]!.focus();
  } else if (e.key === "Enter" && !(document.activeElement instanceof HTMLAnchorElement)) {
    location.href = links[active]!.href;
  }
});
tintFavicon(items[0]!.style.getPropertyValue("--accent-i").trim());
// The stage's covers are lazy so the page loads one, not thirteen; fetch the rest once it has.
addEventListener("load", () => [...backdrop, ...frame].forEach((img) => (img.loading = "eager")));

// Arrange mode, dev server only (/?arrange): the dev server serves this script; the built site has none, so this 404s there.
if (new URLSearchParams(location.search).has("arrange")) {
  const url = "/__dev/arrange.js";
  import(/* @vite-ignore */ url).catch(() => console.warn("arrange mode needs the dev server (mise run start)"));
}
