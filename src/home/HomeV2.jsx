import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { navItems, owner, links } from "../data/site.js";
import { about } from "../data/content.js";
import LockWord from "../components/daylight/LockWord.jsx";
import "../components/Header.css";
import "./home-v2.css";

gsap.registerPlugin(ScrollTrigger);

/*
  Homepage experiment (see flags.js). Three parts, all confined to the homepage:
  - Hero: a full first screen. The existing line "Tracing my path through cybersecurity:" with
    its four phrases turning over one by one; each phrase brings its own background (the black,
    a light pink #F5E5EC, the black, a pink-tinted white #FAF7F8), and the ink follows.
  - TRACE: the existing wordmark, oversized near the bottom of the first screen. Scrolling moves
    and scales it into the upper left of the navigation; scrolling back reverses it.
  - Menu: a full-screen black overlay, large left-aligned links with thin lines between them,
    LinkedIn and GitHub beneath, opening and closing smoothly.
  Reduced motion: the phrases sit as one sentence, TRACE stays put, the menu simply appears.
*/

const REDUCE = "(prefers-reduced-motion: reduce)";
const PHRASES = owner.subline.replace(/\.$/, "").split(/, (?:and )?/);   // what I build / what breaks / how I fix it / what I learn along the way
const PHASES = [
  { bg: "#0a0a0a", ink: "#ffffff" },
  { bg: "#F5E5EC", ink: "#0a0a0a" },
  { bg: "#0a0a0a", ink: "#ffffff" },
  { bg: "#FAF7F8", ink: "#0a0a0a" },
];
const HOLD = 2.8;   // seconds each phrase stays

// the existing crosshair mark (same drawing as Header.jsx)
function Mark() {
  return (
    <svg className="header__mark" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="9" />
      <path d="M16 3v7M16 22v7M3 16h7M22 16h7" />
      <path d="M4 9V4h5M23 4h5v5M28 23v5h-5M9 28H4v-5" />
    </svg>
  );
}

const LOGOS = {
  LinkedIn: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  GitHub: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
};

// the same menu entries as Header.jsx
const sectionLinks = navItems.map((item) => ({ href: item.page ? `/${item.id}` : `#${item.id}`, label: item.label }));
const contactAt = sectionLinks.findIndex((l) => l.href === "#contact");
const menuItems = [...sectionLinks];
menuItems.splice(contactAt === -1 ? menuItems.length : contactAt, 0, { href: "/ctf", label: "CTF Log" });

function Nav({ brandRef }) {
  const [open, setOpen] = useState(false);     // the menu is wanted open
  const [shown, setShown] = useState(false);   // the menu is on screen (stays true while it closes)
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const tlRef = useRef(null);

  useEffect(() => { if (open) setShown(true); }, [open]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!shown || !panel) return;
    const still = matchMedia(REDUCE).matches;
    const rows = panel.querySelectorAll(".nv-menu__line");
    const rules = panel.querySelectorAll(".nv-menu__links li");
    const foot = panel.querySelectorAll(".nv-menu__foot > *");
    tlRef.current?.kill();
    if (open) {
      document.body.style.overflow = "hidden";
      window.__lenis?.stop?.();
      panel.querySelector("a")?.focus({ preventScroll: true });
      if (still) return;
      tlRef.current = gsap.timeline({ defaults: { ease: "power3.out" } })
        .fromTo(panel, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "power3.inOut" }, 0)
        .fromTo(rules, { "--rule": 0 }, { "--rule": 1, duration: 0.7, stagger: 0.04, ease: "power2.out" }, 0.25)
        .fromTo(rows, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.04 }, 0.28)
        .fromTo(foot, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.05 }, 0.55);
    } else {
      const finish = () => { setShown(false); document.body.style.overflow = ""; window.__lenis?.start?.(); };
      if (still) { finish(); return; }
      tlRef.current = gsap.timeline({ defaults: { ease: "power3.in" }, onComplete: finish })
        .to(foot, { opacity: 0, duration: 0.2 }, 0)
        .to(rows, { yPercent: -110, duration: 0.4, stagger: 0.02 }, 0)
        .to(panel, { clipPath: "inset(0 0 100% 0)", duration: 0.55, ease: "power3.inOut" }, 0.2);
    }
  }, [open, shown]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => { document.body.style.overflow = ""; window.__lenis?.start?.(); tlRef.current?.kill(); }, []);

  return (
    <header className={`header nv ${shown ? "is-open" : ""}`}>
      <a ref={brandRef} className="header__brand" href="#top" aria-label={`${owner.name}, home`}>
        <Mark />
        <span className="visually-hidden">{owner.brand}</span>
      </a>
      <button
        ref={toggleRef}
        className="header__toggle"
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      <div id="site-menu" ref={panelRef} className="nv-menu" hidden={!shown}>
        <nav aria-label="Main">
          <ul className="nv-menu__links">
            {menuItems.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setOpen(false)}><span className="nv-menu__line">{item.label}</span></a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nv-menu__foot">
        <p className="nv-menu__about">{about[0]}</p>
        <ul className="nv-menu__socials">
          {links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.label}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={LOGOS[l.label]} /></svg>
              </a>
            </li>
          ))}
        </ul>
        </div>
      </div>
    </header>
  );
}

