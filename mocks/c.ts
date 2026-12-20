import { ICON, games, html, pad, platform, platformIcons, url } from "../src/games";

// first game is the big tile; the rest fill the cells around it in order
const areas = ["bb", "a1", "b2", "a2", "b3", "c1", "c2", "c3", "c4"];
document.querySelector(".count")!.innerHTML = html`<span class="dot"></span>${pad(games.length)} playable · free`.s;
document.querySelector(".wall")!.innerHTML = games.map((g, i) => html`
  <li class="tile${i === 0 ? " big" : ""}" style="grid-area:${areas[i]};--accent:${g.accent};--surface:${g.surface}">
    <a href="${url(g)}">
      <img src="${g.cover}" alt="">
      <span class="label">
        <span class="name"><i>${pad(i + 1)}</i>${g.name}</span>
        <span class="genre mono">${g.genre}</span>
        <span class="plat mono${g.mobile ? " mobile" : ""}" title="${platform(g)}">${platformIcons(g)}${g.mobile ? html`<span class="t">+ Mobile</span>` : ""}</span>
        <span class="blurb">${g.blurb}</span>
      </span>
    </a>
  </li>`).join("") + html`
  <li class="tile key" style="grid-area:${areas[games.length]}">
    <div class="mono">
      <p>How they play</p>
      <p>${ICON.desktop} Desktop: keyboard + mouse</p>
      <p class="m">${ICON.desktop}${ICON.phone} Also on your phone</p>
      <p class="sm">All free, all in the browser</p>
    </div>
  </li>`;
