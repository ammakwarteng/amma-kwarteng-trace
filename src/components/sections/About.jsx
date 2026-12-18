import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { about, roadmap, projects, certifications } from "../../data/content.js";
import { owner, communities } from "../../data/site.js";
import IdentityFigure from "./IdentityFigure.jsx";
import "./sections.css";

// the About introduction (all paragraphs, or a range of them): shown beside the portrait at the
// end of the hero transformation (see Hero.jsx)
// The magazine About: the first sentence of the second paragraph as a pull quote, then the
// introduction. Nothing is dropped: the quoted sentence is not repeated, the rest follows.
const [quoteLine, ...restLines] = (about[1] || "").split(/(?<=\.)\s+/);
export function AboutQuote() {
  return <blockquote className="about__quote">“{quoteLine.replace(/\.$/, "")}.”</blockquote>;
}
export function AboutBody() {
  return (
    <div className="about__text">
      <p>{about[0]}</p>
      {restLines.length > 0 && <p>{restLines.join(" ")}</p>}
    </div>
  );
}

// lede: on phones the hero is TRACE alone, and its intro line opens About instead (CSS shows it
// only there, so it never appears twice)
export function AboutText({ from = 0, to, lede = false }) {
  return (
    <div className={`about__text ${from ? "about__text--rest" : ""}`}>
      {about.slice(from, to).map((p, i) => [
        <p key={i}>{p}</p>,
        // after the opening line ("I'm Amma ..."), which keeps its display style
        lede && i === 0 && <p key="lede" className="about__lede">{owner.headline} {owner.subline}</p>,
      ])}
    </div>
  );
}

// the career roadmap, which continues the About section below the hero stage
// Certifications in a roadmap step stand out from the topics beside them (a filled tag).
const CERT = /Lead Auditor|Splunk|Security\+|SC-\d|Okta Certified|CyberArk|CISSP/;

