import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, certifications, roadmap } from "../../../../src/data/content.js";
import { communities, email, links } from "../../../../src/data/site.js";
import { Gallery, StoryView, STORY } from "./Story.jsx";
import "./interior.css";

gsap.registerPlugin(ScrollTrigger);

/*
  The interior (December 2026, one system after brandon.wtf, the reference Amma chose): a fixed menu on the left
  (on a phone, a bar with a menu), then every section built the same way: a heading row, then its content as
  screenshot plates or as rows between fine rules. Two fonts with fixed jobs (Plus Jakarta Sans for names and
  reading text, JetBrains Mono for labels and the large statements), one background, one accent (dusty rose:
  whatever is current, granted or earned). All words are Amma's existing content (src/data).
*/
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const BASE = import.meta.env.BASE_URL;
const SITE = "https://ammakwarteng.com";
const NAV = [["work", "Projects"], ["earned", "Certifications"], ["together", "Community"], ["contact", "Contact"]];

function Headline({ children, className = "" }) {
  return <h2 className={`ix-head display-headline ${className}`} data-rise>{children}</h2>;
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
);
const Out = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
);

/* The section headings (Amma, December 2026): each heading's own words, set large in two weights, the first in
   off-white, the second lighter and in dusty rose, like "Identity in practice."; the lines rise from their masks
   as they come into view. */
function EdHead({ lines, v = "" }) {
  return (
    <div className={`ix-edw ${v ? `ix-edw--${v}` : ""}`}>
      <h2 className="ix-ed" data-ed>
        {lines.map(([text, kind], i) => <span key={i} className={`ix-ed__line ix-ed__${kind}`}><span>{text}</span></span>)}
      </h2>
    </div>
  );
}

/* The opening of "Identity in practice." (Amma, December 2026): the heading set large and off-centre, "Identity" on the
   left in the heavy weight, "in practice." in the light weight hung from its right. Its lines rise from their masks
   as the interior arrives (once; still with reduced motion). The gallery of labs follows (Story.jsx). */
function WorkOpening() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const lines = root.current.querySelectorAll(".ix-wo__line > span");
    gsap.set(lines, { yPercent: 135 }); // fully below the mask, its descender room included
    let done = false;
    const play = () => { if (done) return; done = true; gsap.to(lines, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.12, delay: 0.15 }); };
    addEventListener("interior:arrive", play);
    return () => removeEventListener("interior:arrive", play);
  }, []);
  return (
    <div ref={root} className="ix-wo">
      <h2 className="ix-wo__title">
        <span className="ix-wo__line ix-wo__l1"><span>Identity</span></span>
        <span className="ix-wo__line ix-wo__l2"><span>in practice.</span></span>
      </h2>
    </div>
  );
}

/* Earned. Always learning. What is earned, set large; then what is still being learned: the training already
   done (the courses on the IAM Analyst roadmap) and the certifications that come next. */
