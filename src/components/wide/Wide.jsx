import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { about, projects } from "../../data/content.js";
import { links } from "../../data/site.js";
import EmailLink from "../EmailLink.jsx";
import "./wide.css";

gsap.registerPlugin(ScrollTrigger);
const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const STILL = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
  The front page below TRACE, everything running the full width of the screen (Amma's choice,
  so no side is ever left empty):
  About    the rest of the introduction as one big statement (its opening line sits beside TRACE).
  Tools    a slow, endless line of the tools from the labs, between About and Projects.
  Projects the labs side by side: on laptops the section holds still while they slide across as
           you scroll; on phones you swipe through them. Reduced motion: stacked rows.
  Contact  the email address, with the links under it.
*/

// the statement: the rest of About in big lettering, solid white (the opening line sits in the
// hero, beside TRACE)
function Statement() {
  return <p className="wsay">{about[1]}</p>;
}

// every tool named in the labs, once each, in the order they first appear
const TOOLS = [...new Set(projects.flatMap((p) => p.tags))];
function Tools() {
  const run = TOOLS.map((t) => <span key={t} className="wtools__t">{t}</span>);
  return (
    <div className="wtools mono" aria-label={`Tools: ${TOOLS.join(", ")}`}>
      <div className="wtools__track" aria-hidden="true">{run}{run.map((el, i) => <span key={"b" + i} className="wtools__t is-copy">{TOOLS[i]}</span>)}</div>
    </div>
  );
}

// one full-width row per lab: the name, the tools, and the lab's picture under them (every size)
function Rows() {
  const ref = useRef(null);
  useEffect(() => {
    const sec = ref.current?.closest(".wsec--projects");
    const track = ref.current;
    if (!sec || !track) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)", () => {
      sec.classList.add("is-h");
      const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      const tw = gsap.to(track, { x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      return () => { tw.scrollTrigger?.kill(); tw.kill(); gsap.set(track, { clearProps: "transform" }); sec.classList.remove("is-h"); };
    });
    return () => mm.revert();
  }, []);
  return (
    <>
      <ol className="wrows" ref={ref}>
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
      </section>
      <Tools />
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
