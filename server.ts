// Dev server: Bun bundles index.html (styles.css, src/main.ts, covers, fonts) on the fly. `mise run start` runs it under pitchfork.
// It also serves arrange mode (/?arrange, see src/arrange.ts): the script, and the endpoint that saves a new game order
// into index.html. Saving only answers this machine and its tailnet (Tailscale peers), not the LAN.
import index from "./index.html";
import { reorder } from "./scripts/order.ts";

const dev = process.env.NODE_ENV !== "production";
// loopback, or a Tailscale address: 100.64.0.0/10 (IPv4) or fd7a:115c:a1e0::/48 (IPv6), maybe IPv4-mapped
const trusted = (req: Request) => {
  const ip = (server.requestIP(req)?.address ?? "").toLowerCase().replace(/^::ffff:/, "");
  if (ip === "127.0.0.1" || ip === "::1") return true;
  const v4 = ip.match(/^100\.(\d+)\.\d+\.\d+$/);
  if (v4) return Number(v4[1]) >= 64 && Number(v4[1]) <= 127;
  return ip.startsWith("fd7a:115c:a1e0:");
};

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4100),
  hostname: process.env.HOST ?? "0.0.0.0",
  routes: {
    "/": index,
    "/og.png": () => new Response(Bun.file("public/og.png")),
    "/fonts/:file": (req) => new Response(Bun.file(`public/fonts/${req.params.file.replace(/[^\w.-]/g, "")}`)),
    "/__dev/arrange.js": async () => {
      if (!dev) return new Response("Not found", { status: 404 });
      const out = await Bun.build({ entrypoints: [`${import.meta.dir}/src/arrange.ts`] });
      if (!out.success) return new Response(out.logs.join("\n"), { status: 500 });
      return new Response(await out.outputs[0]!.text(), { headers: { "content-type": "text/javascript", "cache-control": "no-store" } });
    },
    "/__dev/order": {
      POST: async (req) => {
        if (!dev || !trusted(req)) return new Response("arrange mode only saves from this machine or its tailnet", { status: 403 });
        try {
          const slugs = await req.json();
          if (!Array.isArray(slugs)) throw new Error("expected an array of slugs");
          const file = Bun.file(`${import.meta.dir}/index.html`);
          await Bun.write(file, reorder(await file.text(), slugs));
          console.log(`arrange: saved order ${slugs.join(", ")}`);
          return new Response("ok");
        } catch (e) {
          return new Response((e as Error).message, { status: 400 });
        }
      },
    },
  },
  development: dev && { hmr: true, console: true },
});
console.log(`Games → http://localhost:${server.port}/  (arrange: /?arrange)`);