export function Roadmap() {
  // "You are here": the current stage's marker stays empty until the scroll line reaches it
  // (the same reading line the trail uses, 60% down the screen), then slowly flashes green.
  const hereRef = useRef(null);
  const [here, setHere] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const d = hereRef.current;
      if (!d || !d.offsetParent) return setHere(false);
      setHere(d.getBoundingClientRect().top <= innerHeight * 0.6);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    const ro = new ResizeObserver(on);
    if (hereRef.current?.parentElement) ro.observe(hereRef.current.closest(".road") || document.body);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  // the phase Amma is in starts open; the rest start closed
  const [open, setOpen] = useState(() => new Set(roadmap.filter((r) => r.now).map((r) => r.phase)));
  const toggle = (phase) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(phase) ? next.delete(phase) : next.add(phase);
      return next;
    });

  return (
      <div className="road" aria-label="Career roadmap">
        <p className="road__label mono">roadmap</p>
        <ol className="road__list" style={{ "--steps": roadmap.length }}>
          {roadmap.map((r, i) => {
            const isOpen = open.has(r.phase);
            const panelId = `road-panel-${i}`;
            return (
              <li key={r.phase} className={`road__step ${r.past ? "is-past" : ""} ${r.now ? "is-now" : ""} ${r.now && here ? "is-here" : ""} ${isOpen ? "is-open" : ""}`}>
                <span className="road__dot" aria-hidden="true" ref={r.now ? hereRef : undefined} />
                <button
                  type="button"
                  className="road__toggle"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(r.phase)}
                >
                  <span className="road__head">
                    <span className="mono road__no">{String(i + 1).padStart(2, "0")}</span>
                    <span className="road__when mono">{r.now ? "you are here" : r.when}</span>
                  </span>
                  <span className="road__phase">{r.phase}</span>
                  <span className="road__icon" aria-hidden="true" />
                </button>
                <div className="road__panel" id={panelId} role="region" aria-label={r.phase}>
                  <div className="road__panel-inner">
                    <p className="road__goal">{r.goal}</p>
                    <ul className="road__items">
                      {r.items.map((it) => <li key={it} className={CERT.test(it) ? "is-cert" : undefined}>{it}</li>)}
                    </ul>
                    {r.page !== false && <a className="road__more mono" href={`/roadmap/${r.phase.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>open the full {r.phase} roadmap</a>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
  );
}

/*
  The About section's body: the introduction and the roadmap. On large screens they sit side by
  side on a 12-column editorial grid (introduction left, roadmap as an index on the right). Each
  time About opens, a short, restrained reveal plays: the rule under the heading draws left to
  right, the introduction rises in, and the roadmap rows follow one by one, each row's rule
  drawing across and its square marker lighting briefly. Phones keep their stacked layout and no
  reveal; reduced motion shows everything at once.
*/
const WIDE = "(min-width: 1024px)";
export function AboutSection() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    const sec = root?.closest(".trail__sec");
    if (!sec) return;
    let tl = null, wasOpen = sec.classList.contains("is-open");
    const play = () => {
      if (!matchMedia(WIDE).matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      tl?.progress(1).kill();
      const steps = [...root.querySelectorAll(".road__step")];
      tl = gsap.timeline({ defaults: { ease: "power2.out" }, onComplete: () => gsap.set(steps, { clearProps: "--rule" }) });
      tl.fromTo(root, { "--rule": 0 }, { "--rule": 1, duration: 0.7, ease: "power2.inOut", clearProps: "--rule" }, 0.1)
        .from(root.querySelectorAll(".about__text p"), { y: 18, opacity: 0, duration: 0.7, stagger: 0.1, clearProps: "transform,opacity" }, 0.2)
        .from(root.querySelector(".road__label"), { opacity: 0, duration: 0.5, clearProps: "opacity" }, 0.35);
      steps.forEach((st, i) => {
        const at = 0.45 + i * 0.09;
        tl.fromTo(st, { "--rule": 0 }, { "--rule": 1, duration: 0.6, ease: "power2.inOut" }, at)
          .from(st.querySelector(".road__toggle"), { y: 10, opacity: 0, duration: 0.5, clearProps: "transform,opacity" }, at + 0.05)
          .call(() => st.classList.add("is-lit"), null, at + 0.2)
          .call(() => st.classList.remove("is-lit"), null, at + 0.75);
      });
    };
    const mo = new MutationObserver(() => {
      const isOpen = sec.classList.contains("is-open");
      if (isOpen && !wasOpen) play();
      wasOpen = isOpen;
    });
    mo.observe(sec, { attributes: true, attributeFilter: ["class"] });
    return () => { mo.disconnect(); tl?.kill(); root.querySelectorAll(".road__step").forEach((s) => s.classList.remove("is-lit")); };
  }, []);
  return (
    <div className="about about--rows" ref={ref}>
      {/* roadmap hidden for now (Amma's request): <Roadmap /> */}
      <AboutRow label="info"><AboutText lede /></AboutRow>
      <AboutRow label="focus"><IdentityFigure /></AboutRow>
      <AboutRow label="labs">
        <ul className="arow__list">
          {projects.map((p) => <li key={p.name}><a href="#projects">{p.name}</a></li>)}
        </ul>
      </AboutRow>
      <AboutRow label="certifications" id="certifications">
        <ul className="arow__list">
          {certifications.map((c) => (
            <li key={c.name}>
              <span className="arow__item">{c.verify ? <a href={c.verify} target="_blank" rel="noopener noreferrer">{c.name}</a> : c.name}</span>
              <span className="arow__sub mono">{c.issuer} · {CERT_LABEL[c.status]}</span>
            </li>
          ))}
        </ul>
      </AboutRow>
      <AboutRow label="community" id="community">
        <ul className="arow__list">
          {communities.map((c) => (
            <li key={c.name}><a href={c.url} target="_blank" rel="noopener noreferrer">{c.name}{c.short ? ` (${c.short})` : ""}</a></li>
          ))}
        </ul>
      </AboutRow>
    </div>
  );
}

// About is set as rows: a small label on the left, its content on the right, a fine line between
const CERT_LABEL = { studying: "currently studying", next: "next goal", planned: "planned", earned: "earned" };
function AboutRow({ label, id, children }) {
  return (
    <section className="arow" id={id} aria-label={label}>
      <h3 className="arow__label mono">{label}</h3>
      <div className="arow__body">{children}</div>
    </section>
  );
}
