# games.codybarr.dev

The landing page for all of Cody's browser games: one static page (`index.html` + `styles.css`) linking to each
game's own subdomain (`<game>.codybarr.dev`). Covers are 1200x630 webp in `assets/covers/`.

Stack: plain HTML/CSS, bundled by bun. `mise run start|stop|status|build|shot|deploy`; dev server on :4100 (pitchfork daemon `site`).

- **Add a game:** add an `<li class="game game--<slug>">` to the grid, a cover at `assets/covers/<slug>.webp`,
  a `.game--<slug>` rule in `styles.css` (`--accent`, `--surface`), and bump the "playable" count and the meta descriptions.
- **Look at it:** `mise run shot` → `shots/desktop.png`, `shots/phone.png`; `mise run shot --og` also re-renders `public/og.png`.
- **Deploy:** `mise run deploy` (Alchemy, `alchemy.run.ts`): an assets-only Cloudflare Worker on games.codybarr.dev.
  Hashed files go under `/static/` and are cached forever; state is local in `.alchemy/`.
