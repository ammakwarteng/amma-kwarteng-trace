import { leaveTrace } from "../../trace.js";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LockWord from "../daylight/LockWord.jsx";
import "./Trail.css";

/*
  The sections below the hero, set on one grid with equal outer margins. Headings alternate sides
  (About on the right, Projects on the left, and so on); opened content always reads from the left.
  One registration crosshair travels from the outlined letter of one heading to the next as you
  scroll: the alternating headings are its invisible path. No line is drawn.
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

  // The travelling crosshair. Each heading's outlined letter is a stop. The crosshair rests on a
  // stop while that heading is being read, and moves to the next one during the last stretch of
  // scroll before the next heading reaches the reading line (55% down a steady screen height).
  // Neighbouring closed headings: it glides across. After an open section (or a long gap): it lets
  // go of the first and locks onto the next, closing in from wide, rather than flying across the
  // text. Stops are measured again whenever a section opens, closes or the screen changes size.
  // Reduced motion: no travelling; each heading keeps its own marks.
  const markRef = useRef(null);
  useEffect(() => {
    const wrap = wrapRef.current, mark = markRef.current;
    gsap.registerPlugin(ScrollTrigger);
    const words = [...wrap.querySelectorAll(".trail__title .lockword")];
    const mm = gsap.matchMedia();
    mm.add({ move: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" }, ({ conditions: c }) => {
      if (c.still) { words.forEach((w) => w.classList.add("is-in")); return; }
      wrap.classList.add("has-mark");
      const box = mark.firstElementChild;
      const probe = document.createElement("div");
      probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none";
      document.body.appendChild(probe);
      let vh = probe.offsetHeight || innerHeight, lastW = innerWidth;
      // stops are read fresh on every update: headings can still be settling (the hero's entrance,
      // fonts, a section opening), and reading positions while scrolling costs next to nothing
      const locks = words.map((w) => w.querySelector(".lock"));
      const fs = locks.map((l) => getComputedStyle(l).fontSize);
      let stops = [];
      const measure = () => {
        if (innerWidth !== lastW) { lastW = innerWidth; vh = probe.offsetHeight || innerHeight; }
        locks.forEach((l, k) => { fs[k] = getComputedStyle(l).fontSize; });
        update();
      };
      const read = () => {
        const t = wrap.getBoundingClientRect();
        stops = locks.map((l, k) => {
          const r = l.getBoundingClientRect();
          return { x: r.left - t.left, y: r.top - t.top, w: r.width, h: r.height, fs: fs[k], mid: r.top + scrollY + r.height / 2,
            open: l.closest(".trail__sec").classList.contains("is-open") };
        });
      };
      const lerp = (a, b, k) => a + (b - a) * k;
      const ease = (k) => k * k * (3 - 2 * k);
      const place = (s, o, sc) => {
        box.style.width = `${s.w}px`; box.style.height = `${s.h}px`; box.style.fontSize = s.fs;
        gsap.set(mark, { x: s.x, y: s.y, opacity: o });
        gsap.set(box, { scale: sc });
      };
      const update = () => {
        read();
        if (!stops.length) return;
        const line = scrollY + vh * 0.55, span = vh * 0.45;
        let i = stops.findIndex((s) => s.mid > line);   // the next stop not yet reached
        if (i === -1) return place(stops[stops.length - 1], 1, 1);
        const next = stops[i], prev = stops[i - 1];
        // it rests on each letter for the first 40% of the way to the next heading, then moves
        const run = prev ? Math.min(span, (next.mid - prev.mid) * 0.6) : span;
        const k = Math.min(1, Math.max(0, (line - (next.mid - run)) / run));   // 0..1 over the last stretch
        if (!prev) return place(next, ease(k), lerp(1.9, 1, ease(k)));   // first lock-on (About)
        // glide only across empty space: past an open section's content it locks off and on instead
        if (!prev.open && next.mid - prev.mid <= vh * 0.9) {
          const e = ease(k);
          return place({ x: lerp(prev.x, next.x, e), y: lerp(prev.y, next.y, e), w: lerp(prev.w, next.w, e), h: lerp(prev.h, next.h, e), fs: next.fs }, 1, 1);
        }
        if (k < 0.5) return place(prev, 1 - ease(k * 2), 1);
        const e = ease(k * 2 - 1);
        place(next, e, lerp(1.9, 1, e));
      };
      const st = ScrollTrigger.create({ trigger: wrap, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: measure });
      let q = 0;
      const ro = new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(measure); });
      ro.observe(wrap);
      wrap.querySelectorAll(".trail__sec, .trail__panel-inner").forEach((el) => ro.observe(el));
      document.fonts?.ready?.then(measure);
      measure();
      return () => {
        st.kill(); ro.disconnect(); cancelAnimationFrame(q); probe.remove();
        wrap.classList.remove("has-mark");
        gsap.set([mark, box], { clearProps: "all" });
      };
    });
    return () => mm.revert();
  }, [sections.length]);

  return (
    <div className="trail" ref={wrapRef}>
      {/* the travelling crosshair: the same brackets and ticks as on each heading's letter */}
      <span className="trail__mark lockword is-in" ref={markRef} aria-hidden="true"><span className="lock"><i /></span></span>

      {sections.map((s, i) => {
        const isOpen = open.has(s.id);
        const panelId = `${s.id}-panel`;
        return (
          <section
            key={s.id}
            id={s.id}
            className={`trail__sec ${(i + start - 1) % 2 ? "" : "is-flip"} ${isOpen ? "is-open" : ""}`}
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
