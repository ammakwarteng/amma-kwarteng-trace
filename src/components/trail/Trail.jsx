import { leaveTrace } from "../../trace.js";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LockWord from "../daylight/LockWord.jsx";
import "./Trail.css";

/*
  The trace continues below the hero: a white route draws itself down the
  page as you scroll, hopping from section to section like a traceroute.
  Each section is a node that lights up when the route reaches it.
*/

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Trail({ sections, start = 1 }) {
  const wrapRef = useRef(null);
  const pathRef = useRef(null);
  const headRef = useRef(null);
  const [geo, setGeo] = useState({ d: "", w: 0, h: 0, nodes: [] });
  const [reached, setReached] = useState(-1);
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

  // Build the route from the node positions; rebuild when the layout changes.
  useEffect(() => {
    const wrap = wrapRef.current;
    const build = () => {
      const box = wrap.getBoundingClientRect();
      const secs = [...wrap.querySelectorAll(".trail__sec")];
      // put the line on the centre of a screen pixel, so it draws as one crisp line instead of
      // being split across two pixels (which looked soft and slightly off)
      const dpr = window.devicePixelRatio || 1;
      const snap = (v) => (Math.floor(v * dpr) + 0.5) / dpr;
      const pts = secs.map((sec, i) => {
        const r = sec.querySelector("[data-node]").getBoundingClientRect();
        // bottom of the previous section's visible content, so the crossing
        // line can run in the clear space between sections
        const prev = secs[i - 1];
        const prevBottom = prev
          ? Math.max(...[...prev.children].map((c) => c.getBoundingClientRect().bottom)) - box.top
          : null;
        return { x: snap(r.left + r.width / 2 - box.left), y: r.top + r.height / 2 - box.top, prevBottom };
      });
      // the trail's own height, not scrollHeight: scrollHeight also counts this svg, so once the
      // svg had grown (sections open) it kept the page tall after they closed, leaving a blank
      // stretch below the footer
      const w = wrap.clientWidth, h = wrap.offsetHeight;
      // The line starts under the hero, straight below the crosshair on TRACE's A, just beneath
      // the intro line (which sits under TRACE).
      const lede = document.querySelector(".dhero__lede")?.getBoundingClientRect();
      const lockR = document.querySelector(".dhero__word .lock")?.getBoundingClientRect();
      const below = Math.max(lede?.bottom ?? 0, lockR?.bottom ?? 0);
      const startY = below ? below - box.top + 28 : 0;
      let x = snap(lockR ? lockR.left + lockR.width / 2 - box.left : w / 2);
      let y = Math.min(startY, (pts[0]?.y ?? 0) - 40);
      let d = `M ${x} ${y}`;
      const maxR = window.matchMedia("(min-width: 761px)").matches ? 40 : 22;
      pts.forEach((p) => {
        // orthogonal hop: down, across, down, with smooth rounded 90-degree corners.
        // The across line sits between the previous content and this node.
        let midY = p.y - Math.min(64, (p.y - y) * 0.3);
        if (p.prevBottom != null) {
          const lo = p.prevBottom + 22, hi = p.y - 30;
          midY = lo <= hi ? (lo + hi) / 2 : hi;
        }
        midY = snap(midY);
        if (Math.abs(p.x - x) < 1) { d += ` L ${p.x} ${p.y}`; x = p.x; y = p.y; return; }   // same column: straight down
        const s = Math.sign(p.x - x || 1);
        const r = Math.max(4, Math.min(maxR, Math.abs(p.x - x) / 2, midY - y - 2, p.y - midY - 2));
        // quarter-circle arcs: turning from down to across, then from across to down
        d += ` L ${x} ${midY - r} A ${r} ${r} 0 0 ${s > 0 ? 0 : 1} ${x + r * s} ${midY}`
          + ` L ${p.x - r * s} ${midY} A ${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${p.x} ${midY + r} L ${p.x} ${p.y}`;
        x = p.x; y = p.y;
      });
      // the line carries on past the last section's heading (and its content, when open), ending
      // just below it rather than at the marker
      const lastSec = secs[secs.length - 1];
      if (lastSec) {
        const lastBottom = Math.max(...[...lastSec.children].map((c) => c.getBoundingClientRect().bottom)) - box.top;
        if (lastBottom + 28 > y) { d += ` L ${x} ${lastBottom + 28}`; y = lastBottom + 28; }
      }
      setGeo({ d, w, h, nodes: pts.map(({ x, y }) => ({ x, y })), first: pts[0]?.y ?? 0 });
    };
    // Rebuild whenever the page or anything inside a section changes size
    // (a section or a roadmap step opening grows its content without
    // necessarily changing the page height).
    let queued = 0;
    const schedule = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; build(); }); };
    build();
    const ro = new ResizeObserver(schedule);
    ro.observe(wrap);
    wrap.querySelectorAll(".trail__sec, .trail__panel-inner").forEach((el) => ro.observe(el));
    document.fonts?.ready?.then(build);
    // the hero's entrance moves its intro line, so measure again once it has settled
    addEventListener("trace:hero-done", schedule);
    return () => { ro.disconnect(); cancelAnimationFrame(queued); removeEventListener("trace:hero-done", schedule); };
  }, [sections.length]);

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

  // Draw the route up to the reading line (60% down the viewport).
  useEffect(() => {
    const path = pathRef.current;
    if (!path || !geo.d) return;
    const total = path.getTotalLength();
    path.style.strokeDasharray = `${total}`;
    let raf = 0;

    const lengthAtY = (yLimit) => {
      let lo = 0, hi = total;
      for (let i = 0; i < 22; i++) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).y <= yLimit) lo = mid; else hi = mid;
      }
      return lo;
    };

    // The reading line sits 60% down a STEADY screen height: the small viewport (100svh), which
    // doesn't change when Safari's address bar shrinks or grows while scrolling. Using the live
    // window height made the marker jump each time the bar moved.
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    let steadyH = probe.offsetHeight || window.innerHeight, lastW = window.innerWidth;
    const remeasure = () => { if (window.innerWidth !== lastW) { lastW = window.innerWidth; steadyH = probe.offsetHeight || window.innerHeight; } };

    // On load the line and its marker are hidden. Scrolling toward About reveals them in step with
    // the scroll: a ScrollTrigger's progress (0 at the top, 1 when About's marker meets the reading
    // line) sets how much of the first stretch is drawn, and from About on the reading line leads alone.
    const firstLen = lengthAtY(geo.first);
    let reveal = reduceMotion() ? 1 : 0, ready = false;
    gsap.registerPlugin(ScrollTrigger);
    const wrapTop = () => wrapRef.current.getBoundingClientRect().top + window.scrollY;
    const st = reduceMotion() ? null : ScrollTrigger.create({
      start: 0,
      // finished when About's marker reaches the reading line, and never in under a third of a screen
      end: () => Math.max(wrapTop() + geo.first - steadyH * 0.6, steadyH * 0.35),
      invalidateOnRefresh: true,
      onUpdate: (self) => { reveal = self.progress; if (ready) onScroll(); },
    });
    reveal = st ? st.progress : 1;

    // Once the line has reached its end under Contact, it stays there (ball included) until the
    // visitor deliberately scrolls back up; small bounces and Safari's toolbar don't pull it back.
    let endY = null;
    const update = () => {
      raf = 0;
      const box = wrapRef.current.getBoundingClientRect();
      // at the bottom of the page the last sections can never reach the reading line, so the
      // whole route is drawn and every section counts as reached
      // (with some slack: on iPhone, Safari's toolbar can keep the very last pixels out of reach)
      const nearEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearEnd) endY = Math.max(endY ?? 0, window.scrollY);
      else if (endY !== null && window.scrollY < endY - 140) endY = null;   // scrolled back up on purpose
      const atEnd = endY !== null;
      const lineY = reduceMotion() || atEnd ? Infinity : steadyH * 0.6 - box.top;
      const follow = lineY === Infinity ? total : lengthAtY(lineY);
      // before About: drawn by length in step with the scroll (so flat runs draw smoothly, not at once);
      // from About on: the reading line leads
      // (where the reading line will be when the reveal finishes: About's marker, or further on a
      // short screen where About already sits above the reading line at load)
      const target = st ? Math.max(firstLen, lengthAtY(steadyH * 0.6 - (box.top + window.scrollY - st.end))) : firstLen;
      const L = reveal < 1 ? target * reveal : Math.max(follow, target);
      path.style.strokeDashoffset = `${total - L}`;
      const p = path.getPointAtLength(L);
      if (headRef.current) {
        headRef.current.setAttribute("transform", `translate(${p.x} ${p.y})`);
        headRef.current.style.opacity = L > 2 ? 1 : 0;   // it stays on at the end, marking where the line finishes
      }
      let last = -1;
      geo.nodes.forEach((n, i) => { if ((L > 2 && p.y >= n.y - 1) || lineY === Infinity) last = i; });   // a section is reached once the line has actually arrived
      setReached(last);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onResize = () => { remeasure(); onScroll(); };   // only a real width change (rotation) moves the line
    ready = true;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      st?.kill();
      probe.remove();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [geo]);

  return (
    <div className="trail" ref={wrapRef}>
      <svg className="trail__svg" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} aria-hidden="true">
        <path className="trail__ghost" d={geo.d} />
        <path className="trail__path" ref={pathRef} d={geo.d} />
        <g ref={headRef} className="trail__head">
          <circle r="9" />
          <path d="M -15 0 H -5 M 5 0 H 15 M 0 -15 V -5 M 0 5 V 15" />
        </g>
      </svg>

      {sections.map((s, i) => {
        const isOpen = open.has(s.id);
        const panelId = `${s.id}-panel`;
        return (
          <section
            key={s.id}
            id={s.id}
            className={`trail__sec ${(i + start - 1) % 2 ? "is-right" : ""} ${i <= reached ? "is-reached" : ""} ${isOpen ? "is-open" : ""}`}
            aria-labelledby={`${s.id}-title`}
          >
            <div className="trail__head-row">
              <span className="trail__node" data-node aria-hidden="true" />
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
                <span className="trail__title" data-text={s.label}><LockWord text={s.label} split /></span>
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
