// Dev server: Bun bundles index.html (styles.css, covers) on the fly. `mise run start` runs it under pitchfork.
import index from "./index.html";

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4100),
  hostname: process.env.HOST ?? "0.0.0.0",
  routes: {
    "/": index,
    "/og.png": () => new Response(Bun.file("public/og.png")),
  },
  development: process.env.NODE_ENV !== "production" && { hmr: true, console: true },
});
console.log(`Games → http://localhost:${server.port}/`);
