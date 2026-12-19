import { useEffect, useRef } from "react";
import gsap from "gsap";
import "./compositions.css";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
  Build. Break. Learn. (from the hero line: what I build, what breaks, what I learn): three
  oversized words at the top of Projects, solid, outlined, solid, each on its own row at its own
  horizontal position. Each word sits in its own mask and is revealed by its own ScrollTrigger as
  it comes into view: Build slides in from the left, Break from the right, Learn rises from below.
  The words never overlap or change shape, and stay as they settle: solid, outlined, solid (no fill
  cycling through them, Amma's choice). Reduced motion shows the same composition without the slide.
*/
gsap.registerPlugin(ScrollTrigger);
const WORDS = ["Build.", "Break.", "Learn."];

export default function KineticWords() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const from = [{ xPercent: -101 }, { xPercent: 101 }, { yPercent: 101 }];
      el.querySelectorAll(".kw__line").forEach((line, i) => {
        gsap.fromTo(line.firstChild, from[i], { xPercent: 0, yPercent: 0, ease: "power2.out",
          scrollTrigger: { trigger: line, start: "top 94%", end: "top 60%", scrub: 0.6 } });
      });
      gsap.fromTo(el.querySelector(".kw__marks"), { opacity: 0 }, { opacity: 1, ease: "none",
        scrollTrigger: { trigger: el, start: "top 85%", end: "top 55%", scrub: 0.6 } });
      // the field sits inside Projects, which opens and closes: re-measure when the page changes
      let q = 0;
      const ro = new ResizeObserver(() => { clearTimeout(q); q = setTimeout(() => ScrollTrigger.refresh(), 120); });
      ro.observe(el.closest(".trail") || document.body);
      return () => { ro.disconnect(); clearTimeout(q); };
    });
    return () => mm.revert();
  }, []);

  return (
    <div className="kw" ref={ref}>
      <span className="kw__marks" aria-hidden="true" />
      <p className="kw__words">
        {WORDS.map((w) => <span key={w} className="kw__line"><span className="kw__w">{w}</span></span>)}
      </p>
    </div>
  );
}
