import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import "./intro.css";

/*
  The transition into the first interior screen, and the screen (preview, December 2026). In the site this plays
  only once the webcam stage is over: the camera has been released (every track stopped) or the visitor went on
  without it. The two never share the screen.

  The transition (about 3 seconds) is made of the heading's own word: rows of "access." in outline fill the screen
  and slide in alternate directions, the centre row first and the rest after it in a wave; a solid "access." rises
  out of its mask in the centre; the outlined rows close in on it and go; the solid word travels to its place in
  the heading and becomes it, while the rest of the heading and the biography rise from their masks around it.
  Only transform, opacity and clip move. With reduced motion: the screen, still, after a short fade.

  The screen: her existing statement set large and off-centre over three lines of different sizes, with a
  temporary placeholder biography in a narrow column at the lower right.
*/
const ROWS = 7;
const MID = Math.floor(ROWS / 2);
const WORD = "access.";
const BIO = [
  "Placeholder biography. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
];

export default function Intro() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const el = root.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctx;
    // measured only once the type has loaded (on the site it has, long before this point)
    const start = () => { ctx = gsap.context(() => {
      gsap.set(el, { autoAlpha: 1 });
      const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
      if (still) {
        gsap.set(".tr", { autoAlpha: 0 });
        tl.fromTo(".ix1", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "none" });
        return;
      }
      const rows = gsap.utils.toArray(".tr-row");
      const solid = el.querySelector(".tr-solid");
      const target = el.querySelector(".ix1__l2 > span");
      // the solid word is set at the heading's own size, so it can become the heading's word exactly
      const size = getComputedStyle(target).fontSize;
      gsap.set([solid, ...rows], { fontSize: size });
      const box = el.getBoundingClientRect(), s = solid.getBoundingClientRect();
      const fromX = (box.width - s.width) / 2, fromY = (box.height - s.height) / 2;
      // the letters of each word, measured the same way
      const letters = (node) => { const r = document.createRange(); r.selectNodeContents(node); return r.getBoundingClientRect(); };
      // where the solid word has to go, worked out as it sets off: from where its letters are then to where the
      // heading's letters are
      const land = (axis) => () => {
        const from = letters(solid.querySelector("span")), to = letters(target);
        return gsap.getProperty(solid, axis) + (axis === "x" ? to.left - from.left : to.top - from.top);
      };

      gsap.set(solid, { x: fromX, y: fromY });
      gsap.set(".ix1__l2 > span", { autoAlpha: 0 });
      gsap.set([".ix1__l1 > span", ".ix1__l3 > span", ".ix1__bio .ix1__mask > *"], { yPercent: 160 });

      const away = (i) => Math.abs(i - MID);
      rows.forEach((row, i) => {
        const dir = i % 2 ? 1 : -1;
        gsap.set(row, { xPercent: dir * 18, autoAlpha: 0 });
        tl.to(row, { xPercent: dir * -4, autoAlpha: 1, duration: 1.1 }, away(i) * 0.07);
      });
      tl.fromTo(solid.querySelector("span"), { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: "power4.out" }, 0.45)
        .to(rows, {
          y: (i) => (MID - i) * rows[0].offsetHeight * 0.92,
          autoAlpha: 0, duration: 0.6, ease: "power3.in", stagger: { each: 0.03, from: "edges" },
        }, 1.35)
        // the solid word settles into the heading and becomes it
        .to(solid, { x: land("x"), y: land("y"), duration: 0.85, ease: "power3.inOut" }, 1.95)
        .set(".ix1__l2 > span", { autoAlpha: 1 }, 2.8)
        .set(".tr", { autoAlpha: 0 }, 2.8)
        // the rest of the heading and the biography rise around it
        .to([".ix1__l1 > span", ".ix1__l3 > span", ".ix1__bio .ix1__mask > *"], {
          yPercent: 0, duration: 0.95, ease: "power4.out", stagger: 0.08,
        }, 2.45);
    }, el); };
    let live = true;
    document.fonts.ready.then(() => live && start());
    return () => { live = false; ctx?.revert(); };
  }, []);

  return (
    <div ref={root} className="pv">
      <section className="ix1" aria-label="Introduction">
        <h1 className="ix1__statement">
          <span className="ix1__mask ix1__l1"><span>The right</span></span>
          <span className="ix1__mask ix1__l2"><span>{WORD}</span></span>
          <span className="ix1__mask ix1__l3"><span>Nothing more.</span></span>
        </h1>
        <div className="ix1__bio">
          {BIO.map((t) => <span className="ix1__mask" key={t}><p>{t}</p></span>)}
        </div>
      </section>

      {/* the transition, over the screen until the word has settled */}
      <div className="tr" aria-hidden="true">
        {Array.from({ length: ROWS }, (_, i) => (
          <p className="tr-row" key={i}>{Array.from({ length: 4 }, (_, n) => <span key={n}>{WORD}</span>)}</p>
        ))}
        <p className="tr-solid"><span>{WORD}</span></p>
      </div>
    </div>
  );
}
