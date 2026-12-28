# games.codybarr.dev

The landing page for all of Cody's browser games, styled as a game's title screen: a stage up top (the selected game's
huge name, genre, blurb and tilted cover) over a library grid of tiles, newest first, each showing its title, genre and
platform. Hovering or the arrow keys select one, its cover fills the backdrop, Enter plays it. Each game lives on its own
subdomain (`<slug>.codybarr.dev`).

Stack: plain HTML/CSS plus one small script, bundled by bun. `mise run start|stop|status|build|shot|deploy`; dev server
on :4100 (pitchfork daemon `site`).

| Path | Owns |
| --- | --- |
| `index.html` | the whole page; the game list is static markup (works without JS, readable by crawlers) |
| `styles.css` | all styling; `@font-face` is inline in `index.html` instead (see below) |
| `src/main.ts` | selection, cover swap, caption, keyboard; reads everything from the markup |
| `src/arrange.ts`, `scripts/order.ts` | arrange mode (dev only): drag the tiles at `localhost:4100/?arrange`, Save rewrites the order into `index.html` |
| `assets/covers/<slug>.webp` | 1200x630 covers (usually the game's own share image) |
| `assets/favicon.svg` | the menu in miniature (cursor on a bright line); `src/main.ts` recolours `#7df5a6` to the selected game's accent. `assets/apple-touch-icon.png` is the same at 180 px, square and borderless (iOS rounds it) |
| `docs/design.md` | the design principles every game follows (what to make, and what never to make) |
| `public/` | copied as is: `og.png` (share card), `fonts/` (Archivo, JetBrains Mono; SIL OFL) |

- **Add a game:** newest goes first. In `index.html` add an `<li class="item on">` at the top of `.menu` (copy one:
  `--accent-i` colour, URL, `data-genre`, `data-platform`, `data-blurb`, thumb, number, title, `.genre`, platform tag)
  and take `on` off the old first; add one `<img class="on">` at the top of `.backdrop` and of `.frame` (move `on`,
  `fetchpriority` and `loading="lazy"` accordingly). Its number is its release order (the next one up, nothing else
  renumbers). Copy its name, genre, blurb and URL into the stage's static `.info` and its accent onto `<body>`
  (no-JS default), update the count in the meta descriptions and `GAMES` in `scripts/shot.ts`, re-render the share card.
- **Reorder:** `mise run start`, open `http://localhost:4100/?arrange`, drag tiles (or click one + Shift+←/→), Save.
  The dev server rewrites `index.html` (menu, covers, numbers counting down from the top, no-JS stage); re-render
  the share card after. Saving only answers localhost and Tailscale peers (not the LAN); the built site ships just the one-line loader, which 404s.
- **Platform tag:** every game says where it plays: `Desktop only` by default; a game that is good on a phone gets
  `class="tag mobile"`, both icons and `Desktop + mobile` (Tempest, Breach and Glyph, today).
- **Above the fold:** on desktop the whole library must fit the first screen. `mise run shot` prints a fold check at
  1280x720 through 1920x1080. The grid wraps (tile width in `.menu`), so each ~7-8 games add a row; when that stops
  fitting, shrink the tiles or the stage. The same check selects every game and fails if its name overflows the stage
  (`.name` scales with the column; the longest name, TERRAFORM, sets the bound).
- **Look at it:** `mise run shot` → `shots/index-{desktop,laptop,phone}.png`; `--og` re-renders `public/og.png`.
- **Fonts:** self-hosted in `public/fonts/`, declared in an inline `<style>` because bun's CSS bundler would base64 them
  into `styles.css`. Give a changed font file a new name: `/fonts/*` is cached for a year.
- **Deploy:** `mise run deploy` (Alchemy, `alchemy.run.ts`): an assets-only Cloudflare Worker on games.codybarr.dev.
  Hashed files go under `/static/` and are cached forever; state is local in `.alchemy/`.
