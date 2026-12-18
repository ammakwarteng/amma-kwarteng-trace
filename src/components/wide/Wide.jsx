import Access from "./Access.jsx";
import { Fragment, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { about, projects } from "../../data/content.js";
import "./wide.css";

gsap.registerPlugin(ScrollTrigger);
const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const STILL = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
  The front page below TRACE, everything running the full width of the screen (Amma's choice,
  so no side is ever left empty):
  No big section titles (Amma's choice); BigTitle() is kept but unused.
  About    the rest of the introduction as one statement; its words rise in as it comes into view.
  (The scrolling line of tools was removed at Amma's request; Tools() is kept but unused.)
  Projects the lab names stacked large beside one big picture (after fine acts): the chosen name
           gets a dot and an arrow, and its picture opens from the bottom up. Laptops: pointing
           at a name. Phones: the picture sits under the names and follows the scroll.
  Contact  lives in the footer (Footer.jsx).
*/

// the statement: the rest of About in big lettering, solid white (the opening line sits in the
// hero, beside TRACE)
function Statement() {
  const ref = useRef(null);
  // the words rise in, one after another, as the statement comes into view
  useEffect(() => {
    const el = ref.current;
    if (!el || STILL()) return;
    const w = el.querySelectorAll(".wsay-w > span");
    gsap.set(w, { yPercent: 110 });
    const st = ScrollTrigger.create({
      trigger: el, start: "top 82%", once: true,
      onEnter: () => gsap.to(w, { yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.018 }),
    });
    return () => { st.kill(); gsap.set(w, { clearProps: "all" }); };
  }, []);
  return (
    <p className="wsay" ref={ref}>
      {about[1].split(" ").map((w, k) => <Fragment key={k}>{k > 0 && " "}<span className="wsay-w"><span>{w}</span></span></Fragment>)}
    </p>
  );
}

// every tool named in the labs, once each, in the order they first appear
const TOOLS = [...new Set(projects.flatMap((p) => p.tags))];
function Tools() {
  const run = TOOLS.map((t) => <span key={t} className="wtools__t">{t}</span>);
  return (
    <div className="wtools" aria-label={`Tools: ${TOOLS.join(", ")}`}>
      <div className="wtools__track" aria-hidden="true">{run}{run.map((el, i) => <span key={"b" + i} className="wtools__t is-copy">{TOOLS[i]}</span>)}</div>
    </div>
  );
}

// a huge section title (after fine acts): the word rises into view from behind its own edge
export function BigTitle({ id, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current?.firstElementChild;
    if (!el || STILL()) return;
    gsap.set(el, { yPercent: 105 });
    const st = ScrollTrigger.create({
      trigger: ref.current, start: "top 88%", once: true,
      onEnter: () => gsap.to(el, { yPercent: 0, duration: 1.2, ease: "expo.out" }),
    });
    return () => { st.kill(); gsap.set(el, { clearProps: "all" }); };
  }, []);
  return <h2 id={id} className="wtitle" ref={ref}><span>{children}</span></h2>;
}

// the labs as a list beside one big picture (after fine acts): pointing at a name opens its
// picture from the bottom up. On phones each lab is its picture with its name under it.
function Work() {
  const [on, setOn] = useState(0);
  const rootRef = useRef(null);
  const picsRef = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const pic = picsRef.current?.children[on];
    if (!pic || STILL()) return;
    gsap.fromTo(pic, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.8, ease: "power3.inOut", overwrite: true });
  }, [on]);
  // phones (after fine acts): the names stacked, one picture under them; scrolling down the
  // section moves the dot from name to name and the picture follows
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(max-width: 760px)", () => {
      const st = ScrollTrigger.create({
        trigger: rootRef.current, start: "top 55%", end: "bottom 85%",
        onUpdate: (self) => setOn(Math.min(projects.length - 1, Math.floor(self.progress * projects.length))),
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, []);
  return (
    <div className="wwork" ref={rootRef}>
      <ol className="wwork__list">
        {projects.map((p, k) => (
          <li key={p.slug} className={k === on ? "is-on" : ""}>
            <a href={`/projects/${p.slug}`} className="wwork__link" onMouseEnter={() => setOn(k)} onFocus={() => setOn(k)}>
              <span className="wwork__dot" aria-hidden="true" />
              <span className="wwork__name">{p.name}<span className="wwork__arrow" aria-hidden="true">↗</span></span>
            </a>
          </li>
        ))}
      </ol>
      <div className="wwork__pics" ref={picsRef} aria-hidden="true">
        {projects.map((p, k) => (
          <span key={p.slug} className={`wwork__pic ${k === on ? "is-on" : ""}`}><img src={url(p.gallery[0].src)} alt="" loading="lazy" width="1120" height="700" /></span>
        ))}
      </div>
      <p className="wwork__all"><a href="/projects">View all projects →</a></p>
    </div>
  );
}

export default function Wide() {
  return (
    <div className="wide">
      <section id="about" className="wsec wsec--about" aria-labelledby="h-about">
        <h2 id="h-about" className="visually-hidden">About</h2>
        <Statement />
      </section>
      <section id="projects" className="wsec wsec--projects" aria-labelledby="h-projects">
        <h2 id="h-projects" className="visually-hidden">Projects</h2>
        <Work />
      </section>
      <section id="access" className="wsec wsec--access" aria-labelledby="h-access">
        <h2 id="h-access" className="visually-hidden">Resume</h2>
        <Access />
      </section>
    </div>
  );
}
