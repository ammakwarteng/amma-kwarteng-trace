import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

/*
  The hero trajectory: a fine dotted curve through the empty space around TRACE,
  with one small white signal travelling along it. The dots it passes light up and
  settle back. The curve is measured from the hero's own content, so it never runs
  through the wordmark, the description or the links.
*/

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Round so the path string stays short and stable between rebuilds.
const r = (n) => Math.round(n);

function buildPath(hero) {
  const box = hero.getBoundingClientRect();
  const rel = (el) => {
    const b = el?.getBoundingClientRect();
    return b ? { l: b.left - box.left, t: b.top - box.top, r: b.right - box.left, b: b.bottom - box.top } : null;
  };
  const W = box.width;
  const word = rel(hero.querySelector(".dhero__word"));
  const links = rel(hero.querySelector(".dhero__links"));
  if (!word || !links) return null;

  if (W >= 761) {
    // Laptop: in from the right edge beside TRACE, down through the open space on the right,
    // across under the links, and into About's first square, where the circuit takes over.
    const nodeEl = document.querySelector(".trail__sec [data-node]");
    const n = rel(nodeEl);
    if (!n) return null;
    const nx = (n.l + n.r) / 2, ny = n.t - 9;   // stop just above the square
    const ye = word.t + (word.b - word.t) * 0.15;
    const rx = Math.max(word.r + 70, W * 0.85);
    const ry = (word.b + links.b) / 2;
    const yb = links.b + Math.min(90, Math.max(48, (n.t - links.b) * 0.42));
    const d = `M ${r(W + 24)} ${r(ye)} C ${r(W - 10)} ${r(ye + 40)} ${r(rx + 20)} ${r(ry - 120)} ${r(rx)} ${r(ry)} `
      + `S ${r(W * 0.72)} ${r(yb)} ${r(W * 0.55)} ${r(yb)} `
      + `C ${r(W * 0.36)} ${r(yb)} ${r(nx)} ${r(Math.min(yb + 20, ny - 60))} ${r(nx)} ${r(ny)}`;
    return { d, h: n.b + 24, node: nodeEl };
  }
  // Phone: across the open band above TRACE, then down past the E and off the right edge.
  const yt = Math.max(70, word.t - 34);
  const d = `M -24 ${r(yt + 10)} C ${r(W * 0.35)} ${r(yt - 4)} ${r(W * 0.72)} ${r(yt - 2)} ${r(W * 0.9)} ${r(yt + 26)} `
    + `S ${r(W + 4)} ${r(word.t + 10)} ${r(W + 24)} ${r(word.t + 40)}`;
  return { d, h: null, node: null };
}

export default function HeroTrajectory() {
  const svgRef = useRef(null);
  const [geo, setGeo] = useState({ d: "", h: null, node: null });
  const { d } = geo;
  const id = useRef(`traj-${Math.random().toString(36).slice(2, 8)}`).current;

  // Measure the curve from the hero's content (and About's first square on laptops);
  // rebuild when the layout changes.
  useEffect(() => {
    const hero = svgRef.current?.closest(".dhero");
    if (!hero) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const g = buildPath(hero);
      if (g) setGeo((old) => (old.d === g.d && old.h === g.h && old.node === g.node ? old : g));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    const ro = new ResizeObserver(schedule);
    ro.observe(hero);
    ro.observe(document.body);
    document.fonts?.ready.then(update).catch(() => {});
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  // The signal: fade in, travel slowly, fade out, pause, repeat. On laptops it arrives at
  // About's square, which brightens briefly. Paused while off screen.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !d || reduceMotion()) return;
    const signal = svg.querySelector(".htraj__signal");
    const lamp = svg.querySelector(`#${id}-lamp`);
    const node = geo.node;
    const follow = () => {
      const x = gsap.getProperty(signal, "x"), y = gsap.getProperty(signal, "y");
      lamp.setAttribute("cx", x); lamp.setAttribute("cy", y);
    };
    const MOVE = 8.6;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.6, paused: true });
      tl.set([signal, lamp], { opacity: 0 })
        .to(signal, { duration: MOVE, ease: "sine.inOut", motionPath: { path: svg.querySelector(".htraj__line"), autoRotate: false }, onUpdate: follow }, 0)
        .to([signal, lamp], { opacity: 1, duration: 1.1, ease: "power1.out" }, 0);
      if (node) {
        tl.to([signal, lamp], { opacity: 0, duration: 0.5, ease: "power1.in" }, MOVE - 0.35)
          .call(() => node.classList.add("is-pinged"), null, MOVE - 0.05)
          .call(() => node.classList.remove("is-pinged"), null, MOVE + 0.9);
      } else {
        tl.to([signal, lamp], { opacity: 0, duration: 1.1, ease: "power1.in" }, MOVE - 1.1);
      }
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? tl.play() : tl.pause()), { threshold: 0 });
      io.observe(svg);
      return () => { io.disconnect(); node?.classList.remove("is-pinged"); };
    }, svg);
    return () => ctx.revert();
  }, [d, geo.node, id]);

  return (
    <svg ref={svgRef} className="htraj" style={geo.h ? { height: `${geo.h}px`, bottom: "auto" } : undefined} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse">
          <circle id={`${id}-lamp`} r="70" cx="-200" cy="-200" fill={`url(#${id}-glow)`} opacity="0" />
        </mask>
      </defs>
      {d && <>
        <path className="htraj__line" d={d} />
        <path className="htraj__lit" d={d} mask={`url(#${id}-mask)`} />
        <circle className="htraj__signal" r="2.6" cx="0" cy="0" opacity="0" />
      </>}
    </svg>
  );
}
