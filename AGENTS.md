# games.codybarr.dev

The landing page for all of Cody's browser games, styled as a game's title screen: a menu of huge stacked titles;
hovering or ↑/↓ selects one, its cover fills the backdrop and a tilted frame, Enter plays it. Each game lives on its own
subdomain (`<slug>.codybarr.dev`).

Stack: plain HTML/CSS plus one small script, bundled by bun. `mise run start|stop|status|build|shot|deploy`; dev server
on :4100 (pitchfork daemon `site`).

| Path | Owns |
| --- | --- |
| `index.html` | the whole page; the game list is static markup (works without JS, readable by crawlers) |
| `styles.css` | all styling; `@font-face` is inline in `index.html` instead (see below) |
| `src/main.ts` | selection, cover swap, caption, keyboard; reads everything from the markup |
| `assets/covers/<slug>.webp` | 1200x630 covers (usually the game's own share image) |
| `assets/favicon.svg` | the menu in miniature (cursor on a bright line); `src/main.ts` recolours `#7df5a6` to the selected game's accent. `assets/apple-touch-icon.png` is the same at 180 px, square and borderless (iOS rounds it) |
| `docs/design.md` | the design principles every game follows (what to make, and what never to make) |
| `public/` | copied as is: `og.png` (share card), `fonts/` (Archivo, JetBrains Mono; SIL OFL) |

- **Add a game:** in `index.html` add an `<li class="item">` to `.menu` (copy one: `--accent-i` colour, URL, `data-genre`,
  `data-platform`, `data-blurb`, thumb, number, title, platform tag), and one `<img>` each to `.backdrop` and `.frame`
  in the same position. Renumber, update the count in the meta descriptions, re-render the share card.
- **Platform tag:** every game says where it plays: `Desktop only` by default; a game that is good on a phone gets
  `class="tag mobile"`, both icons and `Desktop + mobile` (Breach and Glyph, today).
- **Above the fold:** on desktop the whole menu must fit the first screen. `mise run shot` prints a fold check at
  1280x720 through 1920x1080; the title size scales with the viewport height and the menu width (`.title` in `styles.css`; the longest name,
  TERRAFORM, sets the width bound). The same check hovers every game and fails if a selected title runs into its tag.
- **Look at it:** `mise run shot` → `shots/index-{desktop,laptop,phone}.png`; `--og` re-renders `public/og.png`.
- **Fonts:** self-hosted in `public/fonts/`, declared in an inline `<style>` because bun's CSS bundler would base64 them
  into `styles.css`. Give a changed font file a new name: `/fonts/*` is cached for a year.
- **Deploy:** `mise run deploy` (Alchemy, `alchemy.run.ts`): an assets-only Cloudflare Worker on games.codybarr.dev.
  Hashed files go under `/static/` and are cached forever; state is local in `.alchemy/`.
