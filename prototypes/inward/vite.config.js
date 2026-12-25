import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
// an isolated prototype: its own packages and build, separate from the portfolio.
// reflection.html is a separate test page for the optional camera reflection; intro.html previews the TRACE
// transition and the first interior screen on their own (December 2026).
export default defineConfig({
  plugins: [react()],
  assetsInclude: ["**/*.glb"],
  // the live site publishes only the main page (the camera reflection and intro test pages stay out of the build)
  build: { rollupOptions: { input: { main: resolve(__dirname, "index.html") } } },
});
