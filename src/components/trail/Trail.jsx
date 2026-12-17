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

  // The travelling crosshair. Each heading's outlined letter is a stop. Whichever heading has most
  // recently crossed the reading line (55% down a steady screen height) is the target, and the
  // crosshair moves to it in a quick 0.3s power2.out tween as soon as the target changes. A new
  // target mid-move retargets the same tween (nothing queues), so fast scrolling keeps up.
  // When it lands, that heading keeps its own (identical) marks from then on, and the travelling
  // set hides in the same frame, so nothing doubles. Neighbouring closed headings: it slides across. Across an open section (or a long jump): it
  // locks straight onto the new letter, closing in from wide, rather than flying over the text.
  // Stops are measured again whenever a section opens, closes or the screen changes size.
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
        const t = wrap.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
        stops = locks.map((l, k) => {
          const r = l.getBoundingClientRect();
          // on the device-pixel grid, the way the browser draws the heading's own box, so the two
          // sets of marks render identically
          const px = (v) => Math.round(v * dpr) / dpr;
          return { x: px(r.left) - px(t.left), y: px(r.top) - px(t.top), w: px(r.right) - px(r.left), h: px(r.bottom) - px(r.top), fs: fs[k], mid: r.top + scrollY + r.height / 2,
            open: l.closest(".trail__sec").classList.contains("is-open") };
        });
      };
      const D = 0.3, EASE = "power2.out";
      // one tween per move; a new target replaces it (overwrite), so nothing ever queues
      const moveTo = (s) => {
        gsap.to(mark, { x: s.x, y: s.y, duration: D, ease: EASE, overwrite: "auto" });
        gsap.to(box, { width: s.w, height: s.h, duration: D, ease: EASE, overwrite: "auto" });
      };
      let at = -1, moving = false, done = 0, reveal = null;
      const snap = (s) => {   // exactly on the letter, no tween
        gsap.killTweensOf(mark, "x,y"); gsap.killTweensOf(box, "width,height");
        gsap.set(mark, { x: s.x, y: s.y }); gsap.set(box, { width: s.w, height: s.h });
      };
      // landing: the heading's own marks take over in the same frame the travelling set hides, so
      // the two never show doubled; once kept, a heading's marks stay
      const keep = (k) => words[k].classList.add("is-in", "is-kept");
      const land = () => {
        moving = false; clearTimeout(done); reveal = null; aim = null;
        if (at === -1) return;
        read(); snap(stops[at]); keep(at);
        gsap.killTweensOf(mark, "opacity"); gsap.set(mark, { opacity: 0 });
      };
      const near = () => {   // within a pixel of the target letter: the hand-off happens here, before the two could overlap
        const s = stops[at];
        return s && Math.abs(gsap.getProperty(mark, "x") - s.x) <= 1 && Math.abs(gsap.getProperty(mark, "y") - s.y) <= 1
          && Math.abs(gsap.getProperty(box, "width") - s.w) <= 1 && Math.abs(gsap.getProperty(box, "height") - s.h) <= 1;
      };
      let aim = null;
      const same = (a, b) => a && b && Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1 && Math.abs(a.w - b.w) <= 1 && Math.abs(a.h - b.h) <= 1;   // edge rounding can wobble a size by a device pixel
      const tick = () => {
        if (!moving) return;
        // a section opening or closing moves the headings below it while the crosshair travels:
        // keep aiming at where the letter is now, not where it was when the move began
        read();
        const s = stops[at];
        if (s && aim && !same(s, aim)) { aim = s; moveTo(s); }
        if (near()) { reveal = null; return land(); }
        if (reveal && (Math.abs(gsap.getProperty(mark, "x") - reveal.x) >= 0.5 || Math.abs(gsap.getProperty(mark, "y") - reveal.y) >= 0.5)) { reveal = null; gsap.set(mark, { opacity: 1 }); }
      };
      gsap.ticker.add(tick);
      const slide = (s) => {
        if (moving && same(s, aim)) return;   // already heading there: let the move run
        moving = true; clearTimeout(done); done = setTimeout(land, D * 1000 + 80);
        aim = s; moveTo(s);
      };
      const update = () => {
        read();
        if (!stops.length) return;
        // over the last screen of scrolling the reading line slides down just enough that
        // the last heading (Contact) is reached even when the page can't scroll it up to 55%;
        // scrollY is clamped so the bounce at the bottom (iPhone) doesn't pull it back to the one before
        const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
        const y = Math.min(Math.max(scrollY, 0), max), left = max - y, ramp = vh;
        const need = Math.max(0, stops[stops.length - 1].mid + 2 - (max - 40 + vh * 0.55));   // only as much as Contact needs
        const line = y + vh * 0.55 + Math.min(1, Math.max(0, (ramp - left) / (ramp - 40))) * need;   // all of it in the last 40px
        let i = -1;
        stops.forEach((s, k) => { if (s.mid <= line) i = k; });
        if (i === -1) {   // above the first heading: let go (any kept marks stay)
          if (at !== -1) { at = -1; moving = false; clearTimeout(done); gsap.to(mark, { opacity: 0, duration: 0.2, ease: EASE, overwrite: "auto" }); }
          return;
        }
        const s = stops[i];
        box.style.fontSize = s.fs;
        if (i === at) { moving ? slide(s) : snap(s); return; }   // same stop: stay aligned with it
        const from = at; at = i;
        const lo = Math.min(from, i), hi = Math.max(from, i);
        const clear = from !== -1 && !stops.slice(lo, hi).some((t) => t.open) && Math.abs(s.mid - stops[from].mid) <= vh * 0.9;
        if (clear) {
          gsap.killTweensOf(box, "scale"); gsap.set(box, { scale: 1 }); gsap.killTweensOf(mark, "opacity");
          // leaving a heading it rests on: it shows only once it has moved off that heading's own marks
          if (gsap.getProperty(mark, "opacity") < 0.5) { gsap.set(mark, { opacity: 0 }); reveal = { x: gsap.getProperty(mark, "x"), y: gsap.getProperty(mark, "y") }; }
          else gsap.set(mark, { opacity: 1 });
          return slide(s);
        }
        // lock straight on. A heading that already has its marks needs nothing more.
        moving = false; clearTimeout(done); snap(s);
        if (words[i].classList.contains("is-kept")) { gsap.killTweensOf(mark, "opacity"); gsap.killTweensOf(box, "scale"); gsap.set(mark, { opacity: 0 }); gsap.set(box, { scale: 1 }); return; }
        gsap.fromTo(mark, { opacity: 0 }, { opacity: 1, duration: D, ease: EASE, overwrite: "auto" });
        gsap.fromTo(box, { scale: 1.9 }, { scale: 1, duration: D, ease: EASE, overwrite: "auto", onComplete: () => { if (at === i) land(); } });
      };
      const st = ScrollTrigger.create({ trigger: wrap, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: measure });
      let q = 0;
      const ro = new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(measure); });
      ro.observe(wrap);
      wrap.querySelectorAll(".trail__sec, .trail__panel-inner").forEach((el) => ro.observe(el));
      document.fonts?.ready?.then(measure);
      measure();
      return () => {
        st.kill(); ro.disconnect(); cancelAnimationFrame(q); clearTimeout(done); gsap.ticker.remove(tick); probe.remove();
        words.forEach((w) => w.classList.remove("is-in", "is-kept"));
        gsap.killTweensOf([mark, box]);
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
