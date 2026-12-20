import { games, html, pad, platform, platformIcons, url } from "../src/games";

document.querySelector(".count")!.textContent = `${pad(games.length)} titles in this issue`;
document.querySelector(".grid")!.innerHTML = games.map((g, i) => html`
  <li class="entry">
    <a href="${url(g)}">
      <div class="no mono"><b>${pad(i + 1)}</b><span>${g.genre}</span></div>
      <div class="art"><img src="${g.cover}" alt="" ${i < 4 ? "" : html`loading="lazy"`}>${g.mobile ? html`<span class="stamp">Plays on<br>your phone</span>` : ""}</div>
      <h2>${g.name}</h2>
      <p>${g.blurb}</p>
      <div class="meta mono"><span class="plat">${platformIcons(g)}${platform(g)}</span><span aria-hidden="true">→</span></div>
    </a>
  </li>`).join("");
