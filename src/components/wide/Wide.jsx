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
  Projects the labs as a list beside one big picture; pointing at a name opens its picture with a
           stepped reveal (after the 33 letters site). Phones: each lab's picture with its name under
           it. Pictures open the same way when they first come into view.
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
// the stepped reveal (after the 33 letters site): a picture opens as a stair-stepped pyramid
// rising from the bottom, wide steps first, until it fills the frame
const STEPS = 6, TH = 0.16, SW = 0.5 / (STEPS + 1);
function stepClip(p) {
  const base = (1 - p * (1 + STEPS * TH) + STEPS * TH) * 100;   // the pyramid's bottom edge, in %
  const L = [], R = [];
  for (let k = 0; k < STEPS; k++) {
    const x = k * SW * 100, y0 = base - k * TH * 100, y1 = base - (k + 1) * TH * 100;
    L.push(`${x}% ${y0}%`, `${x}% ${y1}%`);
    R.unshift(`${100 - x}% ${y1}%`, `${100 - x}% ${y0}%`);
  }
  return `polygon(0% 300%, ${L.join(", ")}, ${R.join(", ")}, 100% 300%)`;
}
function stepIn(el, duration = 0.9) {
  const st = { p: 0 };
  el.style.clipPath = stepClip(0);
  return gsap.to(st, { p: 1, duration, ease: "power2.inOut", overwrite: true,
    onUpdate: () => { el.style.clipPath = stepClip(st.p); },
    onComplete: () => { el.style.clipPath = ""; } });
}

function Work() {
  const [on, setOn] = useState(0);
  const [prev, setPrev] = useState(-1);   // the picture underneath while the next one opens
  const pick = (k) => { if (k !== on) { setPrev(on); setOn(k); } };
  const picsRef = useRef(null);
  const listRef = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const pic = picsRef.current?.children[on];
    if (!pic || STILL()) return;
    const tw = stepIn(pic, 0.8);
    return () => tw.kill();
  }, [on]);
  // each picture opens with the stepped reveal the first time it comes into view
  useEffect(() => {
    if (STILL()) return;
    const big = picsRef.current, inline = [...(listRef.current?.querySelectorAll(".wwork__pic--inline") || [])];
    const targets = [big, ...inline].filter((el) => el && el.offsetParent !== null);
    targets.forEach((el) => { el.style.clipPath = stepClip(0); });
    const sts = targets.map((el) => ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => stepIn(el, 1.1) }));
    return () => { sts.forEach((t) => t.kill()); targets.forEach((el) => { el.style.clipPath = ""; }); };
  }, []);
  return (
    <div className="wwork">
      <ol className="wwork__list" ref={listRef}>
        {projects.map((p, k) => (
          <li key={p.slug} className={k === on ? "is-on" : ""}>
            <a href={`/projects/${p.slug}`} className="wwork__link" onMouseEnter={() => pick(k)} onFocus={() => pick(k)}>
              <span className="wwork__pic wwork__pic--inline" aria-hidden="true"><img src={url(p.gallery[0].src)} alt="" loading="lazy" width="1120" height="700" /></span>
              <span className="wwork__name">{p.name}</span>
              <span className="wwork__tags mono">{p.tags.join(" · ")}</span>
            </a>
          </li>
        ))}
        <li className="wwork__all"><a className="mono" href="/projects">All projects →</a></li>
      </ol>
      <div className="wwork__pics" ref={picsRef} aria-hidden="true">
        {projects.map((p, k) => (
          <span key={p.slug} className={`wwork__pic ${k === on ? "is-on" : k === prev ? "is-prev" : ""}`}><img src={url(p.gallery[0].src)} alt="" loading="lazy" width="1120" height="700" /></span>
        ))}
      </div>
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
    </div>
  );
}
