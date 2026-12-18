import Projects from "../components/sections/Projects.jsx";
import { Statement, WorkGrid } from "../components/story/Story.jsx";
import "../components/Hero.css";
import "../components/daylight/daylight.css";
import "../components/daylight/desktop.css";

// /projects: the project collection, opened from the Projects entrance on the main page.
// The project cards (with Build. Break. Learn.), the line and the work grid, as they were.
export default function ProjectsIndex() {
  return (
    <main className="pj" id="main">
      <h1 className="visually-hidden">Projects</h1>
      <div className="pj__cards"><Projects /></div>
      <div className="trail__after">
        <Statement>I break my own labs so I learn how to fix them.</Statement>
        <WorkGrid />
      </div>
    </main>
  );
}
