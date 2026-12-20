// Dev server: Bun bundles index.html (styles.css, src/main.ts, covers, fonts) on the fly. `mise run start` runs it under pitchfork.
import index from "./index.html";

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4100),
  hostname: process.env.HOST ?? "0.0.0.0",
  routes: {
    "/": index,
    "/og.png": () => new Response(Bun.file("public/og.png")),
    "/fonts/:file": (req) => new Response(Bun.file(`public/fonts/${req.params.file.replace(/[^\w.-]/g, "")}`)),
  },
  development: process.env.NODE_ENV !== "production" && { hmr: true, console: true },
});
console.log(`Games → http://localhost:${server.port}/`);
