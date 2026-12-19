import Header from "./components/Header.jsx";
import Loader from "./components/loader/Loader.jsx";
import HeroDaylight from "./components/daylight/HeroDaylight.jsx";
import { AboutSection } from "./components/sections/About.jsx";
import Trail from "./components/trail/Trail.jsx";
import EmailLink from "./components/EmailLink.jsx";
import Certifications from "./components/sections/Certifications.jsx";
import Resume from "./components/sections/Resume.jsx";
import Projects from "./components/sections/Projects.jsx";
import Skills from "./components/sections/Skills.jsx";
import Community from "./components/sections/Community.jsx";
import Volunteer from "./components/sections/Volunteer.jsx";
import { navItems, links } from "./data/site.js";
import { Statement, Note, WorkGrid } from "./components/story/Story.jsx";

// Each section that is ready (see navItems in site.js). About is part of the hero stage
// (Hero.jsx), so the numbered sections below it start at 02.
// big sentences, the work grid and a handwritten note, set between sections (drafts for Amma to pick)
const AFTER = {
  about: <Statement>I like knowing who has access to what, and why.</Statement>,
  projects: <><Statement>I break my own labs so I learn how to fix them.</Statement><WorkGrid /></>,
};
const NOTE = { certifications: <Note className="story__note--certs">still learning</Note> };

const sections = navItems.map((item) => ({
  ...item,
  after: AFTER[item.id],
  note: NOTE[item.id],
  body:
    item.id === "about" ? (
      <AboutSection />
    ) : item.id === "projects" ? (
      <Projects />
    ) : item.id === "skills" ? (
      <Skills />
    ) : item.id === "certifications" ? (
      <Certifications />
    ) : item.id === "community" ? (
      <Community />
    ) : item.id === "volunteer" ? (
      <Volunteer />
    ) : item.id === "resume" ? (
      <Resume />
    ) : item.id === "contact" ? (
      <div className="trail__contact">
        <EmailLink variant="full" />
        <ul className="trail__links">
          {links.map((l) => (
            <li key={l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
          ))}
        </ul>
      </div>
    ) : null,
}));

// The intro film was removed (Amma's choice); every visit opens with the logo screen.
// The film is kept in the git history (src/components/intro) should it come back.
export default function App() {
  return (
    <>
      <Loader />
      <a className="skip-link" href="#projects">Skip to content</a>
      <main>
        <div style={{ position: "relative" }}>
          <Header />
          <HeroDaylight />
        </div>
        <Trail sections={sections} />
      </main>
      <footer className="site-footer mono">
        <span>© {new Date().getFullYear()} Amma Kwarteng</span>
      </footer>
    </>
  );
}
