import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createPortal } from "react-dom";
import { owner } from "../../data/site.js";
import { about } from "../../data/content.js";
import DoodlePad from "../doodle/DoodlePad.jsx";
import { track } from "../../track.js";
import { leaveTrace } from "../../trace.js";
import LockWord from "./LockWord.jsx";
import "../Hero.css";
import "./daylight.css";
import "./desktop.css";

// Daylight hero: the TRACE wordmark with the crosshair locked on its A, a framed generated
// fingerprint being scanned, and the intro line.
const PIN_KEY = "trace-pinned-doodle";
// Leave your trace is off for now (Amma's call); set to true to bring it back as it was.
const LEAVE_TRACE = false;

/*
  Entrance (every size; reduced motion shows the hero as it is): once the opening screen lifts,
  the letters wipe in through directional masks that close on the A (T and R from the left, C and
  E from the right, the A rising from below), then the registration marks draw themselves onto
  the A as fine strokes, sized from the same measurements as the CSS marks. In the last frame the
  drawn strokes hand over to the real marks, so the hero settles exactly as it always looks.
*/
const KINETIC = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
// the reticle that follows the pointer is for large screens only
const DESK = "(min-width: 1024px)";
gsap.registerPlugin(ScrollTrigger);

// the subline split at its commas, so each phrase stays on one line
const ledePhrases = owner.subline.split(/(?<=,) /);

const SVGNS = "http://www.w3.org/2000/svg";
// the marks on the A, drawn as SVG strokes over it: geometry mirrors .lock in daylight.css
function drawMarks(word, lock) {
  const fs = parseFloat(getComputedStyle(lock).fontSize);
  const w0 = word.getBoundingClientRect(), r = lock.getBoundingClientRect();
  const x = r.left - w0.left, y = r.top - w0.top, w = r.width, h = r.height;
  const b = Math.max(1, 0.012 * fs), arm = 0.15 * fs, ins = 0.1 * fs, hb = b / 2;
  const svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("class", "dhero__draw");
  svg.setAttribute("aria-hidden", "true");
  Object.assign(svg.style, { position: "absolute", left: "0", top: "0", width: w0.width + "px", height: w0.height + "px", overflow: "visible", pointerEvents: "none" });
  const line = (x1, y1, x2, y2, o = 1) => {
    const p = document.createElementNS(SVGNS, "path");
    p.setAttribute("d", `M${x1} ${y1}L${x2} ${y2}`);
    p.setAttribute("pathLength", "1");
    Object.assign(p.style, { fill: "none", stroke: "#fff", strokeWidth: b + "px", strokeLinecap: "square", opacity: o, strokeDasharray: "1", strokeDashoffset: "1" });
    svg.appendChild(p); return p;
  };
  // corner brackets: each arm drawn outward from its corner
  const L = x - ins + hb, R = x + w + ins - hb, T = y - ins + hb, B = y + h + ins - hb;
  const brackets = [];
  for (const [cx, cy, sx, sy] of [[L, T, 1, 1], [R, T, -1, 1], [L, B, 1, -1], [R, B, -1, -1]]) {
    const g = document.createElementNS(SVGNS, "g");
    g.dataset.sx = sx; g.dataset.sy = sy;
    svg.appendChild(g);
    g.appendChild(line(cx, cy, cx + sx * (arm - hb), cy));
    g.appendChild(line(cx, cy, cx, cy + sy * (arm - hb)));
    brackets.push(g);
  }
  // the crosshair ticks: drawn from the outside in, toward the letter
  const vx = x + w / 2, vt = y - 0.06 * fs, vb = y + h + 0.06 * fs, vt16 = (vb - vt) * 0.16;
  const hy = y + h * 0.52 + hb, hl = x - 0.08 * fs, hr = x + w + 0.08 * fs, ht16 = (hr - hl) * 0.16;
  const ticks = [
    line(vx, vt, vx, vt + vt16, 0.9), line(vx, vb, vx, vb - vt16, 0.9),
    line(hl, hy, hl + ht16, hy, 0.9), line(hr, hy, hr - ht16, hy, 0.9),
  ];
  word.appendChild(svg);
  return { svg, brackets, ticks, nudge: 0.1 * fs };
}


