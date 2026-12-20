import { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { about, projects } from "../data/content.js";
// loaded separately so Three.js never delays the hero sentence
const Lanyard = lazy(() => import("./lanyard/Lanyard.jsx"));
const LiquidDrag = lazy(() => import("./liquid-drag/LiquidDrag.jsx"));
import "./proto.css";

gsap.registerPlugin(ScrollTrigger);

/*
  Redesign prototype (December 2026, branch redesign-prototype): the whole portfolio as one page.
  Only the hero, Projects and About for now (Amma). All black, white type:
    hero (dark)      "Exploring cybersecurity through" stays still; the last word rises and changes
    projects (light) a horizontal carousel with a gentle perspective; each card opens its lab page
    about (dark)     the introduction
  Screenshots keep their own colours. Content comes from src/data, unchanged.
*/

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const LEAD = "Exploring cybersecurity through";
const PHRASES = ["governance.", "identity.", "authentication.", "authorization."];

// Manrope leaves a wide gap between ")" and "."; pull the full stop in
const tidy = (w) => (/\)\.$/.test(w) ? <>{w.slice(0, -1)}<span className="px-kern">.</span></> : w);
// hyphenated words stay on one line (no "Sign-" / "On" break)
const keep = (t) => t.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}{w.includes("-") ? <span className="px-nowrap">{w}</span> : w}</span>);

// words that rise into place from below their own line when the block scrolls into view
function Words({ text, as: Tag = "p", className = "" }) {
  return (
    <Tag className={`${className} px-words`} aria-label={text}>
      {text.replace(/ & /g, "\u00a0&\u00a0").split(" ").map((w, i) => (
        <span key={i}><span className="px-w" aria-hidden="true"><span>{tidy(w)}</span></span>{" "}</span>
      ))}
    </Tag>
  );
}

const usePhone = () => {
  const q = "(max-width: 760px)";
  const [m, set] = useState(() => matchMedia(q).matches);
  useEffect(() => { const l = matchMedia(q); const on = () => set(l.matches); l.addEventListener("change", on); return () => l.removeEventListener("change", on); }, []);
  return m;
};

/* ---------- hero ---------- */
function Hero() {
  const ref = useRef(null);
  const phone = usePhone();
  useEffect(() => {
    const el = ref.current;
    const items = [...el.querySelectorAll(".px-roll__item")];
    if (still()) { gsap.set(items.slice(1), { yPercent: 110 }); return; }
    const ctx = gsap.context(() => {
      gsap.set(items.slice(1), { yPercent: 110 });
      gsap.from(".px-hero__in", { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.09, delay: 0.15 });
    }, el);
    let i = 0, call = null, tl = null;
    const next = () => {
      const k = (i + 1) % items.length;
      tl = gsap.timeline({ onComplete: () => { call = gsap.delayedCall(2.4, next); } })
        .to(items[i], { yPercent: -110, duration: 0.9, ease: "power3.inOut" }, 0)
        .fromTo(items[k], { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "power3.inOut" }, 0.08);
      i = k;
    };
    call = gsap.delayedCall(3, next);
    return () => { call?.kill(); tl?.kill(); ctx.revert(); };
  }, []);
  return (
    <section className="px-sec px-dark px-hero" id="top" ref={ref}>
      {/* experiment: React Bits Lanyard (MIT + Commons Clause), blank white card */}
      <div className="px-lanyard">
        <Suspense fallback={null}><Lanyard cardColor="#ffffff" orientation="portrait" finish="glossy" cornerRadius={0.3} size={phone ? 0.68 : 0.54}
          anchor="right" strapLength={phone ? 0.2 : 0.55} strapColor="#111111" strapWidth={0.65} metal="silver"
          gravity={1} damping={0.6} elasticity={0.5} breeze={0.25} interactive intro /></Suspense>
      </div>
      <h1 className="px-hero__title">
        <span className="visually-hidden">{LEAD} {PHRASES.join(" ")}</span>
        <span className="px-hero__line" aria-hidden="true"><span className="px-hero__in">Exploring cybersecurity</span></span>
        <span className="px-hero__line" aria-hidden="true">
          <span className="px-hero__in">through{" "}
            <span className="px-roll">
              {PHRASES.map((p) => <span key={p} className="px-roll__item">{p}</span>)}
            </span>
          </span>
        </span>
      </h1>
    </section>
  );
}

/* ---------- projects: React Bits Liquid Drag (experiment) ---------- */
// one slide per project: its first screenshot, its name, and a background colour of its own
const SLIDES = projects.map((p, i) => ({
  title: p.name,
  image: url(p.gallery[0].src),
  background: ["#c9d5e6", "#d8d1e5", "#d3dfd0"][i % 3],
  color: "#111111",
  imageScale: [1, 1, 0.78][i % 3], // the Active Directory screenshot is taller, so it is drawn a little smaller
  alt: p.tags.join(", "),
}));

function Projects() {
  const phone = usePhone();
  const [at, setAt] = useState(0);
  const p = projects[at];
  return (
    <section className="px-sec px-dark px-work" id="projects">
      <div className="px-liquid">
        <Suspense fallback={null}>
          <LiquidDrag items={SLIDES} ariaLabel="Projects" onIndexChange={setAt}
            fontFamily="Manrope, sans-serif" fontWeight={500}
            titleSize={phone ? 1 : 0.85} imageSize={phone ? 1.45 : 1.3} />
        </Suspense>
      </div>
      <div className="px-liquid__info">
        <p className="px-card__tags">{p.tags.join(", ")}</p>
        <p className="px-card__year mono">{p.year}</p>
        <a className="px-liquid__open mono" href={`/projects/${p.slug}`}>Open project</a>
      </div>
    </section>
  );
}

/* ---------- about ---------- */
function About() {
  const ref = useRef(null);
  useEffect(() => {
    if (still()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".px-words").forEach((el) => {
        gsap.from(el.querySelectorAll(".px-w > span"), { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.018,
          scrollTrigger: { trigger: el, start: "top 85%" } });
      });
      gsap.utils.toArray(".px-up").forEach((el) => {
        gsap.from(el, { y: 28, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="px-sec px-dark px-about" id="about" ref={ref}>
      <Words as="h2" className="px-statement" text={about[0]} />
      <p className="px-intro px-up">{about[1]}</p>

    </section>
  );
}

export default function Proto() {
  useEffect(() => {
    document.documentElement.classList.add("px-root");
    const fonts = document.fonts?.ready?.then(() => ScrollTrigger.refresh());
    void fonts;
    return () => document.documentElement.classList.remove("px-root");
  }, []);
  return (
    <div className="px">
      <a className="skip-link" href="#projects">Skip to content</a>
      <main>
        <Hero />
        <About />
        <Projects />
      </main>
    </div>
  );
}