export default function HomeV2() {
  const heroRef = useRef(null);
  const wordRef = useRef(null);
  const brandRef = useRef(null);
  const rotRef = useRef(null);

  // the phrases turn over, each with its background; resting at the top of the page only
  useEffect(() => {
    const hero = heroRef.current, rot = rotRef.current;
    if (!hero || !rot || matchMedia(REDUCE).matches) return;
    const items = [...rot.querySelectorAll(".h2-rot__item")];
    const root = document.documentElement;
    let i = 0, timer = null, atTop = true;
    gsap.set(items, { yPercent: 110 });
    gsap.set(items[0], { yPercent: 0 });
    const paint = () => {
      const ph = atTop ? PHASES[i] : PHASES[0];
      root.style.setProperty("--h2-bg", ph.bg);
      root.style.setProperty("--h2-ink", ph.ink);
    };
    const next = () => {
      const cur = items[i];
      i = (i + 1) % items.length;
      gsap.to(cur, { yPercent: -110, duration: 0.9, ease: "power3.inOut" });
      gsap.fromTo(items[i], { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "power3.inOut" });
      paint();
      timer = gsap.delayedCall(HOLD, next);
    };
    const start = () => { if (!timer) timer = gsap.delayedCall(HOLD, next); };
    const stop = () => { timer?.kill(); timer = null; };
    paint();
    const st = ScrollTrigger.create({
      trigger: hero, start: "top top", end: "+=24",
      onLeave: () => { atTop = false; stop(); paint(); },
      onEnterBack: () => { atTop = true; paint(); start(); },
    });
    if (root.classList.contains("is-loading")) addEventListener("trace:intro-done", start, { once: true });
    else start();
    return () => { stop(); st.kill(); removeEventListener("trace:intro-done", start); root.style.removeProperty("--h2-bg"); root.style.removeProperty("--h2-ink"); };
  }, []);

  // TRACE: from the bottom of the first screen into the upper left of the navigation
  useEffect(() => {
    const hero = heroRef.current, word = wordRef.current, brand = brandRef.current;
    if (!hero || !word || !brand) return;
    const mm = gsap.matchMedia();
    mm.add(`not all and ${REDUCE}`, () => {
      document.documentElement.classList.add("h2-flying");
      const target = () => {
        // where it lands: its left edge on the page margin, centred on the menu button's line
        const desk = innerWidth >= 761;
        const fs = parseFloat(getComputedStyle(word).fontSize);
        const s = (desk ? 40 : 30) / fs;
        const toggle = document.querySelector(".nv .header__toggle").getBoundingClientRect();
        const h = word.offsetHeight * s;
        return { s, x: brand.offsetLeft - word.offsetLeft, y: toggle.top + toggle.height / 2 - h / 2 - word.offsetTop };
      };
      gsap.set(word, { transformOrigin: "0 0" });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: hero, start: "top top", end: () => "+=" + innerHeight * 0.75, scrub: 0.5, invalidateOnRefresh: true },
      });
      const copy = hero.querySelector(".h2__copy"), bar = hero.querySelector(".h2-bar");
      // the fine lines of the A keep at least a hairline's width as the word gets small
      const keepLines = () => {
        const sc = gsap.getProperty(word, "scaleX") || 1;
        const fs = parseFloat(getComputedStyle(word).fontSize);
        word.style.setProperty("--h2-sw", Math.max(fs * 0.012, 1.3 / sc) + "px");
      };
      tl.eventCallback("onUpdate", keepLines);
      tl.fromTo(word, { x: 0, y: 0, scale: 1 }, { x: () => target().x, y: () => target().y, scale: () => target().s, ease: "power2.inOut", duration: 1 }, 0)
        .to(copy, { autoAlpha: 0, y: -48, duration: 0.45, ease: "power1.in" }, 0)
        .to(brand, { autoAlpha: 0, duration: 0.2, ease: "none" }, 0.45)
        .fromTo(bar, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ease: "none" }, 0.9);
      keepLines();
      return () => { document.documentElement.classList.remove("h2-flying"); gsap.set([word, brand, hero.querySelector(".h2__copy"), hero.querySelector(".h2-bar")], { clearProps: "all" }); word.style.removeProperty("--h2-sw"); };
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <Nav brandRef={brandRef} />
      <section className="h2" id="top" ref={heroRef} aria-labelledby="hero-title">
        <div className="h2__copy">
          <p className="h2-rot" ref={rotRef}>
            <span className="h2-rot__lead">{owner.headline}</span>
            <span className="visually-hidden"> {owner.subline}</span>
            <span className="h2-rot__win" aria-hidden="true">
              {PHRASES.map((p) => <span key={p} className="h2-rot__item">{p}</span>)}
            </span>
            <span className="h2-rot__all" aria-hidden="true">{owner.subline}</span>
          </p>
        </div>
        <span className="h2-bar" aria-hidden="true" />
      <div className="h2-wordlayer">
        <a className="h2-word" ref={wordRef} href="#top" aria-label={`${owner.name}, back to the top`}>
          <h1 id="hero-title" className="h2-word__h"><LockWord text="trace" at={2} /><span className="visually-hidden">, the portfolio of {owner.name}</span></h1>
        </a>
      </div>
      </section>
    </>
  );
}
