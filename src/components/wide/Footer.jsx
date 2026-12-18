import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { links } from "../../data/site.js";
import LockWord from "../daylight/LockWord.jsx";

gsap.registerPlugin(ScrollTrigger);

// The front page footer (after fine acts): TRACE huge across the full width, rising into view
// as the page ends, with LinkedIn, GitHub and the copyright beneath.
export default function Footer() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const word = el.querySelector(".foot__word .lockword");
    gsap.set(word, { yPercent: 100 });
    const st = ScrollTrigger.create({
      trigger: el, start: "top 85%", once: true,
      onEnter: () => gsap.to(word, { yPercent: 0, duration: 1.3, ease: "expo.out" }),
    });
    return () => { st.kill(); gsap.set(word, { clearProps: "all" }); };
  }, []);
  return (
    <footer id="contact" className="foot" ref={ref}>
      <ul className="foot__links">
        {links.map((l) => (
          <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
        ))}
      </ul>
      <p className="foot__word" aria-hidden="true"><LockWord text="trace" at={2} /></p>
      <p className="foot__copy mono">© {new Date().getFullYear()} Amma Kwarteng</p>
    </footer>
  );
}
