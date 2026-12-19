import { projects, ctfs } from "../../data/content.js";
import "@fontsource/caveat/500.css";
import "./story.css";

const url = (src) => `${import.meta.env.BASE_URL}${src}`;

// A big sentence in Amma's own voice, set between sections.
export function Statement({ children }) {
  return <p className="story__line">{children}</p>;
}

// A small handwritten note with a curved arrow.
export function Note({ children, className = "" }) {
  return (
    <span className={`story__note ${className}`} aria-hidden="true">
      {children}
      <svg viewBox="0 0 40 40"><path d="M30 4C34 18 28 30 10 34M10 34l8-7M10 34l9 4" /></svg>
    </span>
  );
}

// The work, all of it in view: two screenshots from each lab and the CTF, in black and white.
// Each one opens its lab's own page.
const TILES = [
  ...projects.flatMap((p) => (p.gallery || []).slice(0, 2).map((g) => ({ ...g, href: `/projects/${p.slug}`, name: p.name }))),
  ...(ctfs[0]?.gallery || []).filter((g) => /ctf-0[26]/.test(g.src)).map((g) => ({ ...g, href: "/ctf", name: ctfs[0].name })),
];

export function WorkGrid() {
  return (
    <ul className="story__grid" aria-label="Screenshots from my labs">
      {TILES.map((t) => (
        <li key={t.src}>
          <a href={t.href} aria-label={`${t.name}: ${t.caption}`}>
            <img src={url(t.src)} alt="" loading="lazy" />
          </a>
        </li>
      ))}
    </ul>
  );
}