// TRACE gathered from grain (Amma): the letters are sampled as thousands of fine dots that drift in
// from a scatter across the hero and settle into the word; then the real letters take over.
function sampleWord(h1, letters, lock) {
  const w0 = h1.getBoundingClientRect();
  const dpr = 1;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(w0.width * dpr); cv.height = Math.ceil(w0.height * dpr);
  const cx = cv.getContext("2d", { willReadFrequently: true });
  cx.fillStyle = "#fff"; cx.strokeStyle = "#fff";
  for (const el of [...letters, lock]) {
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
    cx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    cx.textBaseline = "alphabetic";
    const ch = (el === lock ? el.firstChild.textContent : el.textContent).toUpperCase();
    const m = cx.measureText(ch);
    const asc = m.fontBoundingBoxAscent ?? fs * 0.97, desc = m.fontBoundingBoxDescent ?? fs * 0.24;
    const r = el.getBoundingClientRect();
    const x = r.left - w0.left + (parseFloat(cs.paddingLeft) || 0);
    const y = r.top - w0.top + (r.height - (asc + desc)) / 2 + asc;
    if (el === lock) { cx.lineWidth = Math.max(1.5, 0.012 * fs) * 1.6; cx.strokeText(ch, x, y); }
    else cx.fillText(ch, x, y);
  }
  const data = cx.getImageData(0, 0, cv.width, cv.height).data;
  const area = w0.width * w0.height;
  const step = Math.max(2, Math.round(Math.sqrt(area / 16000)));
  const pts = [];
  for (let y = 0; y < cv.height; y += step) for (let x = 0; x < cv.width; x += step) {
    if (data[(y * cv.width + x) * 4 + 3] > 128) pts.push([x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step]);
  }
  return { pts, w: w0.width, h: w0.height };
}