const TRAINING = roadmap.flatMap((r) => r.courses || []).map((c) => ({
  name: c.name, by: c.provider,
  status: c.courses ? (c.courses.every((k) => k.status === "complete") ? "complete" : "in progress") : c.status,
}));
function Credentials() {
  const earned = certifications.filter((c) => c.status === "earned"), next = certifications.filter((c) => c.status !== "earned");
  return (
    <>
      <EdHead lines={[["Earned.", "a"], ["Always learning.", "b"]]} v="earned" />
      <ul className="ix-earned">
        {earned.map((c) => (
          <li key={c.name} data-rise>
            <span className="ix-earned__code">{c.code}</span>
            <span className="ix-earned__name">{c.name} · {c.issuer}</span>
            {c.verify && <a className="ix-earned__verify mono-meta" href={c.verify} target="_blank" rel="noopener noreferrer">verify <Out /></a>}
          </li>
        ))}
      </ul>
      <div className="ix-learning">
        <ul>
          {TRAINING.map((t) => (
            <li key={t.name} data-rise>
              <span className="ix-learning__name">{t.name}</span>
              <span className="ix-learning__by">{t.by}</span>
              <span className="ix-learning__st mono-meta">{t.status}</span>
            </li>
          ))}
        </ul>
        <ul>
          {next.map((c) => (
            <li key={c.name} data-rise>
              <span className="ix-learning__name">{c.code}</span>
              <span className="ix-learning__by">{c.name} · {c.issuer}</span>
              <span className="ix-learning__st mono-meta">next</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/* Who has access? A joiner, mover and leaver, worked through on one identity (the people and groups of
   Amma's Active Directory lab: lab.ammakwarteng.com, departments as OUs, a security group per department). */
const STEPS = {
  joiner: {
    label: "Joiner", ou: "_Company / Finance", status: "Active",
    note: "Onboarded in Finance, required to change the password at first logon.",
    access: [["Sign-in", "granted"], ["Finance-Staff", "granted"], ["Sales-Staff", "none"]],
  },
  mover: {
    label: "Mover", ou: "_Company / Sales", status: "Active",
    note: "Moved to Sales: Finance access removed, Sales access granted.",
    access: [["Sign-in", "kept"], ["Finance-Staff", "removed"], ["Sales-Staff", "granted"]],
  },
  leaver: {
    label: "Leaver", ou: "_Disabled Users", status: "Disabled",
    note: "Disabled, group access removed, moved to _Disabled Users.",
    access: [["Sign-in", "removed"], ["Finance-Staff", "none"], ["Sales-Staff", "removed"]],
  },
};
// the coil on the card: Amma's NFC coil drawing (concentric rounded windings and the stepped centre trace)
const COIL = [[17.7, 20.5, 24.8, 28.9, 2.5], [14.2, 16.2, 31.8, 37.4, 3], [10.6, 12.0, 39.0, 45.8, 3.5], [7.0, 7.7, 46.2, 54.3, 4], [3.5, 3.7, 53.2, 62.3, 4.5]];
// a status or a line of text that changes slides out upward and the new one rises in, inside its own mask
function Swap({ value, className = "" }) {
  const el = useRef(null), prev = useRef(value);
  useLayoutEffect(() => {
    if (prev.current === value) return;
    prev.current = value;
    if (reduced()) return;
    gsap.fromTo(el.current, { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "power3.out" });
  }, [value]);
  return <span className={`ix-swap ${className}`}><span ref={el} className="ix-swap__in">{value}</span></span>;
}
// each winding as a path (so a light can travel along it), starting at the top centre
const ring = ([x, y, w, h, r]) => `M${x + w / 2} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
const COIL_D = [...COIL.map(ring), "M30 20.5 V38.3 H37.2 V52.2"];
/* the card answers each step through its coil: Joiner, the windings light softly as the account becomes active;
   Mover, one light runs through them as the access changes; Leaver, the light drains away and the card dulls */
function useCoil(svg, step) {
  const first = useRef(true);
  useLayoutEffect(() => {
    const lit = svg.current.querySelector(".ix-coil__lit");
    const runs = svg.current.querySelectorAll(".ix-coil__run path");
    const on = step !== "leaver";
    if (reduced()) { gsap.set(lit, { opacity: on ? 0.55 : 0 }); return; }
    if (first.current) {
      first.current = false;
      gsap.set(lit, { opacity: 0 });
      const st = ScrollTrigger.create({ trigger: svg.current, scroller: ".interior", start: "top 75%", once: true,
        onEnter: () => gsap.to(lit, { opacity: 0.55, duration: 1.8, ease: "power2.inOut" }) });
      return () => st.kill();
    }
    gsap.killTweensOf([lit, ...runs]);
    if (step === "leaver") { gsap.to(lit, { opacity: 0, duration: 2, ease: "power2.inOut" }); return; }
    gsap.to(lit, { opacity: 0.55, duration: 1.4, ease: "power2.inOut" });
    if (step === "mover") {
      gsap.fromTo(runs, { strokeDashoffset: 22, opacity: 1 }, { strokeDashoffset: -100, duration: 1.3, ease: "power1.inOut", stagger: 0.09,
        onComplete: () => gsap.set(runs, { opacity: 0 }) });
    }
  }, [step]);
}
function Access() {
  const [step, setStep] = useState("joiner");
  const coil = useRef(null);
  useCoil(coil, step);
  // a soft dusty rose light passes once across each row whose access actually changed
  const rows = useRef(null), was = useRef(null);
  useLayoutEffect(() => {
    const now = Object.fromEntries(STEPS[step].access);
    const before = was.current;
    was.current = now;
    if (!before || reduced()) return;
    rows.current.querySelectorAll("li").forEach((li) => {
      if (before[li.dataset.group] === now[li.dataset.group]) return;
      gsap.fromTo(li.querySelector(".ix-access__sweep"), { xPercent: -100, opacity: 1 }, { xPercent: 100, duration: 1.1, ease: "power2.inOut", onComplete() { gsap.set(this.targets(), { opacity: 0 }); } });
    });
  }, [step]);
  const s = STEPS[step];
  const groups = STEPS.joiner.access.map(([g]) => g);
  const state = Object.fromEntries(s.access);
  const off = s.status === "Disabled";
  return (
    <div className="ix-access" data-rise>
      <div className={`ix-card ${off ? "is-off" : ""}`} aria-label={`Kofi Asante: ${s.ou}, ${s.status}`}>
        <span className="ix-card__slot" aria-hidden="true" />
        <svg ref={coil} className="ix-card__coil" viewBox="0 0 60 68" aria-hidden="true">
          {["ink", "lit"].map((k) => (
            <g key={k} className={`ix-coil__${k}`}>{COIL_D.map((d, i) => <path key={i} d={d} className={i === 5 ? "is-trace" : ""} />)}</g>
          ))}
          <g className="ix-coil__run">{COIL_D.map((d, i) => <path key={i} d={d} pathLength="100" />)}</g>
        </svg>
        <div className="ix-card__id">
          <p className="ix-card__name display-headline">Kofi Asante</p>
          <p className="ix-card__line mono-meta"><Swap value={s.ou} /></p>
          <p className="ix-card__line mono-meta">lab.ammakwarteng.com</p>
          <p className="ix-card__status mono-meta"><i className={off ? "is-off" : "is-on"} aria-hidden="true" /><Swap value={s.status} /></p>
        </div>
      </div>
      <div className="ix-access__side">
        <div className="ix-access__steps" role="tablist" aria-label="Identity lifecycle">
          {Object.entries(STEPS).map(([k, v]) => (
            <button key={k} type="button" role="tab" aria-selected={step === k} className={step === k ? "is-on" : ""} onClick={() => setStep(k)}>{v.label}</button>
          ))}
        </div>
        <ul ref={rows} className="ix-access__groups" role="tabpanel" aria-live="polite">
          {groups.map((g) => {
            const st = state[g];
            return (
              <li key={g} data-group={g} className={`is-${st}`}>
                <i className="ix-access__sweep" aria-hidden="true" />
                <span className="ix-access__g">{g}<i className="ix-access__strike" aria-hidden="true" /></span>
                <span className="mono-meta ix-access__st"><i aria-hidden="true" /><span>{st === "none" ? "no access" : st}</span></span>
              </li>
            );
          })}
        </ul>
        <p className="ix-access__note"><Swap value={s.note} /></p>
      </div>
    </div>
  );
}

function EmailLink() {
  const [address, setAddress] = useState("");
  useEffect(() => setAddress(`${email.user}@${email.domain}`), []);
  return address ? <a href={`mailto:${address}`}>Email</a> : null;
}

export default function Interior() {
  const scroller = useRef(null);

  // a lab's view opens over the page; the page and the gallery stay exactly where they were underneath. The
  // browser's Back closes it too, and focus returns to the preview that opened it.
  const [view, setView] = useState(null);
  const opener = useRef(null);
  const open = (slug, from) => { opener.current = from; setView(slug); history.pushState({ ixView: slug }, "", `#${slug}`); };
  const shut = useCallback(() => { if (history.state?.ixView) history.back(); else setView(null); }, []);
  useEffect(() => {
    const onPop = () => setView(history.state?.ixView || null);
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => { if (!view) opener.current?.focus({ preventScroll: true }); }, [view]);

  // content rises into place as it enters; positions are measured again whenever the interior arrives (it
  // is scaled while it travels in)
  useEffect(() => {
    const sc = scroller.current;
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("interior:arrive", refresh);
    if (reduced()) return () => removeEventListener("interior:arrive", refresh);
    const heads = gsap.utils.toArray(sc.querySelectorAll("[data-ed]")).map((h) => {
      const lines = h.querySelectorAll(".ix-ed__line > span");
      gsap.set(lines, { yPercent: 135 });
      return gsap.to(lines, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.12,
        scrollTrigger: { trigger: h, scroller: sc, start: "top 85%", once: true } });
    });
    const items = gsap.utils.toArray(sc.querySelectorAll("[data-rise]"));
    const tws = items.map((el) => gsap.fromTo(el, { y: 56, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: el, scroller: sc, start: "top 90%", once: true },
    }));
    return () => { removeEventListener("interior:arrive", refresh); [...heads, ...tws].forEach((t) => { t.scrollTrigger?.kill(); t.kill(); }); };
  }, []);

  // the menu: which section is in view, and a glide to each
  const [here, setHere] = useState("work");
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const sc = scroller.current;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setHere(e.target.dataset.nav)),
      { root: sc, rootMargin: "-35% 0px -60% 0px" });
    sc.querySelectorAll("[data-nav]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const go = (id) => {
    const sc = scroller.current, el = sc.querySelector(`[data-nav="${id}"]`);
    setMenu(false);
    if (el) sc.scrollTo({ top: el.offsetTop - (innerWidth < 1000 ? 64 : 0), behavior: reduced() ? "auto" : "smooth" });
  };
  const nav = (
    <ol className="ix-nav">
      {NAV.map(([id, label]) => (
        <li key={id}><button type="button" className={here === id ? "is-on" : ""} aria-current={here === id ? "true" : undefined} onClick={() => go(id)}>
          {label}
        </button></li>
      ))}
    </ol>
  );
  const contact = (
    <ul className="ix-contact mono-meta">
      {links.map((l) => <li key={l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
      <li><EmailLink /></li>
    </ul>
  );

  return (
    <>
    <div ref={scroller} className="interior">
      <div className="ix-shell">
        <aside className="ix-side">
          <nav aria-label="Sections">{nav}</nav>
          <div className="ix-side__foot">{contact}</div>
        </aside>
        <div className="ix-bar">
          <button type="button" className="ix-bar__menu mono-meta" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>{menu ? "close" : "menu"}</button>
          {menu && <nav className="ix-bar__nav" aria-label="Sections">{nav}</nav>}
        </div>

        <main className="ix-main">
          <section className="ix" data-nav="work" aria-label="Identity in practice.">
            <span className="ix-light ix-light--work" aria-hidden="true" />
            <WorkOpening />
            <Gallery onOpen={open} hold={!!view} />
          </section>

          <section className="ix" data-nav="earned" aria-label="Earned. Always learning.">
            <span className="ix-light ix-light--earned" aria-hidden="true" />
            <Credentials />
          </section>

          <section className="ix" data-nav="together" aria-label="Better together.">
            <span className="ix-light ix-light--together" aria-hidden="true" />
            <EdHead lines={[["Better", "a"], ["together.", "b"]]} v="together" />
            <ul className="ix-together">
              {communities.map((c) => (
                <li key={c.name} data-rise>
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="ix-together__name">{c.name}{c.short ? ` (${c.short})` : ""} <Out /></a>
                  <p className="ix-together__about">{c.about}</p>
                </li>
              ))}
            </ul>
          </section>

          <footer className="ix-foot" data-nav="contact">
            {contact}
            <p className="mono-meta">© Amma Kwarteng, 2026</p>
          </footer>
        </main>
      </div>
    </div>
    {view && STORY[view] && <StoryView key={view} slug={view} from={opener.current} onClose={shut} />}
    </>
  );
}
