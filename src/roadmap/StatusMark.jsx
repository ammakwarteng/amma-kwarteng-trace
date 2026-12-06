import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

/*
  The roadmap's status square, shared by milestones, certifications and courses. It reads like a live
  system state, not a checkbox:
    planned    outlined, static
    learning   outlined, a small white band scans slowly up and down inside it (about 2.6s a cycle);
               each active square starts at a different point so they never pulse together
    completed  solid white, static
  Newly completed (`celebrate`, or a live change to completed while editing): the square fills from the
  bottom, then a fine white outline breathes out from it and fades. Every animation stays inside the
  indicator. Under reduced motion each state is simply drawn, with nothing moving.
*/

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CYCLE = 2.6;
let phase = 0;   // spreads the learning scans out so they don't move in step

export default function StatusMark({ state, celebrate = false, onCelebrated, className = "" }) {
  const box = useRef(null);
  const fill = useRef(null);
  const band = useRef(null);
  const ring = useRef(null);
  const [shown, setShown] = useState(celebrate ? "learning" : state);   // what the square currently draws
  const last = useRef(state);
  const done = useRef(onCelebrated);
  done.current = onCelebrated;

  const playCompletion = (delay) => {
    const finish = () => { setShown("completed"); done.current?.(); };
    if (reduced()) { finish(); return null; }
    return gsap.timeline({ delay })
      .to(band.current, { opacity: 0, duration: 0.2 })
      .fromTo(fill.current, { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: "power3.inOut" })
      .add(finish)
      .fromTo(ring.current, { opacity: 0.85, scale: 1 }, { opacity: 0, scale: 2.4, duration: 0.9, ease: "power2.out" }, "<");
  };

  // a newly completed item plays once, when it comes into view
  useEffect(() => {
    if (!celebrate) return;
    let tl;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      tl = playCompletion(0.4);
    }, { threshold: 1 });
    io.observe(box.current);
    return () => { io.disconnect(); tl?.kill(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // live changes (the owner editing): becoming completed plays the completion; anything else just redraws
  useEffect(() => {
    const was = last.current;
    last.current = state;
    if (was === state) return;
    if (state === "completed") { playCompletion(0); return; }
    setShown(state);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  // learning: the slow scan, started at its own point in the cycle
  useLayoutEffect(() => {
    gsap.set([fill.current, band.current, ring.current], { clearProps: "all" });
    if (shown !== "learning" || reduced()) return;
    const tw = gsap.fromTo(band.current, { yPercent: 0 }, { yPercent: -150, duration: CYCLE / 2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    tw.totalTime(((phase++ * 0.618) % 1) * CYCLE);
    return () => tw.kill();
  }, [shown]);

  return (
    <span ref={box} className={`mk is-${shown} ${className}`} aria-hidden="true">
      <span className="mk__clip"><b ref={fill} className="mk__fill" /><b ref={band} className="mk__band" /></span>
      <i ref={ring} className="mk__ring" />
    </span>
  );
}
