import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { links } from "../data/site.js";
import "./soon.css";

// The holding page shown while the site is being redesigned (flags.js: REDESIGN_NOTICE).
// The message types itself in, the same way as the homepage ending.
const LINES = [
  "Hello there.",
  "Studying cybersecurity.",
  "Interested in web development, UX/UI design, creative technology, robotics, creative direction, creative strategy and marketing.",
  "Coming soon.",
];

export default function Soon() {
  const root = useRef(null);

  useLayoutEffect(() => {
    document.title = "The Identity Archive: Coming soon";
    const el = root.current;
    const lock = () => {};
    const chars = el.querySelectorAll(".soon__ch");
    const after = el.querySelectorAll(".soon__after");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { lock(); return; }
    gsap.set([chars, after], { opacity: 0 });
    const tl = gsap.timeline({ delay: 0.4 })
      .call(lock)
      .to(chars, { opacity: 1, duration: 0.12, ease: "none", stagger: 0.022 }, 0.5)
      .to(after, { opacity: 1, duration: 0.6, ease: "power2.out" }, "+=0.3");
    return () => tl.kill();
  }, []);

  return (
    <div className="soon" ref={root}>
      <header className="soon__top">
        <span className="soon__name">The Identity Archive</span>
      </header>
      <main className="soon__main">
        <h1 className="soon__say">
          <span className="visually-hidden">{LINES.join(" ")}</span>
          <span aria-hidden="true">
            {LINES.map((l, i) => (
              <span key={i} className="soon__line">{[...l].map((c, j) => <span key={j} className="soon__ch">{c}</span>)}</span>
            ))}
          </span>
        </h1>
      </main>
      <footer className="soon__foot soon__after">
        <ul className="soon__links">
          {links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
        </ul>
        <p className="soon__copy">© {new Date().getFullYear()} Amma Kwarteng</p>
      </footer>
    </div>
  );
}
