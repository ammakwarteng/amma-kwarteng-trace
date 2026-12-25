import SchoolPage from "./SchoolPage.jsx";
import CtfPage from "./CtfPage.jsx";
import ProjectPage from "./ProjectPage.jsx";
import { projects } from "../data/content.js";
import "./roadmap.css";

// The career roadmap pages: /roadmap/<stage> for everyone, /owner for the owner's sign-in.
export default function RoadmapApp({ path }) {
  // the roadmap was taken off the site (Amma's choice, December 2026): /roadmap/... and /owner now show
  // "not found". The pages stay in this folder and the data in Supabase, to bring back if she wants.
  const page = path.replace(/\/$/, "");
  const lab = projects.find((p) => p.slug && page === `/projects/${p.slug}`);
  const toPortfolio = page === "/school" || page === "/ctf" || !!lab;
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="rm-bar">
        <a className="rm-bar__home" href="/">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5.5" /><path d="M12 3v5M12 16v5M3 12h5M16 12h5" /></svg>
          <span className="visually-hidden">Amma Kwarteng, home</span>
        </a>
        <a className="rm-bar__back mono" href={lab ? "/#projects" : toPortfolio ? "/" : "/#about"}>{toPortfolio ? "← portfolio" : "← about · roadmap"}</a>
      </header>
      {page === "/school" ? <SchoolPage /> : page === "/ctf" ? <CtfPage /> : lab ? <ProjectPage p={lab} /> : (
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
