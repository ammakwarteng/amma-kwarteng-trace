import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createPortal } from "react-dom";
import { owner } from "../../data/site.js";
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
    const left = letters.filter((el) => +el.style.getPropertyValue("--i") < 2);
    const right = letters.filter((el) => +el.style.getPropertyValue("--i") > 2);
    const OPEN = "inset(-25% -25% -25% -25%)";
    gsap.set(left, { clipPath: "inset(-25% 100% -25% -25%)", xPercent: -14 });
    gsap.set(right, { clipPath: "inset(-25% -25% -25% 100%)", xPercent: 14 });
    gsap.set(lock, { clipPath: "inset(100% -25% -25% -25%)", yPercent: 16, scale: 1.06, opacity: 0 });
    const atmos = hero.querySelector(".dhero__atmos");
    if (atmos) gsap.set(atmos, { opacity: 0 });
    let tl = null, draw = null;
    const play = () => {
      if (tl) return;
      h1.style.position = "relative";
      // measure the marks where the A will rest, not where it starts
      gsap.set(lock, { yPercent: 0, scale: 1 });
      draw = drawMarks(h1, lock);
      gsap.set(lock, { yPercent: 16, scale: 1.06 });
      gsap.set(draw.brackets, { x: (i, el) => -el.dataset.sx * draw.nudge * 2.2, y: (i, el) => -el.dataset.sy * draw.nudge * 2.2 });
      tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: done });
      const outer = (el) => [0, 4].includes(+el.style.getPropertyValue("--i"));
      // the light comes up behind the word as it forms
      if (atmos) tl.fromTo(atmos, { opacity: 0 }, { opacity: 1, duration: 1.8, ease: "power1.out" }, 0);
      // T R C E through their masks, then the outlined A settles into its place, then the marks lock on
      tl.to(letters.filter(outer), { clipPath: OPEN, xPercent: 0, duration: 0.7 }, 0)
        .to(letters.filter((el) => !outer(el)), { clipPath: OPEN, xPercent: 0, duration: 0.7 }, 0.08)
        .to(lock, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0.38)
        .to(lock, { clipPath: OPEN, yPercent: 0, scale: 1, duration: 0.8, ease: "expo.out" }, 0.38)
        .to(draw.ticks, { strokeDashoffset: 0, duration: 0.34, ease: "power2.inOut", stagger: 0.03 }, 0.92)
        .to(draw.brackets.flatMap((g) => [...g.children]), { strokeDashoffset: 0, duration: 0.3, ease: "power2.out" }, 0.98)
        .to(draw.brackets, { x: 0, y: 0, duration: 0.42, ease: "expo.out" }, 0.98);
    };
    function done() {
      // hand over to the real marks in the same frame the drawn ones leave
      word.classList.add("is-in");
      draw?.svg.remove(); draw = null;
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

  // The trace: every so often a crosshair frame travels across T, R, A, C, E, each letter turning
  // to an outline while it is traced, and comes to rest on the A (laptops and phones; not with
  // reduced motion). It only runs while TRACE is on screen.
  useEffect(() => {
    const hero = heroRef.current;
    const h1 = hero?.querySelector(".dhero__word");
    if (!h1 || !kinetic) return;
    let tl = null, timer = 0, visible = true, started = false, frame = null;
    const run = () => {
      const lw = h1.querySelector(".lockword > span");
      const letters = lw ? [...lw.children] : [];
      if (letters.length !== 5 || !visible) { timer = setTimeout(run, 4000); return; }
      frame?.remove();
      frame = document.createElement("span");
      frame.className = "dscan"; frame.setAttribute("aria-hidden", "true");
      frame.innerHTML = "<i></i><i></i><i></i><i></i>";
      h1.appendChild(frame);
      const base = h1.getBoundingClientRect();
      const box = (el) => { const r = el.getBoundingClientRect(), p = r.height * 0.06;
        return { x: r.left - base.left - p, y: r.top - base.top + r.height * 0.1, width: r.width + 2 * p, height: r.height * 0.86 }; };
      const order = [0, 1, 3, 4, 2];
      const a = box(letters[2]);
      gsap.set(frame, { ...a, opacity: 0 });
      tl = gsap.timeline({ onComplete: () => { frame?.remove(); frame = null; timer = setTimeout(run, 7000); } });
      tl.to(frame, { opacity: 1, duration: 0.3 });
      order.forEach((k, j) => {
        const b = box(letters[k]);
        tl.to(frame, { x: b.x, y: b.y, width: b.width, height: b.height, duration: 0.55, ease: "power3.inOut" })
          .call(() => { letters.forEach((el) => el.classList.remove("is-traced")); if (k !== 2) letters[k].classList.add("is-traced"); })
          .to({}, { duration: j === order.length - 1 ? 0.2 : 0.5 });
      });
      tl.call(() => letters.forEach((el) => el.classList.remove("is-traced")))
        .to(frame, { opacity: 0, duration: 0.4 });
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(h1);
    const begin = () => { if (started) return; started = true; timer = setTimeout(run, 1600); };
    if (document.documentElement.classList.contains("hero-entering") || document.documentElement.classList.contains("is-loading"))
      addEventListener("trace:hero-done", begin, { once: true });
    else begin();
    return () => { removeEventListener("trace:hero-done", begin); clearTimeout(timer); tl?.kill(); io.disconnect();
      frame?.remove(); h1.querySelectorAll(".is-traced").forEach((el) => el.classList.remove("is-traced")); };
  }, [kinetic]);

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
