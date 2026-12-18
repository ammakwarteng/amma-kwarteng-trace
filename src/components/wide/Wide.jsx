import { useEffect, useRef, useState } from "react";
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
  About    one big statement; its words fill in from outline to solid as you scroll past.
  Projects one full-width row per lab; on a laptop the lab's picture follows the mouse over its
  row; on phones each row shows its picture underneath.
  Contact  the email address as one big line, with the links under it.
*/

function Statement() {
  const ref = useRef(null);
  const words = about[0].split(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el || STILL()) return;
    const spans = [...el.querySelectorAll(".wsay__w")];
    el.classList.add("is-live");
    const st = ScrollTrigger.create({
      trigger: el, start: "top 80%", end: "bottom 45%", scrub: true,
      onUpdate: ({ progress }) => {
        const n = Math.round(progress * spans.length);
        spans.forEach((s, i) => s.classList.toggle("is-on", i < n));
      },
    });
    return () => { st.kill(); el.classList.remove("is-live"); };
  }, []);
  return (
    <p className="wsay" ref={ref}>
      {words.map((w, i) => <span key={i}><span className="wsay__w">{w}</span>{i < words.length - 1 ? " " : ""}</span>)}
    </p>
  );
}

function Rows() {
  const listRef = useRef(null);
  const picRef = useRef(null);
  const [cur, setCur] = useState(-1);
  useEffect(() => {
    const list = listRef.current, pic = picRef.current;
    if (!list || !pic || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = STILL();
    const xTo = gsap.quickTo(pic, "x", { duration: still ? 0 : 0.55, ease: "power3" });
    const yTo = gsap.quickTo(pic, "y", { duration: still ? 0 : 0.55, ease: "power3" });
    const move = (e) => { xTo(e.clientX); yTo(e.clientY); };
    const enter = (e) => { gsap.set(pic, { x: e.clientX, y: e.clientY }); };
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerenter", enter);
    return () => { list.removeEventListener("pointermove", move); list.removeEventListener("pointerenter", enter); };
  }, []);
  return (
    <>
      <ol className="wrows" ref={listRef} onPointerLeave={() => setCur(-1)}>
        {projects.map((p, i) => (
          <li key={p.slug} className={`wrow ${cur === i ? "is-on" : ""}`}>
            <a href={`/projects/${p.slug}`} className="wrow__link" onPointerEnter={() => setCur(i)} onFocus={() => setCur(i)} onBlur={() => setCur(-1)}>
              <span className="wrow__name">{p.name}</span>
              <span className="wrow__tags mono">{p.tags.join(" · ")}</span>
              <span className="wrow__pic" aria-hidden="true"><img src={url(p.gallery[0].src)} alt="" loading="lazy" width="1120" height="700" /></span>
            </a>
          </li>
        ))}
      </ol>
      <a className="wrows__all mono" href="/projects">All projects →</a>
      {/* the picture that follows the mouse (laptops) */}
      <div className={`wfollow ${cur >= 0 ? "is-on" : ""}`} ref={picRef} aria-hidden="true">
        {projects.map((p, i) => <img key={p.slug} className={cur === i ? "is-cur" : ""} src={url(p.gallery[0].src)} alt="" loading="lazy" />)}
        <i className="wfollow__mark" />
      </div>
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
