import { about, projects } from "../../data/content.js";
import { links } from "../../data/site.js";
import EmailLink from "../EmailLink.jsx";
import "./wide.css";

const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const STILL = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
  The front page below TRACE, everything running the full width of the screen (Amma's choice,
  so no side is ever left empty):
  About    one big statement.
  Projects one full-width row per lab, its picture under the name.
  Contact  the email address as one big line, with the links under it.
*/

// the statement stays solid white (Amma: no outlined words)
function Statement() {
  return <p className="wsay">{about[0]}</p>;
}

// one full-width row per lab: the name, the tools, and the lab's picture under them (every size)
function Rows() {
  return (
    <>
      <ol className="wrows">
        {projects.map((p) => (
          <li key={p.slug} className="wrow">
            <a href={`/projects/${p.slug}`} className="wrow__link">
              <span className="wrow__name">{p.name}</span>
              <span className="wrow__tags mono">{p.tags.join(" · ")}</span>
              <span className="wrow__pic" aria-hidden="true"><img src={url(p.gallery[0].src)} alt="" loading="lazy" width="1120" height="700" /></span>
            </a>
          </li>
        ))}
      </ol>
      <a className="wrows__all mono" href="/projects">All projects →</a>
    </>
  );
}

export default function Wide() {
  return (
    <div className="wide">
      <section id="about" className="wsec wsec--about" aria-labelledby="h-about">
        <h2 id="h-about" className="visually-hidden">About</h2>
        <Statement />
        <p className="wmore">{about[1]}</p>
      </section>
      <section id="projects" className="wsec wsec--projects" aria-labelledby="h-projects">
        <h2 id="h-projects" className="visually-hidden">Projects</h2>
        <Rows />
      </section>
      <section id="contact" className="wsec wsec--contact" aria-labelledby="h-contact">
        <h2 id="h-contact" className="visually-hidden">Contact</h2>
        <div className="wmail"><EmailLink variant="full" /></div>
        <ul className="wlinks mono">
          {links.map((l) => <li key={l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a></li>)}
        </ul>
      </section>
    </div>
  );
}
