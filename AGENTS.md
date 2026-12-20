# games.codybarr.dev

The landing page for all of Cody's browser games: one static page (`index.html` + `styles.css`) linking to each
game's own subdomain (`<game>.codybarr.dev`). Covers are 1200x630 webp in `assets/covers/`.

Stack: plain HTML/CSS, bundled by bun. `mise run start|stop|status|build|shot|deploy`; dev server on :4100 (pitchfork daemon `site`).

- **Add a game:** copy an `<li class="game game--<slug>">` in the grid, add a 1200x630 cover at `assets/covers/<slug>.webp`
  (the game's own share image works), a `.game--<slug>` rule in `styles.css` (`--accent`, `--surface`), and bump the
  "playable" count and the meta descriptions. Keep the blurb to two lines at 1440 wide (~70 characters).
- **Platform tag:** every card says where it plays. `Desktop` by default; a game that is good on a phone gets the
  `platform--mobile` variant (`Desktop + mobile`, as on Breach), which also moves it to the top of the list on phones.
- **Above the fold:** on desktop all cards must fit in the first screen; `mise run shot` prints a fold check at
  1280x720 through 1920x1080. The page narrows on short windows (`.shell` width in `styles.css`) to keep that true;
  a ninth game means a third row, so revisit the grid then.
- **Look at it:** `mise run shot` → `shots/desktop.png`, `shots/phone.png`; `mise run shot --og` also re-renders `public/og.png`.
- **Deploy:** `mise run deploy` (Alchemy, `alchemy.run.ts`): an assets-only Cloudflare Worker on games.codybarr.dev.
  Hashed files go under `/static/` and are cached forever; state is local in `.alchemy/`.
- **Mocks:** `/mocks` (dev server only, never built or deployed) holds design explorations: `mocks/a|b|c.html`, each rendering
  the game list from `src/games.ts`. `mise run shot --mocks` screenshots them and fold-checks them alongside the live page.