function grainIn(hero, h1, letters, lock, onSettled) {
  const { pts, w, h } = sampleWord(h1, letters, lock);
  const hr = hero.getBoundingClientRect(), wr = h1.getBoundingClientRect();
  const ox = wr.left - hr.left, oy = wr.top - hr.top;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const cv = document.createElement("canvas");
  cv.className = "dhero__grainword"; cv.setAttribute("aria-hidden", "true");
  cv.width = Math.ceil(hr.width * dpr); cv.height = Math.ceil(hr.height * dpr);
  Object.assign(cv.style, { position: "absolute", left: "0", top: "0", width: hr.width + "px", height: hr.height + "px", pointerEvents: "none", zIndex: 2 });
  hero.appendChild(cv);
  const g = cv.getContext("2d");
  g.scale(dpr, dpr);
  const size = Math.max(1, w / 1100);
  const P = pts.map(([x, y]) => ({
    tx: ox + x, ty: oy + y,
    sx: Math.random() * hr.width, sy: Math.random() * hr.height,
    d: Math.random() * 0.55, a: 0.55 + Math.random() * 0.45, s: size * (0.7 + Math.random() * 0.9),
  }));
  const DUR = 1.5, HOLD = 0.25;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let t0 = null, raf = 0, settled = false;
  const frame = (now) => {
    if (t0 === null) t0 = now;
    const t = (now - t0) / 1000;
    g.clearRect(0, 0, hr.width, hr.height);
    g.fillStyle = "#fff";
    for (const p of P) {
      const k = ease(Math.min(1, Math.max(0, (t - p.d) / DUR)));
      // a slight shimmer while the dots are still travelling
      const j = (1 - k) * 6;
      const x = p.sx + (p.tx - p.sx) * k + (Math.random() - 0.5) * j;
      const y = p.sy + (p.ty - p.sy) * k + (Math.random() - 0.5) * j;
      g.globalAlpha = p.a * Math.min(1, t * 3);
      g.fillRect(x, y, p.s, p.s);
    }
    if (!settled && t > DUR + 0.55 + HOLD) { settled = true; onSettled(); }
    if (t < DUR + 0.55 + HOLD + 0.9) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return { canvas: cv, stop: () => { cancelAnimationFrame(raf); cv.remove(); } };
}

export default function HeroDaylight() {
  const heroRef = useRef(null);
  const [kinetic] = useState(KINETIC);
  // phones keep the line under TRACE whole, so its line breaks stay exactly as they are
  const [splitLede] = useState(() => KINETIC() && matchMedia("(min-width: 761px)").matches);
  useEffect(() => {
    const hero = heroRef.current;
    const word = hero?.querySelector(".lockword");
    if (!hero || !word) return;
    if (!kinetic) { word.classList.add("is-in"); return; }
    const html = document.documentElement;
    html.classList.add("hero-entering");
    const h1 = hero.querySelector(".dhero__word");
    const letters = [...hero.querySelectorAll(".dhero__word .lw__c")];
    const lock = hero.querySelector(".dhero__word .lock");
    // masks open toward the A: the outer letters first, the A last
    gsap.set([...letters, lock], { opacity: 0 });
    const atmos = hero.querySelector(".dhero__atmos");
    if (atmos) gsap.set(atmos, { opacity: 0 });
    let tl = null, draw = null;
    let grain = null;
    const play = async () => {
      if (tl) return;
      tl = gsap.timeline({ paused: true });
      try { await document.fonts.ready; } catch { /* fonts unavailable */ }
      h1.style.position = "relative";
      // the letters wait unseen at rest while the grain gathers into them
      gsap.set([...letters, lock], { clearProps: "clipPath,transform" });
      gsap.set([...letters, lock], { opacity: 0 });
      draw = drawMarks(h1, lock);
      gsap.set(draw.brackets, { x: (i, el) => -el.dataset.sx * draw.nudge * 2.2, y: (i, el) => -el.dataset.sy * draw.nudge * 2.2 });
      tl = gsap.timeline({ defaults: { ease: "power3.out" }, paused: true, onComplete: done });
      if (atmos) tl.fromTo(atmos, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: "power1.out" }, 0);
      // the solid letters come up under the settled grain, the grain fades, then the marks lock on
      tl.to([...letters, lock], { opacity: 1, duration: 0.6, ease: "power1.inOut" }, 0)
        .to(draw.ticks, { strokeDashoffset: 0, duration: 0.34, ease: "power2.inOut", stagger: 0.03 }, 0.5)
        .to(draw.brackets.flatMap((g) => [...g.children]), { strokeDashoffset: 0, duration: 0.3, ease: "power2.out" }, 0.56)
        .to(draw.brackets, { x: 0, y: 0, duration: 0.42, ease: "expo.out" }, 0.56);
      grain = grainIn(hero, h1, letters, lock, () => {
        gsap.to(grain.canvas, { opacity: 0, duration: 0.7, delay: 0.2, ease: "power1.out" });
        tl.play();
      });
    };
    function done() {
      // hand over to the real marks in the same frame the drawn ones leave
      word.classList.add("is-in");
      draw?.svg.remove(); draw = null;
      grain?.stop(); grain = null;
      h1.style.position = "";
      gsap.set([...letters, lock], { clearProps: "clipPath,transform,opacity" });
      if (atmos) gsap.set(atmos, { clearProps: "opacity" });
      html.classList.remove("hero-entering");
      dispatchEvent(new Event("trace:hero-done"));
    }
    if (html.classList.contains("is-loading")) addEventListener("trace:intro-done", play, { once: true });
    else play();
    return () => {
      removeEventListener("trace:intro-done", play);
      tl?.kill();
      done();
    };
  }, [kinetic]);

  // The light behind TRACE: two soft beams drift slowly (not with reduced motion), and scrolling
  // away fades the whole atmosphere into the black page.
  useEffect(() => {
    const hero = heroRef.current;
    const sky = hero?.querySelector(".dhero__sky");
    if (!sky) return;
    const ctx = gsap.context(() => {
      gsap.to(sky, { opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const [a, b] = hero.querySelectorAll(".dhero__beam");
      gsap.to(a, { xPercent: -5, yPercent: 4, rotation: 3, duration: 11, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(a, { opacity: 0.78, duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(b, { xPercent: 6, yPercent: -3, rotation: -2.5, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1, delay: -4 });
      gsap.to(b, { opacity: 0.6, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1, delay: -2 });
    }, hero);
    return () => ctx.revert();
  }, []);

  // Scrolling away lifts the intro line off.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const mm = gsap.matchMedia();
    mm.add({ desk: DESK, still: "(prefers-reduced-motion: reduce)", fine: "(hover: hover) and (pointer: fine)" }, ({ conditions: c }) => {
      if (c.still) return;
      const lede = hero.querySelector(".dhero__lede");
      // scrolling out of the hero: the intro line fades away
      gsap.to(lede, { opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
      // the circle that followed the mouse over TRACE is off (Amma's choice): a regular mouse pointer
    });
    return () => mm.revert();
  }, []);

  // Leave your trace: a visitor's pinned doodle floats on the page and is remembered on their device.
  const [pinned, setPinned] = useState(null);
  // The pad stays folded into a small button; "closing" plays the slide back up before the sheet unmounts.
  const [padOpen, setPadOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closePad = () => {
    setClosing(true);
    setTimeout(() => { setPadOpen(false); setClosing(false); }, 380);
  };
  useEffect(() => {
    if (!padOpen) return;
    const onKey = (e) => { if (e.key === "Escape") closePad(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [padOpen]);
  useEffect(() => {
    try { setPinned(localStorage.getItem(PIN_KEY)); } catch { /* storage blocked */ }
  }, []);
  const pin = (src) => {
    setPinned(src);
    try { localStorage.setItem(PIN_KEY, src); } catch { /* storage blocked */ }
    track("leave-your-trace-pinned", "Leave your trace: doodle pinned");
    leaveTrace("trace.pinned", "visitor doodle pinned to the page", "recorded");
    setTimeout(closePad, 700); // slide away so the sticker shows
  };
  const unpin = () => {
    setPinned(null);
    try { localStorage.removeItem(PIN_KEY); } catch { /* storage blocked */ }
  };

  return (
    <section className="dhero" id="top" aria-labelledby="hero-title" ref={heroRef}>
      {/* the atmosphere: soft directional light and fine grain behind the word (decorative) */}
      <div className="dhero__atmos" aria-hidden="true">
        <div className="dhero__sky">
          <span className="dhero__beam" />
          <span className="dhero__beam dhero__beam--low" />
          <span className="dhero__grain" />
        </div>
      </div>
      <h1 id="hero-title" className="dhero__word">
        <LockWord text="trace" at={2} split={kinetic} manual /><span className="visually-hidden">, the portfolio of {owner.name}</span>
      </h1>
      <span className="dhero__reticle" aria-hidden="true" />
      {/* the opening line of About, set beside the big word (Amma's choice, after the LED site) */}
      <p className="dhero__side">{about[0]}</p>
      {LEAVE_TRACE && pinned && (
        <figure className="pinned">
          <img src={pinned} alt="Your pinned doodle" />
          <figcaption className="pinned__label">your trace</figcaption>
          <button type="button" className="pinned__remove" onClick={unpin} aria-label="Remove your pinned doodle">×</button>
        </figure>
      )}

      {LEAVE_TRACE && <div className="hero__player" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" className="hero__pen" onClick={() => { setPadOpen(true); track("leave-your-trace-opened", "Leave your trace: pad opened"); }} aria-expanded={padOpen} aria-haspopup="dialog">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-4 8.5-8.5a2.1 2.1 0 0 1 3 3L8 15l-4 1zM12 5l3 3" /></svg>
          leave your trace
        </button>
      </div>}

      {LEAVE_TRACE && padOpen && createPortal(
        // The pad drops in from the top of the screen like a sheet.
        <div className={`sheet ${closing ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-label="Leave your trace">
          <div className="sheet__backdrop" onClick={closePad} />
          <div className="sheet__card">
            <DoodlePad onPin={pin} onClose={closePad} />
          </div>
        </div>,
        document.body
      )}

      <p className="dhero__lede">
        {/* headline on its own line, then the subline in phrases that never split ("how I fix / it") */}
        {splitLede
          ? <>
              {owner.headline.split(" ").map((w, k) => <span key={"h" + k}><span className="lw__w">{w}</span> </span>)}
              <br />
              {ledePhrases.map((ph, j) => (
                <span key={"p" + j} className="dhero__phrase">
                  {ph.split(" ").map((w, k) => <span key={k}><span className="lw__w">{w}</span>{k < ph.split(" ").length - 1 ? " " : ""}</span>)}
                </span>
              )).flatMap((el, j) => (j ? [" ", el] : [el]))}
            </>
          : <>
              {owner.headline}
              <br />
              {ledePhrases.map((ph, j) => <span key={j} className="dhero__phrase">{ph}</span>).flatMap((el, j) => (j ? [" ", el] : [el]))}
            </>}
      </p>
      <a className="hero__scroll" href="#about" aria-label="Scroll to the portfolio"><span aria-hidden="true" /></a>
    </section>
  );
}
