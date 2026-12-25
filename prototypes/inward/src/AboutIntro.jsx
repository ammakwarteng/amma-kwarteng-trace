import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import "./about-intro.css";

/*
  About: the first interior screen (Amma, December 2026; approved in the intro.html preview).
  It plays only once the visitor has fully arrived at About, after the webcam stage is over: the camera has been
  released (every track stopped) or the visitor went on without it. The entrance announces the arrival with an
  "about:arrive" event; until then the screen is empty, so nothing of it ever shares the screen with the card.

  The transition (about 3 seconds) is made of the heading's own word: rows of "access." in outline fill the screen
  and slide in alternate directions, the centre row first and the rest after it in a wave; a solid "access." rises
  out of its mask in the centre; the outlined rows close in on it and go; the solid word travels to its place in
  the heading and becomes it, while the rest of the heading and the biography rise from their masks around it.
  Only transform, opacity and clip move. With reduced motion: the screen, still, after a short fade.
  It plays once each time the visitor comes in from the entrance ("about:reset" when About is left for the
  entrance); coming back up from the interior finds it already in place. Leaving About while it plays finishes it.

  The screen: her statement set large and off-centre over three lines of different sizes, "Nothing more." hung
  from "access.", with a temporary placeholder biography in a narrow column at the lower right.
*/
const ROWS = 7;
const MID = Math.floor(ROWS / 2);
const WORD = "access.";
// the biography (Amma, December 2026)
const BIO = [
  <>I’m designing a portfolio life with cybersecurity at its core. My other interests include web development, UX/UI design, creative technology, robotics, creative direction, creative strategy and marketing.</>,
  <>I enjoy having the freedom to explore different disciplines without limiting myself to just one.</>,
];
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function AboutIntro() {
  const root = useRef(null);
  const run = useRef({ tl: null, played: false });

  // the waiting state: everything of the screen hidden, the transition not yet begun
  const hide = () => {
    const el = root.current;
    run.current.tl?.kill();
    run.current.tl = null;
    gsap.set(el.querySelector(".ai-tr"), { autoAlpha: 0 });
    gsap.set(el.querySelector(".ai-screen"), { autoAlpha: 0 });
    el.classList.remove("is-settled");
  };

  const play = () => {
    const el = root.current;
    const r = run.current;
    if (r.played) return;
    r.played = true;
    const tr = el.querySelector(".ai-tr"), screen = el.querySelector(".ai-screen");
    const rows = [...el.querySelectorAll(".ai-row")];
    const solid = el.querySelector(".ai-solid"), word = solid.firstElementChild;
    const target = el.querySelector(".ai-l2 > span");
    const others = [el.querySelector(".ai-l1 > span"), el.querySelector(".ai-l3 > span"), ...el.querySelectorAll(".ai-bio .ai-mask > *")];
    gsap.set([tr, rows, solid, word, target, ...others], { clearProps: "all" });

    const tl = gsap.timeline({ defaults: { ease: "power3.inOut" }, onComplete: () => { r.tl = null; el.classList.add("is-settled"); } });
    r.tl = tl;
    if (reduced()) {
      gsap.set(tr, { autoAlpha: 0 });
      tl.fromTo(screen, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "none" });
      return;
    }
    gsap.set([tr, screen], { autoAlpha: 1 });
    // the solid word is set at the heading's own size, so it can become the heading's word exactly
    const size = getComputedStyle(target).fontSize;
    gsap.set([solid, ...rows], { fontSize: size });
    const box = el.getBoundingClientRect(), s = solid.getBoundingClientRect();
    gsap.set(solid, { x: (box.width - s.width) / 2, y: (box.height - s.height) / 2 });
    // the letters of each word, measured the same way; where the solid word has to go is worked out as it sets
    // off, from where its letters are then to where the heading's letters are
    const letters = (node) => { const g = document.createRange(); g.selectNodeContents(node); return g.getBoundingClientRect(); };
    const land = (axis) => () => {
      const from = letters(word), to = letters(target);
      return gsap.getProperty(solid, axis) + (axis === "x" ? to.left - from.left : to.top - from.top);
    };
    gsap.set(target, { autoAlpha: 0 });
    gsap.set(others, { yPercent: 160 });

    const away = (i) => Math.abs(i - MID);
    rows.forEach((row, i) => {
      const dir = i % 2 ? 1 : -1;
      gsap.set(row, { xPercent: dir * 18, autoAlpha: 0 });
      tl.to(row, { xPercent: dir * -4, autoAlpha: 1, duration: 1.1 }, away(i) * 0.07);
    });
    tl.fromTo(word, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: "power4.out" }, 0.45)
      .to(rows, {
        y: (i) => (MID - i) * rows[0].offsetHeight * 0.92,
        autoAlpha: 0, duration: 0.6, ease: "power3.in", stagger: { each: 0.03, from: "edges" },
      }, 1.35)
      // the solid word settles into the heading and becomes it
      .to(solid, { x: land("x"), y: land("y"), duration: 0.85, ease: "power3.inOut" }, 1.95)
      .set(target, { autoAlpha: 1 }, 2.8)
      .set(tr, { autoAlpha: 0 }, 2.8)
      // the rest of the heading and the biography rise around it
      .to(others, { yPercent: 0, duration: 0.95, ease: "power4.out", stagger: 0.08 }, 2.45);
  };

  useLayoutEffect(() => { hide(); }, []);
  useEffect(() => {
    const arrive = () => { (document.fonts?.ready ?? Promise.resolve()).then(play); };
    const reset = () => { run.current.played = false; hide(); };
    // leaving About while it plays: straight to its end
    const finish = () => { run.current.tl?.progress(1); };
    addEventListener("about:arrive", arrive);
    addEventListener("about:reset", reset);
    addEventListener("about:leave", finish);
    return () => {
      removeEventListener("about:arrive", arrive);
      removeEventListener("about:reset", reset);
      removeEventListener("about:leave", finish);
      run.current.tl?.kill();
    };
  }, []);

  return (
    <div ref={root} className="ai">
      <div className="ai-screen">
        <h2 className="ai-statement">
          <span className="ai-mask ai-l1"><span>The right</span></span>
          <span className="ai-mask ai-l2"><span><span className="ai-sweep">{WORD}</span></span></span>
          <span className="ai-mask ai-l3"><span>Nothing more.</span></span>
        </h2>
        <div className="ai-bio">
          {BIO.map((t, i) => <span className="ai-mask" key={i}><p>{t}</p></span>)}
        </div>
      </div>

      {/* the transition, over the screen until the word has settled */}
      <div className="ai-tr" aria-hidden="true">
        {Array.from({ length: ROWS }, (_, i) => (
          <p className="ai-row" key={i}>{Array.from({ length: 4 }, (_, n) => <span key={n}>{WORD}</span>)}</p>
        ))}
        <p className="ai-solid"><span>{WORD}</span></p>
      </div>
    </div>
  );
}
