import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { owner } from "../../data/site.js";
import "./story.css";

/*
  The statement under TRACE: her headline set large on staggered lines. Its letters start
  scattered and come together as it scrolls into view; a key built from small white blocks
  assembles beside it (KeyBlocks.js, loaded only when needed). The subline sits beneath a short
  rule. Reduced motion: everything is already in place.
*/
gsap.registerPlugin(ScrollTrigger);

// the headline without its colon, on short staggered lines (each with its own indent)
const LINES = [
  { t: "Tracing", i: 2 },
  { t: "my path", i: 0 },
  { t: "through", i: 4 },
  { t: "cyber-", i: 1 },
  { t: "security", i: 3 },
];
const subline = owner.subline.charAt(0).toUpperCase() + owner.subline.slice(1);

export default function Statement() {
  const ref = useRef(null);
  const canvasRef = useRef(null);

  // the letters come together as the statement scrolls in
  useEffect(() => {
    const el = ref.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = [...el.querySelectorAll(".story__c")];
    const rnd = gsap.utils.random;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector(".story__words"), start: "clamp(top 92%)", end: "bottom 62%", scrub: 0.7 } });
      chars.forEach((c, k) => {
        tl.fromTo(c,
          { x: () => rnd(-0.6, 0.6) * innerWidth * 0.35, y: () => rnd(-1, 1) * 160, rotation: () => rnd(-50, 50), opacity: 0.15 },
          { x: 0, y: 0, rotation: 0, opacity: 1, ease: "power3.out", duration: 1 }, (k / chars.length) * 0.6);
      });
      gsap.from(el.querySelector(".story__rule"), { scaleX: 0, transformOrigin: "left center", ease: "none",
        scrollTrigger: { trigger: el.querySelector(".story__sub"), start: "top 95%", end: "top 70%", scrub: 0.5 } });
    }, el);
    return () => ctx.revert();
  }, []);

  // the key: three.js is loaded only once the statement is near the screen
  useEffect(() => {
    const canvas = canvasRef.current;
    let stop = null, cancelled = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || stop) return;
      io.disconnect();
      import("./KeyBlocks.js").then(({ default: start }) => {
        if (!cancelled) stop = start(canvas, ref.current);
      });
    }, { rootMargin: "400px 0px" });
    io.observe(canvas);
    return () => { cancelled = true; io.disconnect(); stop?.(); };
  }, []);

  return (
    <section className="story" ref={ref} aria-label={owner.headline}>
      <h2 className="visually-hidden">{owner.headline} {owner.subline}</h2>
      <canvas className="story__key" ref={canvasRef} aria-hidden="true" />
      <p className="story__words" aria-hidden="true">
        {LINES.map((l, j) => (
          <span key={j} className="story__line" style={{ "--i": l.i }}>
            {[...l.t].map((ch, k) => {
              const last = j === LINES.length - 1 && k === l.t.length - 1;
              return <span key={k} className={`story__c ${last ? "trace-node" : ""}`}>{ch === " " ? "\u00a0" : ch}</span>;
            })}
          </span>
        ))}
      </p>
      <div className="story__sub">
        <span className="story__rule" aria-hidden="true" />
        <p>{subline}</p>
      </div>
    </section>
  );
}
