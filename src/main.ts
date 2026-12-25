// The title-screen menu: hovering or focusing a game selects it. The selected cover fills the backdrop and the frame,
// the caption shows its genre, platform and blurb, ↑/↓ move through the list and Enter plays the selection.
// Without this script the page is still a plain list of links with Breach shown on the stage.
const $ = <T extends Element>(sel: string) => document.querySelector<T>(sel)!;
const items = [...document.querySelectorAll<HTMLLIElement>(".menu .item")];
const links = items.map((li) => li.querySelector("a")!);
const backdrop = [...document.querySelectorAll<HTMLImageElement>(".backdrop img")];
const frame = [...document.querySelectorAll<HTMLImageElement>(".frame img")];
const genre = $(".caption .genre");
const blurb = $(".caption p");
const press = $<HTMLAnchorElement>(".press");

let active = 0;
function select(i: number) {
  if (i === active) return;
  active = i;
  const a = links[i]!;
  items.forEach((li, j) => li.classList.toggle("on", j === i));
  for (const imgs of [backdrop, frame]) imgs.forEach((img, j) => img.classList.toggle("on", j === i));
  document.body.style.setProperty("--accent", items[i]!.style.getPropertyValue("--accent-i"));
  genre.textContent = `${a.dataset.genre} · ${a.dataset.platform}`;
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
window.addEventListener("keydown", (e: KeyboardEvent) => {
  const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
  if (step) {
    e.preventDefault();
    links[(active + step + links.length) % links.length]!.focus();
  } else if (e.key === "Enter" && !(document.activeElement instanceof HTMLAnchorElement)) {
    location.href = links[active]!.href;
  }
});
// The stage's covers are lazy so the page loads one, not thirteen; fetch the rest once it has.
addEventListener("load", () => [...backdrop, ...frame].forEach((img) => (img.loading = "eager")));
