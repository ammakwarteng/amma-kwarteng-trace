import { useEffect, useRef } from "react";
import gsap from "gsap";
import "./compositions.css";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
  Build. Break. Learn. (from the hero line: what I build, what breaks, what I learn): three
  oversized words on an off-white field at the top of Projects, solid, outlined, solid, each set
  on its own horizontal position. As the field comes into view (ScrollTrigger, scrubbed) the words
  arrive from different sides, pass over one another, and settle into their places.
  Reduced motion shows the settled composition.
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
      const [a, b, c] = el.querySelectorAll(".kw__w");
      const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector(".kw__words"), start: "top 96%", end: "bottom 58%", scrub: 0.8 } });
      // start gathered on one line and pushed sideways, crossing over each other, then settle
      tl.fromTo(a, { xPercent: 46, yPercent: 92 }, { xPercent: 0, yPercent: 0, ease: "power1.inOut" }, 0)
        .fromTo(b, { xPercent: -62, yPercent: 0, scale: 1.12 }, { xPercent: 0, scale: 1, ease: "power1.inOut" }, 0)
        .fromTo(c, { xPercent: 38, yPercent: -92 }, { xPercent: 0, yPercent: 0, ease: "power1.inOut" }, 0.08)
        .fromTo(el.querySelector(".kw__marks"), { scale: 1.08, opacity: 0 }, { scale: 1, opacity: 1, ease: "power2.out" }, 0.3);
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
        {WORDS.map((w) => <span key={w} className="kw__w">{w}</span>)}
      </p>
    </div>
  );
}
