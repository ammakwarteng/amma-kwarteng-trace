import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const PROJECT_PAGES = ["okta-mfa-lab", "keycloak-sso-lab", "active-directory-lab"];   // the lab pages (slugs in content.js)
const ROADMAP_PAGES = ["cybersecurity-auditor", "help-desk", "iam-analyst", "iam-engineer", "iam-architect"];   // help-desk: old links still open

// base "/": the site is served from the root of ammakwarteng.com, and pages like
// /roadmap/iam-analyst need absolute asset paths. GitHub Pages serves 404.html for any address
// that isn't a file, so a copy of index.html there lets those pages load the app.
// the footer's "last updated" month: set when the site is built, so every deploy refreshes it
const UPDATED = new Date().toLocaleDateString("en-CA", { month: "long", year: "numeric", timeZone: "America/Toronto" });

export default defineConfig({
  plugins: [react(), {
    // each roadmap page and /owner also gets its own real file, so they load with a normal
    // "200 OK" (search engines and link previews treat 404.html pages as missing)
    name: "spa-pages",
    closeBundle() {
      copyFileSync("dist/index.html", "dist/404.html");
      for (const page of [...ROADMAP_PAGES.map((s) => `roadmap/${s}`), "owner", "school", "ctf", ...PROJECT_PAGES.map((s) => `projects/${s}`)]) {
        mkdirSync(`dist/${page}`, { recursive: true });
        copyFileSync("dist/index.html", `dist/${page}/index.html`);
      }
      // the homepage shows the inward redesign (Amma's choice, December 2026); the other pages keep
      // the app above. Delete these lines to bring the coming soon notice back on the homepage.
      const home = "dist/preview/inward/index.html";
      if (existsSync(home)) writeFileSync("dist/index.html", readFileSync(home, "utf8").replace(/\s*<meta name="robots"[^>]*>/, ""));
    },
  }],
  base: "/",
  define: { __UPDATED__: JSON.stringify(UPDATED) },
});
