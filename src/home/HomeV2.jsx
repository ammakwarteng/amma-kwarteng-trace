import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { navItems, owner, links } from "../data/site.js";
import LockWord from "../components/daylight/LockWord.jsx";
import "../components/Header.css";
import "./home-v2.css";

gsap.registerPlugin(ScrollTrigger);

/*
  Homepage experiment (see flags.js), confined to the homepage:
  - TRACE (the real wordmark, outlined A and its marks) starts oversized near the bottom of the
    first screen; the marks lock onto the A, then it glides into the upper left, where it stays.
  - Opening: TRACE rises into view at the bottom of a black screen, the marks lock onto the A, then the
    black lifts away with TRACE riding up into the upper left.
  - The hero: "Exploring cybersecurity through" stays still; every few seconds the next colour
    (warm off-white, black) rises from the bottom carrying the next word.
  - Menu: a full-screen black overlay, large left-aligned links with thin lines between them,
    LinkedIn and GitHub beneath, opening and closing smoothly.
  No opening screen on this homepage (App.jsx). Reduced motion: TRACE sits in the corner with
  its marks on, and the sentence shows its first word without turning over.
*/

const REDUCE = "(prefers-reduced-motion: reduce)";
const LEAD = "Exploring cybersecurity through";
const PHRASES = ["governance.", "identity.", "authentication.", "authorization."];
// warm off-white and black, taking turns (Amma's choice); each new colour rises from the bottom
const OFF = { bg: "#FAF7F8", ink: "#0a0a0a" };
const BLACK = { bg: "#0a0a0a", ink: "#ffffff" };
const PHASES = [OFF, BLACK, OFF, BLACK];
const HOLD = 2.8;   // seconds each phrase stays

const LOGOS = {
  LinkedIn: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  GitHub: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
};

// the same menu entries as Header.jsx
const sectionLinks = navItems.map((item) => ({ href: item.page ? `/${item.id}` : `#${item.id}`, label: item.label }));
const contactAt = sectionLinks.findIndex((l) => l.href === "#contact");
const menuItems = [...sectionLinks];
menuItems.splice(contactAt === -1 ? menuItems.length : contactAt, 0, { href: "/ctf", label: "CTF Log" });

