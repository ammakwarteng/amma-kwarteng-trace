import { useEffect } from "react";
import LockWord from "../components/daylight/LockWord.jsx";
import ProjectCards from "../components/sections/ProjectCards.jsx";
import Skills from "../components/sections/Skills.jsx";
import Certifications from "../components/sections/Certifications.jsx";
import Community from "../components/sections/Community.jsx";
import Resume from "../components/sections/Resume.jsx";
import "../components/daylight/daylight.css";

// A section on its own page (/projects, /skills, /certifications, /community, /resume), so the
// front page stays short. The content is the same as the section on the front page used to be.
export const SECTION_PAGES = {
  projects: { title: "Projects", body: () => <ProjectCards /> },
  skills: { title: "Skills", body: () => <Skills /> },
  certifications: { title: "Certifications", body: () => <Certifications /> },
  community: { title: "Community", body: () => <Community /> },
  resume: { title: "Resume", body: () => <Resume /> },
};

export default function SectionPage({ id }) {
  const page = SECTION_PAGES[id];
  useEffect(() => { document.title = `${page.title} · Amma Kwarteng`; }, [page.title]);
  return (
    <main className="rm rm--section" id="main">
      <header className="rm-head">
        <h1 className="rm-title" style={{ "--long": page.title.length }}><LockWord text={page.title} /></h1>
      </header>
      <div className="rm-section__body">{page.body()}</div>
      {id === "projects" && <a className="lab__back mono" href="/school">coursework</a>}
    </main>
  );
}
