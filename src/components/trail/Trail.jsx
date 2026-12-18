import { leaveTrace } from "../../trace.js";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LockWord from "../daylight/LockWord.jsx";
import "./Trail.css";

/*
  The sections below the hero, set on one grid with equal outer margins. Headings alternate sides
  (About on the right, Projects on the left, and so on); opened content always reads from the left.
  A fine trace line runs from heading to heading as you scroll, locking each heading's crosshair
  as it arrives (LINE below). The earlier travelling crosshair is kept, switched off.
*/

// The trace line (Amma's choice) replaces the travelling crosshair; set to false to bring the
// travelling crosshair back exactly as it was.
const LINE = true;
// One scrolling story (Amma's redesign): every section is open and its heading is a title, not a
// button. Set to false to go back to headings that open and close.
const STORY = true;
const SVGNS = "http://www.w3.org/2000/svg";

export default function Trail({ sections, start = 1 }) {
  const wrapRef = useRef(null);
  // Every section starts closed; the visitor opens what they want to read.
  const [open, setOpen] = useState(() => new Set(STORY ? sections.map((s) => s.id) : []));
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

  // The story: each heading's letters start scattered and come together as it scrolls in.
  useEffect(() => {
    if (!STORY) return;
    const wrap = wrapRef.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const rnd = gsap.utils.random;
    const ctx = gsap.context(() => {
      wrap.querySelectorAll(".trail__title").forEach((title) => {
        const chars = title.querySelectorAll(".lw__c, .lock");
        const tl = gsap.timeline({ scrollTrigger: { trigger: title, start: "clamp(top 98%)", end: "top 62%", scrub: 0.6 } });
        chars.forEach((c, k) => tl.fromTo(c,
          { x: () => rnd(-1, 1) * Math.min(innerWidth * 0.22, 260), y: () => rnd(-0.4, 1) * 140, rotation: () => rnd(-45, 45), opacity: 0.15 },
          { x: 0, y: 0, rotation: 0, opacity: 1, ease: "power3.out", duration: 1 }, (k / chars.length) * 0.5));
      });
    }, wrap);
    return () => ctx.revert();
  }, []);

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
    if (LINE) return;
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

  // The trace line. One fine line leaves the A of TRACE and is drawn down the page as you scroll:
  // out of each marked letter's lower tick, along the side margin (past anything open), across the
  // gap above the next heading and down into its letter's upper tick. When the line reaches a
  // heading, that heading's brackets lock on and stay. A small dot marks where the line has got to.
  // Its route is measured again whenever a section opens, closes or the screen changes size.
  // Reduced motion: the whole line is drawn and every heading has its marks.
  const lineRef = useRef(null);
  useEffect(() => {
    if (!LINE) return;
    const wrap = wrapRef.current, svg = lineRef.current;
    const dot = svg.querySelector(".trail__head");
    let runs = [], marks = [], active = -2;
    const ring = svg.querySelector(".trail__ring");
    const placeRing = () => {
      const p = stops[active]?.pt;
      if (!p) return;
      ring.setAttribute("cx", p[0]); ring.setAttribute("cy", p[1]);
    };   // the unbroken stretches of the line, each its own path (a dash pattern restarts at every break)
    const words = [...wrap.querySelectorAll(".trail__title .lockword")];
    const locks = words.map((w) => w.querySelector(".lock"));
    const heroLock = document.querySelector(".dhero__word .lock");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    wrap.classList.add("has-line");
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    let vh = probe.offsetHeight || innerHeight, lastW = innerWidth;
    let pts = [], cum = [], total = 0, stops = [], top0 = 0, jumps = new Set(), nodeIdxLast = 0;   // stops: the dots, with their length along the line
    const st = { len: 0 };
    let ready = still || !document.documentElement.classList.contains("hero-entering");

    const measure = () => {
      if (innerWidth !== lastW) { lastW = innerWidth; vh = probe.offsetHeight || innerHeight; }
      const t = wrap.getBoundingClientRect();
      top0 = t.top + scrollY;
      const W = t.width;
      const sec = (l) => l.closest(".trail__sec");
      const csGut = getComputedStyle(sec(locks[0]));
      const gl = parseFloat(csGut.paddingLeft) || 24, gr = parseFloat(csGut.paddingRight) || 24;
      const mL = Math.round(gl * 0.5), mR = Math.round(W - gr * 0.5);
      const centre = (l) => {   // a marked letter's centre (where its crosshair points)
        const r = l.getBoundingClientRect(), fs = parseFloat(getComputedStyle(l).fontSize);
        // where it rests: a letter still assembling (the statement) is measured without its offset
        const dx = gsap.getProperty(l, "x") || 0, dy = gsap.getProperty(l, "y") || 0;
        return { x: r.left + r.width / 2 - dx - t.left, y: r.top + r.height * 0.52 - dy - t.top, b: r.bottom - dy - t.top + 0.1 * fs };
      };
      const P = [], jump = new Set(), list = [];   // list: the stops, { i: point index, word: heading index or null }
      let prev = heroLock ? centre(heroLock) : null, prevOpen = false;
      if (prev) { P.push([prev.x, prev.y]); list.push({ i: 0, word: null }); }
      // stops before the sections (the end of the statement), then each heading's letter
      [...document.querySelectorAll(".story .trace-node")].forEach((el) => {
        const n = centre(el);
        P.push([n.x, n.y]); list.push({ i: P.length - 1, word: null });
        prev = n;
      });
      locks.forEach((l, k) => {
        const n = centre(l), s = sec(l);
        if (prev && prevOpen) {
          // past open content: out to the side margin under the heading, straight down the margin,
          // then one straight line into the next letter
          const side = prev.x < W / 2 ? mL : mR;
          const below = s.getBoundingClientRect().top - t.top - 8;
          P.push([side, prev.b + 16], [side, Math.max(prev.b + 24, below)]);
        }
        P.push([n.x, n.y]);   // one straight line from letter to letter
        list.push({ i: P.length - 1, word: k });
        prev = n;
        prevOpen = s.classList.contains("is-open");
      });
      // measure the route; the step from a letter's upper tick to its lower one is a jump (no line is
      // drawn through the letter: the crosshair's own ticks carry it)
      pts = P; jumps = jump;
      cum = [0]; total = 0;
      for (let i = 1; i < pts.length; i++) {
        if (!jump.has(i)) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        cum.push(total);
      }
      stops = list.map((x) => ({ ...x, len: cum[x.i], pt: P[x.i] }));
      nodeIdxLast = list.length ? list[list.length - 1].i : 0;
      runs.forEach((r) => r.el.remove());
      runs = [];
      let cur = null;
      pts.forEach((p, i) => {
        if (!i || jump.has(i)) { cur = { from: cum[i], d: "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) }; runs.push(cur); }
        else cur.d += "L" + p[0].toFixed(1) + " " + p[1].toFixed(1);
        cur.to = cum[i];
      });
      runs = runs.filter((r) => r.to - r.from > 0.5);
      // a dot on each heading's letter (and the A), and one thin ring on the letter the line last reached
      marks.forEach((m) => m.remove());
      marks = stops.map(({ pt: [x, y] }) => {
        const c = document.createElementNS(SVGNS, "circle");
        c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 3.5);
        c.setAttribute("class", "trail__node");
        svg.appendChild(c);
        return c;
      });
      placeRing();
      runs.forEach((r) => {
        r.el = document.createElementNS(SVGNS, "path");
        r.el.setAttribute("d", r.d);
        r.len = r.to - r.from;
        r.el.style.strokeDasharray = `${r.len} ${r.len + 10}`;
        svg.insertBefore(r.el, dot);
      });
      update(true);
    };
    // where the reading line is, as a length along the route
    const lenAt = (y) => {
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        if (y1 <= y) continue;
        if (y0 === y1 || jumps.has(i)) return cum[i - 1];
        return cum[i - 1] + Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) * (cum[i] - cum[i - 1]);
      }
      return total;
    };
    const pointAt = (L) => {
      for (let i = 1; i < pts.length; i++) {
        if (cum[i] < L || jumps.has(i)) continue;
        const f = (L - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
      }
      return pts[pts.length - 1] || [0, 0];
    };
    const paint = () => {
      const L = st.len;
      runs.forEach((r) => { r.el.style.strokeDashoffset = `${r.len - Math.max(0, Math.min(r.len, L - r.from))}`; });
      const [x, y] = pointAt(L);
      dot.setAttribute("cx", x); dot.setAttribute("cy", y);
      dot.style.opacity = L > 1 && L < total - 1 ? 1 : 0;
      let now = -1;
      stops.forEach((x, j) => {
        if (L < x.len - 0.5) return;
        now = j; marks[j]?.classList.add("is-on");
        if (x.word !== null) words[x.word].classList.add("is-in");
      });
      if (now !== active) {
        // the ring closes in on the letter the line has just reached
        active = now; placeRing();
        gsap.killTweensOf(ring);
        if (still || active < 0) gsap.set(ring, { opacity: active < 0 ? 0 : 1, attr: { r: 14 } });
        else gsap.fromTo(ring, { opacity: 0, attr: { r: 32 } }, { opacity: 1, attr: { r: 14 }, duration: 0.45, ease: "power3.out" });
      }
    };
    const update = (now) => {
      if (!pts.length) return;
      if (still) { st.len = total; return paint(); }
      if (!ready) { st.len = 0; return paint(); }
      // the reading line: 55% down a steady screen; over the last screen it slides down just
      // enough that the line reaches the last heading (Contact) before the page ends
      const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const y = Math.min(Math.max(scrollY, 0), max), left = max - y;
      const lastTop = top0 + pts[nodeIdxLast][1];
      const need = Math.max(0, lastTop + 2 - (max - 40 + vh * 0.55));
      const ramp = Math.max(80, Math.min(vh, max));   // a short page ramps over what scrolling it has
      const line = y + vh * 0.55 + Math.min(1, Math.max(0, (ramp - left) / (ramp - 40))) * need - top0;
      const L = lenAt(line);
      if (now === true) { gsap.killTweensOf(st); st.len = L; paint(); }
      else gsap.to(st, { len: L, duration: 0.45, ease: "power2.out", overwrite: true, onUpdate: paint });
    };
    const onScroll = () => update();
    const heroDone = () => { ready = true; update(); };
    addEventListener("trace:hero-done", heroDone);
    addEventListener("scroll", onScroll, { passive: true });
    let q = 0;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(measure); });
    ro.observe(wrap);
    wrap.querySelectorAll(".trail__sec, .trail__panel-inner").forEach((el) => ro.observe(el));
    if (heroLock) ro.observe(heroLock);
    document.fonts?.ready?.then(measure);
    measure();
    return () => {
      removeEventListener("trace:hero-done", heroDone); removeEventListener("scroll", onScroll);
      ro.disconnect(); cancelAnimationFrame(q); probe.remove(); gsap.killTweensOf(st);
      runs.forEach((r) => r.el.remove());
      wrap.classList.remove("has-line");
      words.forEach((w) => w.classList.remove("is-in"));
    };
  }, [sections.length]);

  return (
    <div className={`trail ${STORY ? "is-story" : ""}`} ref={wrapRef}>
      {/* the trace line, drawn as you scroll (decorative) */}
      {LINE && <svg className="trail__line" ref={lineRef} aria-hidden="true"><circle className="trail__ring" r="14" /><circle className="trail__head" r="3.5" /></svg>}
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
              {STORY ? (
                <span className="trail__toggle is-static">
                  <span className="trail__title" data-text={s.label}><LockWord text={s.label} split manual /></span>
                </span>
              ) : <button
                type="button"
                className="trail__toggle"
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-label={s.label}
                onClick={() => toggle(s.id)}
              >
                <span className="trail__title" data-text={s.label}><LockWord text={s.label} split manual /></span>
                <span className="trail__icon" aria-hidden="true" />
              </button>}
            </h2>
            <div className="trail__panel" id={panelId} {...(isOpen || STORY ? {} : { inert: "" })}>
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
