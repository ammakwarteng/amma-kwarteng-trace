import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createPortal } from "react-dom";
import { owner, links } from "../../data/site.js";
import DoodlePad from "../doodle/DoodlePad.jsx";
import { track } from "../../track.js";
import { leaveTrace } from "../../trace.js";
import EmailLink from "../EmailLink.jsx";
import LockWord from "./LockWord.jsx";
import "../Hero.css";
import "./daylight.css";
import "./desktop.css";

// Daylight hero: the TRACE wordmark with the crosshair locked on its A, a framed generated
// fingerprint being scanned, and the intro line with links.
const PIN_KEY = "trace-pinned-doodle";
// Leave your trace is off for now (Amma's call); set to true to bring it back as it was.
const LEAVE_TRACE = false;

/*
  Entrance on laptops and phones (reduced motion shows the hero as it is): once the opening screen
  lifts, the TRACE letters rise in one by one as outlines and fill to solid, the registration
  brackets turn and close onto the A, the crosshair locks, the line under TRACE comes in word by
  word, then the links. When it settles the hero is exactly as before, and the circuit line
  starts drawing from under GitHub.
*/
const KINETIC = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
// desktop art direction (phones and tablets keep the hero as it was)
const DESK = "(min-width: 1024px)";
gsap.registerPlugin(ScrollTrigger);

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
    const letters = hero.querySelectorAll(".dhero__word .lw__c");
    const lock = hero.querySelector(".dhero__word .lock");
    const marks = lock.querySelector("i");
    const words = splitLede ? hero.querySelectorAll(".dhero__lede .lw__w") : [hero.querySelector(".dhero__lede")];
    const links = hero.querySelectorAll(".dhero__links li");
    const desk = matchMedia(DESK).matches;
    const ghost = desk ? hero.querySelector(".dhero__ghost") : null;
    const rule = desk ? hero.querySelector(".dhero__rule") : null;
    if (ghost) gsap.set(ghost, { opacity: 0, xPercent: -6 });
    if (rule) gsap.set(rule, { scaleX: 0 });
    gsap.set(letters, { clipPath: "inset(100% 0% 0% 0%)", yPercent: 18, color: "rgba(255,255,255,0)", webkitTextStroke: "1.5px #fff" });
    gsap.set(lock, { opacity: 0 });
    gsap.set(marks, { transition: "none", opacity: 0, scale: 2.1, rotation: 45 });
    gsap.set(words, { clipPath: "inset(0% 0% 100% 0%)", yPercent: 60 });
    gsap.set(links, { opacity: 0, y: 8 });
    let tl = null;
    const play = () => {
      if (tl) return;
      tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: done });
      tl.to(letters, { clipPath: "inset(0% 0% 0% 0%)", yPercent: 0, duration: 0.8, stagger: 0.08 }, 0)
        .to(lock, { opacity: 1, duration: 0.5 }, 0.16)
        .to(letters, { color: "rgba(255,255,255,1)", duration: 0.5, stagger: 0.08, ease: "power1.inOut" }, 0.55)
        .set(letters, { webkitTextStroke: "0px #fff" }, ">")
        .to(marks, { opacity: 1, scale: 1, rotation: 0, duration: 0.9, ease: "expo.out" }, 0.75)
        .call(() => word.classList.add("is-in"), null, 1.1)
        .to(words, { clipPath: "inset(0% 0% 0% 0%)", yPercent: 0, duration: 0.6, stagger: 0.025 }, 0.9)
        .to(links, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, 1.35);
      if (ghost) tl.to(ghost, { opacity: 1, xPercent: 0, duration: 1.4, ease: "expo.out" }, 0.9);
      if (rule) tl.to(rule, { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, 0.6);
    };
    function done() {
      gsap.set([...letters, lock, marks, ...words, ...links, ghost, rule].filter(Boolean), { clearProps: "all" });
      html.classList.remove("hero-entering");
    }
    if (html.classList.contains("is-loading")) addEventListener("trace:intro-done", play, { once: true });
    else play();
    return () => {
      removeEventListener("trace:intro-done", play);
      tl?.kill();
      done();
      word.classList.add("is-in");
    };
  }, [kinetic, splitLede]);

  // Desktop: the outlined TRACE drifts with the pointer, a reticle follows the pointer and locks
  // onto the A when it comes close, and scrolling away pulls the outline and the line apart.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const mm = gsap.matchMedia();
    mm.add({ desk: DESK, still: "(prefers-reduced-motion: reduce)", fine: "(hover: hover) and (pointer: fine)" }, ({ conditions: c }) => {
      if (!c.desk || c.still) return;
      const ghost = hero.querySelector(".dhero__ghost");
      const lede = hero.querySelector(".dhero__lede");
      const rule = hero.querySelector(".dhero__rule");
      // scrolling out of the hero: the outline slides away from the solid word, the line under
      // it closes up and the lede lifts off
      const out = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
      out.to(ghost, { xPercent: 9, yPercent: -10, ease: "none" }, 0)
        .to(rule, { scaleX: 0.18, transformOrigin: "100% 50%", ease: "none" }, 0)
        .to(lede, { yPercent: -60, opacity: 0, ease: "none" }, 0);
      if (!c.fine) return;
      const ret = hero.querySelector(".dhero__reticle");
      const lock = hero.querySelector(".dhero__word .lock");
      const gx = gsap.quickTo(ghost, "x", { duration: 1.1, ease: "power3.out" });
      const gy = gsap.quickTo(ghost, "y", { duration: 1.1, ease: "power3.out" });
      const rx = gsap.quickTo(ret, "x", { duration: 0.45, ease: "power3.out" });
      const ry = gsap.quickTo(ret, "y", { duration: 0.45, ease: "power3.out" });
      const move = (e) => {
        if (document.documentElement.classList.contains("hero-entering")) return;
        const b = hero.getBoundingClientRect();
        const px = e.clientX - b.left, py = e.clientY - b.top;
        gx(((px / b.width) - 0.5) * -36);
        gy(((py / b.height) - 0.5) * -22);
        const l = lock.getBoundingClientRect();
        const lx = l.left + l.width / 2 - b.left, ly = l.top + l.height / 2 - b.top;
        const near = Math.hypot(px - lx, py - ly) < Math.max(l.width, l.height) * 0.75;
        ret.classList.toggle("is-locked", near);
        ret.style.setProperty("--s", near ? `${(l.height * 1.08) / 64}` : "1");
        rx(near ? lx : px); ry(near ? ly : py);
        ret.classList.add("is-on");
      };
      const leave = () => { ret.classList.remove("is-on", "is-locked"); gx(0); gy(0); };
      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", leave);
      return () => { hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); };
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
      <h1 id="hero-title" className="dhero__word">
        <LockWord text="trace" at={2} split={kinetic} manual /><span className="visually-hidden">, the portfolio of {owner.name}</span>
        {/* desktop: an outlined TRACE set just off the solid one */}
        <span className="dhero__ghost" aria-hidden="true">trace</span>
      </h1>
      <span className="dhero__rule" aria-hidden="true" />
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

      <p className="dhero__lede mono">
        {splitLede
          ? `${owner.headline} ${owner.subline}`.split(" ").map((w, k) => <span key={k}><span className="lw__w">{w}</span> </span>)
          : `${owner.headline} ${owner.subline}`}
      </p>
      <ul className="dhero__links mono">
        {links.map((l) => <li key={l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
        <li><EmailLink /></li>
      </ul>
      <a className="hero__scroll" href="#about" aria-label="Scroll to the portfolio"><span aria-hidden="true" /></a>
    </section>
  );
}
