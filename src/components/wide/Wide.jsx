import { Fragment, useEffect, useRef } from "react";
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
  About    the rest of the introduction as one statement; its words rise in as it comes into view.
  (The scrolling line of tools was removed at Amma's request; Tools() is kept but unused.)
  Projects the labs side by side: on laptops the section holds still while they slide across as
           you scroll; on phones you swipe through them. The pictures open from the bottom up as
           they come into view. Reduced motion: stacked rows, no movement.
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

// one full-width row per lab: the name, the tools, and the lab's picture under them (every size)
function Rows() {
  const ref = useRef(null);
  useEffect(() => {
    const sec = ref.current?.closest(".wsec--projects");
    const track = ref.current;
    if (!sec || !track) return;
    // each picture opens from the bottom up as it comes into view
    const pics = [...track.querySelectorAll(".wrow__pic")];
    let reveal = [];
    if (!STILL()) {
      gsap.set(pics, { clipPath: "inset(100% 0 0 0)" });
      reveal = pics.map((pic, k) => ScrollTrigger.create({
        trigger: matchMedia("(min-width: 761px)").matches ? sec : pic,
        start: "top 75%", once: true,
        onEnter: () => gsap.to(pic, { clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: "power4.inOut", delay: matchMedia("(min-width: 761px)").matches ? k * 0.12 : 0 }),
      }));
    }
    const mm = gsap.matchMedia();
    mm.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)", () => {
      sec.classList.add("is-h");
      const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      const tw = gsap.to(track, { x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      return () => { tw.scrollTrigger?.kill(); tw.kill(); gsap.set(track, { clearProps: "transform" }); sec.classList.remove("is-h"); };
    });
    return () => { mm.revert(); reveal.forEach((t) => t.kill()); gsap.set(pics, { clearProps: "clipPath" }); };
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
      <section id="projects" className="wsec wsec--projects" aria-labelledby="h-projects">
        <h2 id="h-projects" className="visually-hidden">Projects</h2>
        <Rows />
      </section>
    </div>
  );
}
