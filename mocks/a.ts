import { games, html, pad, platform, platformIcons, url } from "../src/games";

const $ = <T extends Element>(s: string) => document.querySelector<T>(s)!;
const menu = $<HTMLOListElement>(".menu");
menu.innerHTML = games.map((g, i) => html`
  <li class="item" style="--accent-i:${g.accent}">
    <a href="${url(g)}" data-i="${i}">
      <img class="thumb" src="${g.cover}" alt="" loading="lazy">
      <span class="num">${pad(i + 1)}</span>
      <span class="title">${g.name.replace(/\.exe$/, "")}</span>
      <span class="tag${g.mobile ? " mobile" : ""}" title="${platform(g)}">${platformIcons(g)}${platform(g)}</span>
    </a>
  </li>`).join("");
$(".backdrop").innerHTML = games.map((g) => html`<img src="${g.cover}" alt="">`).join("");
$(".frame").innerHTML = games.map((g) => html`<img src="${g.cover}" alt="">`).join("");

const items = [...menu.querySelectorAll<HTMLLIElement>(".item")];
const links = items.map((li) => li.querySelector("a")!);
let active = -1;
function select(i: number) {
  if (i === active) return;
  active = i;
  const g = games[i]!;
  items.forEach((li, j) => li.classList.toggle("on", j === i));
  for (const sel of [".backdrop img", ".frame img"]) document.querySelectorAll(sel).forEach((img, j) => img.classList.toggle("on", j === i));
  document.documentElement.style.setProperty("--accent", g.accent);
  $(".caption .genre").textContent = `${g.genre} · ${platform(g)}`;
  $(".caption p").textContent = g.blurb;
  $<HTMLAnchorElement>(".press").href = url(g);
}
links.forEach((a, i) => {
  a.addEventListener("mouseenter", () => select(i));
  a.addEventListener("focus", () => select(i));
});
window.addEventListener("keydown", (e: KeyboardEvent) => {
  const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
  if (step) { e.preventDefault(); links[(Math.max(active, 0) + step + games.length) % games.length]!.focus(); }
  else if (e.key === "Enter" && document.activeElement === document.body) location.href = url(games[active]!);
});
select(0);
