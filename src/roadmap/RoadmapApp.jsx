import { stageBySlug } from "./data.js";
import StagePage from "./StagePage.jsx";
import OwnerPage from "./OwnerPage.jsx";
import SchoolPage from "./SchoolPage.jsx";
import CtfPage from "./CtfPage.jsx";
import ProjectPage from "./ProjectPage.jsx";
import { lazy, Suspense } from "react";
import { projects } from "../data/content.js";
// the project collection carries the portfolio styles, so it loads only on its own page
const ProjectsIndex = lazy(() => import("./ProjectsIndex.jsx"));
import "./roadmap.css";

// The career roadmap pages: /roadmap/<stage> for everyone, /owner for the owner's sign-in.
export default function RoadmapApp({ path }) {
  const m = path.match(/^\/roadmap\/([a-z0-9-]+)\/?$/);
  // old links to the earlier first stages (help desk, cybersecurity auditor) open the first roadmap page
  const asked = m && (["help-desk", "cybersecurity-auditor"].includes(m[1]) ? "iam-analyst" : m[1]);
  const slug = asked && stageBySlug(asked) ? asked : null;
  const page = path.replace(/\/$/, "");
  const lab = projects.find((p) => p.slug && page === `/projects/${p.slug}`);
  const all = page === "/projects";
  const toPortfolio = page === "/school" || page === "/ctf" || !!lab || all;
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="rm-bar">
        <a className="rm-bar__home" href="/">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5.5" /><path d="M12 3v5M12 16v5M3 12h5M16 12h5" /></svg>
          <span className="visually-hidden">Amma Kwarteng, home</span>
        </a>
        <a className="rm-bar__back mono" href={lab ? "/projects" : all ? "/#projects" : toPortfolio ? "/" : "/#about"}>{lab ? "← projects" : toPortfolio ? "← portfolio" : "← about · roadmap"}</a>
      </header>
      {page === "/owner" ? <OwnerPage /> : page === "/school" ? <SchoolPage /> : page === "/ctf" ? <CtfPage /> : all ? <Suspense fallback={null}><ProjectsIndex /></Suspense> : lab ? <ProjectPage p={lab} /> : slug ? <StagePage slug={slug} /> : (
        <main className="rm" id="main">
          <header className="rm-head">
            <p className="rm-kicker mono">404 · not found</p>
            <h1 className="rm-title">lost the trace</h1>
            <p className="rm-goal">This page doesn't exist. <a href="/">Back to the portfolio</a>.</p>
          </header>
        </main>
      )}
    </>
  );
}