function Nav({ wordRef }) {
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
      <a ref={wordRef} className="header__brand h2-word" href="#top" aria-label={`TRACE, ${owner.name}, home`}>
        <LockWord text="trace" at={2} manual />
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
  const rotRef = useRef(null);
  const wipeRef = useRef(null);
  const curtainRef = useRef(null);

  useEffect(() => {
    const hero = heroRef.current, word = wordRef.current, rot = rotRef.current;
    const wipe = wipeRef.current, curtain = curtainRef.current;
    if (!hero || !word || !rot || !wipe || !curtain) return;
    const root = document.documentElement;
    const header = word.closest(".header");
    const copy = hero.querySelector(".h2__copy");
    const lockOn = () => word.querySelector(".lockword")?.classList.add("is-in");
    const paint = (ph) => { root.style.setProperty("--h2-bg", ph.bg); root.style.setProperty("--h2-ink", ph.ink); };

    if (matchMedia(REDUCE).matches) { lockOn(); curtain.hidden = true; paint(PHASES[0]); return () => { root.style.removeProperty("--h2-bg"); root.style.removeProperty("--h2-ink"); }; }

    // ---- the phrases: every few seconds the next colour rises from the bottom, carrying the next phrase
    const items = [...rot.querySelectorAll(".h2-rot__item")];
    const wipeItems = [...wipe.querySelectorAll(".h2-rot__item")];
    let i = 0, timer = null, atTop = true, wiping = null;
    const show = (k) => {
      items.forEach((el, n) => { el.style.visibility = n === k ? "visible" : "hidden"; });
    };
    const next = () => {
      const k = (i + 1) % items.length, ph = PHASES[k];
      wipe.style.setProperty("--h2-bg", ph.bg);
      wipe.style.setProperty("--h2-ink", ph.ink);
      wipeItems.forEach((el, n) => { el.style.visibility = n === k ? "visible" : "hidden"; });
      wiping = gsap.fromTo(wipe, { clipPath: "inset(100% 0 0 0)" }, {
        clipPath: "inset(0% 0 0 0)", duration: 1.1, ease: "power3.inOut",
        onComplete: () => {
          i = k; show(i); paint(ph);
          gsap.set(wipe, { clipPath: "inset(100% 0 0 0)" });
          wiping = null;
          timer = gsap.delayedCall(HOLD, next);
        },
      });
    };
    const start = () => { if (!timer && !wiping) timer = gsap.delayedCall(HOLD, next); };
    const stop = () => { timer?.kill(); timer = null; };
    show(0); paint(PHASES[0]);
    gsap.set(wipe, { clipPath: "inset(100% 0 0 0)" });
    let ready = false;
    const st = ScrollTrigger.create({
      trigger: hero, start: "top top", end: "+=24",
      onLeave: () => { atTop = false; stop(); },
      onEnterBack: () => { atTop = true; if (ready) start(); },
    });

    // ---- the opening: TRACE sits big at the bottom of a black screen; the marks lock onto the A,
    // then the black lifts away, TRACE riding up with it into the upper left
    const fs = parseFloat(getComputedStyle(word).fontSize);
    const gutter = word.getBoundingClientRect().left;
    const big = Math.min((innerWidth - 2 * gutter) / 2.81, innerHeight * 0.5);
    const s0 = big / fs;
    const r = word.getBoundingClientRect();
    const y0 = innerHeight - r.height * s0 - big * 0.16 - 24 - r.top;
    const lines = () => {
      const sc = gsap.getProperty(word, "scaleX") || 1;
      word.style.setProperty("--h2-sw", Math.max(1, 0.012 * fs * sc) / sc + "px");
    };
    // the black's lower edge follows just under TRACE as it rises
    const pad = big * 0.16 + 24;
    const follow = () => {
      lines();
      const b = word.getBoundingClientRect().bottom;
      const p = gsap.getProperty(word, "scaleX") === 1 ? 1 : (s0 - gsap.getProperty(word, "scaleX")) / (s0 - 1);
      const edge = Math.min(innerHeight, b + pad * (1 - p) + 20 * p);
      gsap.set(curtain, { clipPath: `inset(0 0 ${Math.max(0, innerHeight - edge)}px 0)` });
    };
    header.style.setProperty("--h2-ink", "#ffffff");
    gsap.set(word, { transformOrigin: "0 0", x: 0, y: y0, scale: s0 });
    gsap.set(copy, { autoAlpha: 0, y: 24 });
    gsap.set(curtain, { clipPath: "inset(0 0 0px 0)" });
    lines();
    window.__lenis?.stop?.();
    // TRACE first rises into view from under the bottom edge of the black screen
    gsap.set(word, { y: innerHeight - r.top + 8 });
    const T = 1.1;   // everything after the rise waits this long
    const tl = gsap.timeline({ delay: 0.3, onComplete: () => { window.__lenis?.start?.(); ready = true; if (atTop) start(); } })
      .to(word, { y: y0, duration: 1.1, ease: "expo.out" }, 0)
      .add(lockOn, T - 0.2)
      .to(word, { y: 0, scale: 1, duration: 1.6, ease: "expo.inOut", onUpdate: follow }, T + 1.2)
      .to(curtain, { clipPath: "inset(0 0 100% 0)", duration: 0.6, ease: "power3.inOut" }, T + 2.8)
      .to(header, { "--h2-ink": PHASES[0].ink, duration: 0.3, ease: "none" }, T + 2.95)
      .set(curtain, { display: "none" })
      .to(copy, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" }, T + 2.95);

    return () => {
      tl.kill(); stop(); wiping?.kill(); st.kill(); lockOn();
      window.__lenis?.start?.();
      gsap.set([word, copy, curtain, wipe], { clearProps: "all" });
      word.style.removeProperty("--h2-sw"); header.style.removeProperty("--h2-ink");
      items.forEach((el) => { el.style.visibility = ""; });
      root.style.removeProperty("--h2-bg"); root.style.removeProperty("--h2-ink");
    };
  }, []);

  const statement = (withRef) => (
    <div className="h2__copy">
      <p className="h2-rot" ref={withRef ? rotRef : undefined}>
        <span className="h2-rot__lead">{LEAD}</span>
        {withRef && <span className="visually-hidden"> {PHRASES.join(" ").replace(/\./g, ",").replace(/,$/, ".")}</span>}
        <span className="h2-rot__win" aria-hidden="true">
          {PHRASES.map((p) => <span key={p} className="h2-rot__item">{p}</span>)}
        </span>
        <span className="h2-rot__all" aria-hidden="true">{PHRASES[0]}</span>
      </p>
    </div>
  );

  return (
    <>
      <Nav wordRef={wordRef} />
      <section className="h2" id="top" ref={heroRef} aria-label={`TRACE, the portfolio of ${owner.name}`}>
        <h1 className="visually-hidden">TRACE, the portfolio of {owner.name}</h1>
        {statement(true)}
        <div className="h2__wipe" ref={wipeRef} aria-hidden="true">{statement(false)}</div>
        <div className="h2__curtain" ref={curtainRef} aria-hidden="true" />
      </section>
    </>
  );
}
