import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
  Five cards that spell TRACE (after yassinecreative.dev, made black and white for Amma): as the
  visitor scrolls, the cards slide up one by one and pile up, each a little lower and tilted, so the
  top of every earlier card stays readable. The section holds the screen while the pile builds.
  Draft words: Amma will choose her own.
*/
export const CARDS = [
  ["T", "Tracing who has access, and why"],
  ["R", "Role-based access, done right"],
  ["A", "Access governance"],
  ["C", "Curious about every login"],
  ["E", "Exploring identity lifecycles"],
];
const TILT = [-2.2, 1.6, -1.2, 2.0, -0.8];

export default function Cards() {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...el.querySelectorAll(".wcard")];
    const step = () => Math.min(innerHeight * 0.075, 64);
    gsap.set(cards, { yPercent: 0, y: () => innerHeight, rotation: 0 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
    });
    cards.forEach((c, k) => tl.to(c, { y: () => k * step(), rotation: TILT[k], duration: 1, ease: "power2.out" }, k));
    tl.to({}, { duration: 0.6 });
    return () => { tl.scrollTrigger?.kill(); tl.kill(); gsap.set(cards, { clearProps: "all" }); };
  }, []);
  return (
    <div className="wcards" ref={root} style={{ "--n": CARDS.length }}>
      <div className="wcards__stage">
        <ol className="wcards__pile">
          {CARDS.map(([l, t]) => (
            <li key={l} className="wcard">
              <span className="wcard__text">{t}</span>
              <span className="wcard__letter" aria-hidden="true">{l}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
