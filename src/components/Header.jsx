import { useEffect, useRef, useState } from "react";
import { navItems, owner } from "../data/site.js";
import gsap from "gsap";
import "./Header.css";

/*
  The logo: a small kinetic mark. It rests as the TRACE reticle (ring, crosshair ticks, corner
  registration marks), then every few seconds its twelve lines, ring, centre point and four nodes
  move together into another configuration and settle:
    TRACE    — the reticle
    IDENTITY — two intersecting outlines with a verification point where they overlap
    SIGNAL   — twelve radial lines around a centre point (turns 30° as it forms)
    ACCESS   — four connected nodes inside a boundary with a gate on each side
  The names are only for this file. Laptops only (phones keep the still mark, Amma's call);
  reduced motion keeps the still reticle; the loop pauses when the page is hidden or the mark is
  off screen. The 32 × 32 box never changes, so nothing around it moves.
*/
const C = 16;
const ZERO = [C, C, C, C];
const radial = (deg, r1, r2) => {
  const a = (deg * Math.PI) / 180;
  return [C + r1 * Math.sin(a), C - r1 * Math.cos(a), C + r2 * Math.sin(a), C - r2 * Math.cos(a)];
};
// each state: 12 lines [x1 y1 x2 y2], ring radius, centre point radius, 4 nodes [x y], node size, turn
const STATES = [
  { // TRACE
    lines: [[16, 3, 16, 10], [29, 16, 22, 16], [16, 29, 16, 22], [3, 16, 10, 16],
      [4, 9, 4, 4], [4, 4, 9, 4], [23, 4, 28, 4], [28, 4, 28, 9], [28, 23, 28, 28], [28, 28, 23, 28], [9, 28, 4, 28], [4, 28, 4, 23]],
    ring: 9, dot: 0, nodes: [[16, 16], [16, 16], [16, 16], [16, 16]], node: 0, turn: 0,
  },
  { // IDENTITY
    lines: [ZERO, ZERO, ZERO, ZERO,
      [6, 20, 6, 6], [6, 6, 20, 6], [12, 12, 26, 12], [26, 12, 26, 26], [26, 26, 12, 26], [12, 26, 12, 12], [20, 20, 6, 20], [20, 6, 20, 20]],
    ring: 0, dot: 1.7, nodes: [[16, 16], [16, 16], [16, 16], [16, 16]], node: 0, turn: 0,
  },
  { // SIGNAL
    lines: [0, 90, 180, 270, 330, 30, 60, 120, 150, 210, 240, 300].map((d) => radial(d, 5.5, 13)),
    ring: 0, dot: 1.7, nodes: [[16, 16], [16, 16], [16, 16], [16, 16]], node: 0, turn: 30,
  },
  { // ACCESS
    lines: [[16, 9, 23, 16], [23, 16, 16, 23], [16, 23, 9, 16], [9, 16, 16, 9],
      [4, 12, 4, 4], [4, 4, 12, 4], [20, 4, 28, 4], [28, 4, 28, 12], [28, 20, 28, 28], [28, 28, 20, 28], [12, 28, 4, 28], [4, 28, 4, 20]],
    ring: 0, dot: 1.7, nodes: [[16, 9], [23, 16], [16, 23], [9, 16]], node: 3.4, turn: 0,
  },
];
const lineAttr = ([x1, y1, x2, y2]) => ({ x1, y1, x2, y2 });
const nodeAttr = ([x, y], s) => ({ x: x - s / 2, y: y - s / 2, width: s, height: s });

function Mark() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (!matchMedia("(min-width: 761px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = svg.querySelector(".mark__g");
    const lines = [...svg.querySelectorAll(".mark__line")];
    const ring = svg.querySelector(".mark__ring");
    const dot = svg.querySelector(".mark__dot");
    const nodes = [...svg.querySelectorAll(".mark__node")];
    const MOVE = 1.0, REST = 2.6;
    const tl = gsap.timeline({ repeat: -1, defaults: { duration: MOVE, ease: "power3.inOut" } });
    const order = [1, 2, 3, 0];
    let at = REST;
    order.forEach((k, step) => {
      const st = STATES[k];
      const prevTurn = STATES[order[step - 1] ?? 0].turn;
      lines.forEach((el, i) => tl.to(el, { attr: lineAttr(st.lines[i]), delay: 0 }, at + (i % 4) * 0.02));
      tl.to(ring, { attr: { r: st.ring }, opacity: st.ring ? 1 : 0 }, at)
        .to(dot, { attr: { r: st.dot } }, at + 0.1)
        .fromTo(g, { rotation: st.turn && !prevTurn ? 0 : prevTurn }, { rotation: st.turn ? st.turn : 0, svgOrigin: "16 16" }, at);
      nodes.forEach((el, i) => tl.to(el, { attr: nodeAttr(st.nodes[i], st.node) }, at + 0.05 + i * 0.03));
      at += MOVE + REST;
    });
    // pause while the page is hidden or the mark is scrolled away
    let visible = true;
    const sync = () => (document.hidden || !visible ? tl.pause() : tl.play());
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    io.observe(svg);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      tl.kill();
      gsap.set(g, { clearProps: "transform" });
      const t = STATES[0];
      lines.forEach((el, i) => gsap.set(el, { attr: lineAttr(t.lines[i]) }));
      gsap.set(ring, { attr: { r: t.ring }, opacity: 1 });
      gsap.set(dot, { attr: { r: 0 } });
      nodes.forEach((el, i) => gsap.set(el, { attr: nodeAttr(t.nodes[i], 0) }));
    };
  }, []);
  const t = STATES[0];
  return (
    <svg ref={ref} className="header__mark" viewBox="0 0 32 32" aria-hidden="true">
      <g className="mark__g">
        <circle className="mark__ring" cx="16" cy="16" r={t.ring} />
        {t.lines.map((l, i) => <line key={i} className="mark__line" {...lineAttr(l)} />)}
        {t.nodes.map((n, i) => <rect key={i} className="mark__node" {...nodeAttr(n, 0)} />)}
        <circle className="mark__dot" cx="16" cy="16" r="0" />
      </g>
    </svg>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.querySelector("a")?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="header">
      <a className="header__brand" href="#top" aria-label={`${owner.name}, home`}>
        <Mark />
        <span className="visually-hidden">{owner.brand}</span>{/* just the mark at the top; the name stays for screen readers */}
      </a>


      <button
        ref={toggleRef}
        className="header__toggle"
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>

      {/* sections menu: a full-screen sheet on phones, a side panel on laptops */}
      <div className="menu-scrim" hidden={!open} onClick={() => setOpen(false)} aria-hidden="true" />
      <div id="site-menu" ref={panelRef} className="menu" hidden={!open}>
        <p className="menu__label mono" aria-hidden="true">sections · {String(navItems.length).padStart(2, "0")}</p>
        <nav aria-label="Main">
          <ol>
            {navItems.map((item, i) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={() => setOpen(false)}>
                  <span className="menu__no mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {/* when the site last changed: tucked at the foot of the menu, out of the way */}
        <p className="menu__updated mono">last updated {__UPDATED__.toLowerCase()}</p>
      </div>
    </header>
  );
}
