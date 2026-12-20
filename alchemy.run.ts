/**
 * Hosting: the games landing page is a fully static site, deployed to Cloudflare as an
 * assets-only Worker. No Worker script is uploaded; Cloudflare's asset layer answers every request.
 *
 *   mise run deploy              # build dist/ and upload it (stage prod; shows the plan, asks first)
 *   mise run deploy -s live_$USER
 *   bunx alchemy destroy --stage <stage>   # delete the Worker for the stage
 *
 * One-time Cloudflare login: `bunx alchemy login`.
 */
import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Effect from "effect/Effect";

/**
 * Browser caching, as a Cloudflare `_headers` file. Without a rule Cloudflare sends
 * `public, max-age=0, must-revalidate` plus an ETag, which is what index.html wants.
 */
const HEADERS = `
# content-hashed files from scripts/build.ts: a new build gets new names
/static/*
  Cache-Control: public, max-age=31536000, immutable

# self-hosted fonts (public/fonts, not hashed: give a changed font a new name)
/fonts/*
  Cache-Control: public, max-age=31536000, immutable

# the share card: link previews may keep it for a day
/og.png
  Cache-Control: public, max-age=86400
`;

export default Alchemy.Stack(
  "Games",
  {
    providers: Cloudflare.providers(),
    // State lives in .alchemy/ in this checkout. Switch to Cloudflare.state() to share it.
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const { stage } = yield* Alchemy.Stack;
    const site = yield* Cloudflare.Website.StaticSite("Site", {
      // prod → https://games.codybarr.dev; other stages get games-<stage>.<sub>.workers.dev only
      name: stage === "prod" ? "games" : `games-${stage.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`,
      command: "bun scripts/build.ts",
      outdir: "dist",
      // Alchemy creates the DNS record and certificate; the codybarr.dev zone is on the same account.
      domain: stage === "prod" ? "games.codybarr.dev" : undefined,
      memo: { include: ["index.html", "styles.css", "src/**", "assets/**", "public/**", "scripts/build.ts", "package.json", "bun.lock"] },
      assets: {
        headers: HEADERS,
        htmlHandling: "auto-trailing-slash",
        notFoundHandling: "none",
      },
    });

    return { url: site.url };
  }),
);
