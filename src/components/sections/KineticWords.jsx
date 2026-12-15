import { useEffect, useRef } from "react";
import gsap from "gsap";
import "./compositions.css";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
  Build. Break. Learn. (from the hero line: what I build, what breaks, what I learn): three
  oversized words at the top of Projects, solid, outlined, solid, each on its own row at its own
  horizontal position. Each word sits in its own mask and is revealed by its own ScrollTrigger as
  it comes into view: Build slides in from the left, Break from the right, Learn rises from below.
  The words never overlap or change shape. Once in view, a solid fill travels down the words in a
  loop: Build fills, then drains from the top as Break fills, then Learn, then back to Build (all
  three outlined between). It only runs while the field is on screen.
  Reduced motion shows the settled composition (solid, outlined, solid).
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
      // the fill travelling down the words, on a loop
      el.classList.add("is-cycling");
      const words = [...el.querySelectorAll(".kw__w")];
      const TOP = "0% 0%", BOTTOM = "0% 100%", FULL = "100% 100%", EMPTY = "100% 0%";
      gsap.set(words, { backgroundPosition: TOP, backgroundSize: EMPTY });
      gsap.set(words[0], { backgroundSize: FULL });
      const loop = gsap.timeline({ repeat: -1, paused: true });
      words.forEach((w, i) => {
        const next = words[(i + 1) % words.length];
        loop.set(w, { backgroundPosition: BOTTOM }, "+=1.4")
          .to(w, { backgroundSize: EMPTY, duration: 0.9, ease: "power2.inOut" })
          .set(next, { backgroundPosition: TOP, backgroundSize: EMPTY }, "<")
          .to(next, { backgroundSize: FULL, duration: 0.9, ease: "power2.inOut" }, "<0.35");
      });
      const run = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top",
        onToggle: (self) => (self.isActive ? loop.play() : loop.pause()) });
      // the field sits inside Projects, which opens and closes: re-measure when the page changes
      let q = 0;
      const ro = new ResizeObserver(() => { clearTimeout(q); q = setTimeout(() => ScrollTrigger.refresh(), 120); });
      ro.observe(el.closest(".trail") || document.body);
      return () => { ro.disconnect(); clearTimeout(q); run.kill(); loop.kill(); el.classList.remove("is-cycling"); gsap.set(words, { clearProps: "backgroundPosition,backgroundSize" }); };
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
