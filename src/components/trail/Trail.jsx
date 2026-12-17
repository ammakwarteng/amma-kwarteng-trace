import { leaveTrace } from "../../trace.js";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LockWord from "../daylight/LockWord.jsx";
import "./Trail.css";

/*
  The sections below the hero, one column on the left. Tracing is typographic: as each section's
  heading comes into view, its own registration marks (the brackets and ticks of the crosshair on
  one letter) draw in from wide and faint to sharp and in place, like a lens finding focus.
  Nothing else moves or is drawn, so opening and closing a section never bends anything.
*/

export default function Trail({ sections, start = 1 }) {
  const wrapRef = useRef(null);
  // Every section starts closed; the visitor opens what they want to read.
  const [open, setOpen] = useState(() => new Set());
  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else { next.add(id); leaveTrace("access.read", id, "allow", "section"); }
      return next;
    });

  // Jumping to a section (menu links, scroll arrow, a shared #link) opens it, except About,
  // which stays closed until its own title is tapped.
  useEffect(() => {
    const autoOpens = (id) => id !== "about" && sections.some((s) => s.id === id);
    const openFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (autoOpens(id)) { leaveTrace("access.read", id, "allow", "section"); setOpen((prev) => new Set(prev).add(id)); }
    };
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      if (autoOpens(id)) { leaveTrace("access.read", id, "allow", "section"); setOpen((prev) => new Set(prev).add(id)); }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      document.removeEventListener("click", onClick);
    };
  }, [sections]);

  // The project numbers drift a little against the scroll.
  useEffect(() => {
    const wrap = wrapRef.current;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const wall = wrap.querySelector("#projects .projects-wrap");
      if (wall) gsap.fromTo(wall, { "--p": 0 }, { "--p": 1, ease: "none",
        scrollTrigger: { trigger: wall, start: "top bottom", end: "bottom top", scrub: 0.5 } });
      // sections opening and closing change the page's length, so the triggers re-measure
      let q = 0;
      const ro = new ResizeObserver(() => { clearTimeout(q); q = setTimeout(() => ScrollTrigger.refresh(), 120); });
      ro.observe(wrap);
      return () => { ro.disconnect(); clearTimeout(q); };
    });
    return () => mm.revert();
  }, []);

  // Each heading's registration marks draw into formation once the heading reaches the part of
  // the screen you're reading (a little above the middle): the corner brackets close in from wide
  // and faint, then the crosshair ticks draw in to meet them. GSAP moves the brackets themselves
  // (a real element, so every browser redraws it, Safari included); the ticks follow with a class.
  // Played once per heading; under reduced motion the marks simply sit in place.
  useEffect(() => {
    const wrap = wrapRef.current;
    gsap.registerPlugin(ScrollTrigger);
    const words = [...wrap.querySelectorAll(".trail__title .lockword")];
    const mm = gsap.matchMedia();
    mm.add({ move: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" }, ({ conditions: c }) => {
      if (c.still) { words.forEach((w) => w.classList.add("is-in")); return; }
      words.forEach((w) => {
        const marks = w.querySelector(".lock > i");
        w.classList.add("is-traced");
        gsap.set(marks, { opacity: 0, scale: 1.9 });
        gsap.timeline({ scrollTrigger: { trigger: w, start: "top 62%", once: true } })
          .to(marks, { opacity: 1, scale: 1, duration: 1.3, ease: "power3.out" })
          .call(() => w.classList.add("is-ticked"), null, 0.55);
      });
      return () => words.forEach((w) => {
        w.classList.remove("is-traced", "is-ticked");
        gsap.set(w.querySelector(".lock > i"), { clearProps: "opacity,transform" });
      });
    });
    return () => mm.revert();
  }, [sections.length]);

  return (
    <div className="trail" ref={wrapRef}>

      {sections.map((s, i) => {
        const isOpen = open.has(s.id);
        const panelId = `${s.id}-panel`;
        return (
          <section
            key={s.id}
            id={s.id}
            className={`trail__sec ${isOpen ? "is-open" : ""}`}
            aria-labelledby={`${s.id}-title`}
          >
            <div className="trail__head-row">
              <span className="trail__hop mono">{String(i + start).padStart(2, "0")} · {s.kicker || s.label}</span>
            </div>
            <h2 className="trail__h" id={`${s.id}-title`}>
              <button
                type="button"
                className="trail__toggle"
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-label={s.label}
                onClick={() => toggle(s.id)}
              >
                <span className="trail__title" data-text={s.label}><LockWord text={s.label} split manual /></span>
                <span className="trail__icon" aria-hidden="true" />
              </button>
            </h2>
            <div className="trail__panel" id={panelId} {...(isOpen ? {} : { inert: "" })}>
              <div className="trail__panel-inner">
                <div className="trail__body">{s.body}</div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
