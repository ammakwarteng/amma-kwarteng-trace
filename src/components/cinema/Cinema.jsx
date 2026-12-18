import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./cinema.css";

gsap.registerPlugin(ScrollTrigger);

/*
  One continuous typographic shot after the intro. On a stage that stays in place while you
  scroll, PROJECTS comes toward you from far away, rests (it opens the project page), then keeps
  coming and passes through you, and the page opens to white from inside the word. RESUME comes toward you on the white
  page, rests, and as the white lifts away it rises and hands over to the resume itself,
  which scrolls in beneath it. One scrubbed timeline drives it all, so scrolling up plays it back.
  Reduced motion: the two words stand still, one after the other, on black.
*/
export default function Cinema() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    const q = gsap.utils.selector(root);
    const ctx = gsap.context(() => {
      const far = { scale: 0.05, autoAlpha: 0, rotationX: 24, yPercent: 30 };
      gsap.set(q(".cine__word"), far);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.9, invalidateOnRefresh: true },
      });
      tl
        // PROJECTS approaches and rests
        .to(q(".cine__word--projects"), { scale: 1, autoAlpha: 1, rotationX: 0, yPercent: 0, ease: "power2.out", duration: 1.1 })
        .to({}, { duration: 0.5 })
        // it keeps coming and passes through; the page turns white
        .to(q(".cine__word--projects"), { scale: 16, ease: "expo.in", duration: 1 }, "pass")
        .to(q(".cine__word--projects"), { autoAlpha: 0, duration: 0.25 }, "pass+=0.75")
        // white opens from the centre of the word as you pass through it
        .fromTo(q(".cine__wash"), { clipPath: "circle(0% at 50% 52%)" }, { clipPath: "circle(75% at 50% 52%)", ease: "power2.in", duration: 0.4 }, "pass+=0.6")
        // RESUME approaches on white, in black
        .to(q(".cine__word--resume"), { scale: 1, autoAlpha: 1, rotationX: 0, yPercent: 0, ease: "power2.out", duration: 1.1 }, "pass+=0.85")
        .to({}, { duration: 0.5 })
        // the page turns back to black, RESUME rises to meet the resume below
        // the white lifts away upward; RESUME inverts where the edge crosses it
        .fromTo(q(".cine__wash"), { clipPath: "inset(0% 0% 0% 0%)" }, { immediateRender: false, clipPath: "inset(0% 0% 100% 0%)", ease: "power1.inOut", duration: 0.9 }, "turn")
        .to(q(".cine__word--resume"), { y: () => -innerHeight * 0.3, scale: 0.78, ease: "power1.inOut", duration: 0.8 }, "turn+=0.2")
        .to({}, { duration: 0.7 });
      // Contact, the last frame: the address comes forward as it arrives
      const contact = document.querySelector("#contact .trail__contact");
      if (contact) gsap.fromTo(contact, { scale: 0.86, autoAlpha: 0.2, transformOrigin: "0% 50%" }, {
        scale: 1, autoAlpha: 1, ease: "none",
        scrollTrigger: { trigger: contact, start: "top bottom", end: "top 55%", scrub: 0.9 },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div className="cine" ref={rootRef}>
      {/* the menu's Projects link lands where PROJECTS is at rest */}
      <span className="cine__anchor" id="projects" aria-hidden="true" />
      <div className="cine__stage">
        <div className="cine__wash" aria-hidden="true" />
        <h2 className="cine__word cine__word--projects"><a href="/projects">PROJECTS</a></h2>
        <h2 className="cine__word cine__word--resume"><a href="#resume">RESUME</a></h2>
      </div>
    </div>
  );
}
