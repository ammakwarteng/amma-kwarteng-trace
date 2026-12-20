import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { about, roadmap, certifications, skills, projects } from "../data/content.js";
import { owner, email, links, communities } from "../data/site.js";
import { unlock } from "../components/sections/Resume.jsx";
import { track } from "../track.js";
import { leaveTrace } from "../trace.js";
import { slugOf } from "../roadmap/data.js";
import "./proto.css";

gsap.registerPlugin(ScrollTrigger);

/*
  Redesign prototype (December 2026, branch redesign-prototype): the whole portfolio as one page.
  Black and white only, the sections alternating dark and light:
    hero (dark)      "Exploring cybersecurity through" stays still; the last word rises and changes
    projects (light) a horizontal carousel with a gentle perspective; each card opens its lab page
    about (dark)     the introduction, the journey (roadmap), certifications, skills and communities
    contact (light)  email, links and the resume behind its access code
  Screenshots keep their own colours. Content comes from src/data, unchanged.
*/

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const LEAD = "Exploring cybersecurity through";
const PHRASES = ["governance.", "identity.", "authentication.", "authorization."];

// words that rise into place from below their own line when the block scrolls into view
function Words({ text, as: Tag = "p", className = "" }) {
  return (
    <Tag className={`${className} px-words`} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i}><span className="px-w" aria-hidden="true"><span>{w}</span></span>{" "}</span>
      ))}
    </Tag>
  );
}

function Mark() {
  return (
    <svg className="px-mark" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="9" />
      <path d="M16 3v7M16 22v7M3 16h7M22 16h7" />
      <path d="M4 9V4h5M23 4h5v5M28 23v5h-5M9 28H4v-5" />
    </svg>
  );
}

function Nav() {
  return (
    <header className="px-nav">
      <a href="#top" className="px-nav__mark" aria-label={`${owner.name}, home`}><Mark /></a>
      <nav aria-label="Main">
        <a href="#projects">Projects</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}

/* ---------- hero ---------- */
function Hero() {
  const ref = useRef(null);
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

/* ---------- projects: the carousel ---------- */
function Projects() {
  const railRef = useRef(null);
  const barRef = useRef(null);
  useEffect(() => {
    const rail = railRef.current;
    const cards = [...rail.querySelectorAll(".px-card")];
    let raf = 0, last = rail.scrollLeft, vel = 0;
    // each card turns a little toward the centre and settles flat as it reaches it;
    // moving the carousel adds a slight lean in the direction of travel
    const paint = () => {
      raf = 0;
      const r = rail.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      const dx = rail.scrollLeft - last; last = rail.scrollLeft;
      vel += (dx - vel) * 0.2;
      const lean = still() ? 0 : gsap.utils.clamp(-6, 6, vel * 0.25);
      cards.forEach((c) => {
        const b = c.getBoundingClientRect();
        const d = gsap.utils.clamp(-1.4, 1.4, (b.left + b.width / 2 - mid) / r.width);
        const rot = still() ? 0 : -d * 12 + lean;
        const s = still() ? 1 : 1 - Math.min(Math.abs(d), 1) * 0.07;
        c.style.transform = `perspective(1600px) rotateY(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      });
      const max = rail.scrollWidth - rail.clientWidth;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? (0.25 + 0.75 * rail.scrollLeft / max).toFixed(3) : 1})`;
      if (Math.abs(vel) > 0.05) raf = requestAnimationFrame(paint);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    rail.addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);

    // with a mouse the carousel can be dragged; it settles on the nearest project
    let start = null, moved = false;
    const snapTo = () => {
      const r = rail.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(rail).paddingLeft);
      const best = cards.reduce((a, c) => {
        const off = c.getBoundingClientRect().left - r.left - pad;
        return Math.abs(off) < Math.abs(a) ? off : a;
      }, Infinity);
      gsap.to(rail, { scrollLeft: rail.scrollLeft + best, duration: still() ? 0 : 0.9, ease: "power3.out",
        onUpdate: on, onComplete: () => rail.classList.remove("is-dragging") });
    };
    const down = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      gsap.killTweensOf(rail);
      start = { x: e.clientX, left: rail.scrollLeft, t: performance.now() }; moved = false;
    };
    const move = (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; rail.classList.add("is-dragging"); }
      rail.scrollLeft = start.left - dx;
    };
    const up = (e) => {
      if (!start) return;
      if (moved) {
        // a quick flick carries on a little before settling
        const dx = e.clientX - start.x, dt = Math.max(16, performance.now() - start.t);
        rail.scrollLeft -= gsap.utils.clamp(-400, 400, (dx / dt) * 120);
        snapTo();
      }
      start = null;
    };
    const click = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    rail.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    rail.addEventListener("click", click, true);
    rail.addEventListener("dragstart", (e) => e.preventDefault());

    // the cards rise into place the first time the section comes into view
    const ctx = gsap.context(() => {
      if (still()) return;
      gsap.from(cards.map((c) => c.querySelector(".px-card__img")), { clipPath: "inset(100% 0 0 0)", duration: 1.3, ease: "power4.inOut", stagger: 0.12,
        scrollTrigger: { trigger: rail, start: "top 80%" } });
      gsap.from(cards.map((c) => c.querySelector(".px-card__txt")), { y: 24, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.5,
        scrollTrigger: { trigger: rail, start: "top 80%" } });
    }, rail);

    return () => {
      cancelAnimationFrame(raf); ctx.revert();
      rail.removeEventListener("scroll", on); removeEventListener("resize", on);
      rail.removeEventListener("pointerdown", down); removeEventListener("pointermove", move);
      removeEventListener("pointerup", up); rail.removeEventListener("click", click, true);
    };
  }, []);

  // opening a lab: its picture grows from the card to fill the screen, then the lab's page opens
  const open = (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || still()) return;
    const img = e.currentTarget.querySelector(".px-card__img img");
    const r = img?.getBoundingClientRect();
    if (!r?.width) return;
    e.preventDefault();
    const href = e.currentTarget.href;
    const cover = document.createElement("div");
    cover.className = "px-cover";
    cover.innerHTML = `<img src="${img.currentSrc || img.src}" alt="">`;
    Object.assign(cover.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px` });
    document.body.appendChild(cover);
    gsap.timeline({ onComplete: () => { location.href = href; } })
      .to(cover, { top: 0, left: 0, width: "100vw", height: "100vh", duration: 0.9, ease: "power4.inOut" })
      .to(cover, { backgroundColor: "#0a0a0a", duration: 0.01 }, 0.5)
      .to(cover.firstChild, { opacity: 0, duration: 0.35, ease: "power1.in" }, "-=0.15");
  };
  useEffect(() => {
    const clear = () => document.querySelectorAll(".px-cover").forEach((c) => c.remove());
    addEventListener("pageshow", clear);
    return () => removeEventListener("pageshow", clear);
  }, []);

  return (
    <section className="px-sec px-light px-work" id="projects">
      <div className="px-head">
        <p className="px-label mono">Projects</p>
        <p className="px-label mono">{String(projects.length).padStart(2, "0")}</p>
      </div>
      <div className="px-rail" ref={railRef} aria-label="Projects">
        {projects.map((p) => (
          <a key={p.slug} className="px-card" href={`/projects/${p.slug}`} onClick={open}>
            <div className="px-card__img">
              <img src={url(p.gallery[0].src)} alt="" width="1120" height="630" draggable="false" />
            </div>
            <div className="px-card__txt">
              <h3 className="px-card__name">{p.name}</h3>
              <p className="px-card__year mono">{p.year}</p>
              <p className="px-card__tags">{p.tags.join(", ")}</p>
            </div>
          </a>
        ))}
      </div>
      <div className="px-progress" aria-hidden="true"><span ref={barRef} /></div>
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
      gsap.utils.toArray(".px-rule").forEach((el) => {
        gsap.from(el, { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 92%" } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const earned = certifications.filter((c) => c.status === "earned");
  const next = certifications.filter((c) => c.status !== "earned");

  return (
    <section className="px-sec px-dark px-about" id="about" ref={ref}>
      <div className="px-head">
        <p className="px-label mono">About</p>
      </div>
      <Words as="h2" className="px-statement" text={about[0]} />
      <p className="px-intro px-up">{about[1]}</p>

      <div className="px-block">
        <p className="px-label mono px-block__label">Journey</p>
        <ol className="px-journey">
          {roadmap.map((r) => {
            const page = r.page !== false;
            const Row = page ? "a" : "div";
            return (
              <li key={r.phase} className={`px-step px-up ${r.now ? "is-now" : ""} ${r.past ? "is-past" : ""}`}>
                <span className="px-rule" aria-hidden="true" />
                <Row className="px-step__row" {...(page ? { href: `/roadmap/${slugOf(r.phase)}` } : {})}>
                  <span className="px-step__when mono">{r.now && <i className="px-dot" aria-hidden="true" />}{r.when}</span>
                  <span className="px-step__name">{r.phase}</span>
                  <span className="px-step__goal">{r.goal}</span>
                </Row>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="px-block">
        <p className="px-label mono px-block__label">Certifications</p>
        <ul className="px-certs">
          {earned.map((c) => (
            <li key={c.name} className="px-cert px-up">
              <span className="px-rule" aria-hidden="true" />
              <span className="px-cert__name">{c.name}</span>
              <span className="px-cert__meta mono">{c.issuer}</span>
              <span className="px-cert__act mono">
                {c.verify ? <a href={c.verify} target="_blank" rel="noopener noreferrer">Verify</a> : "Earned"}
              </span>
            </li>
          ))}
          {next.map((c) => (
            <li key={c.name} className="px-cert px-up is-next">
              <span className="px-rule" aria-hidden="true" />
              <span className="px-cert__name">{c.name}</span>
              <span className="px-cert__meta mono">{c.issuer}</span>
              <span className="px-cert__act mono">Next</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="px-block">
        <p className="px-label mono px-block__label">Skills</p>
        <div className="px-skills">
          {skills.map((g) => (
            <div key={g.group} className="px-skill px-up">
              <h3 className="px-skill__group">{g.group}</h3>
              <ul>{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>

      <div className="px-block">
        <p className="px-label mono px-block__label">Community</p>
        <ul className="px-community">
          {communities.map((c) => (
            <li key={c.name} className="px-up">
              <a href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- contact and resume ---------- */
function Contact() {
  const [address, setAddress] = useState("");  // assembled in the browser, never written out in the page
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState("");
  const [state, setState] = useState("locked"); // locked | checking | denied | unavailable | granted
  const [pdf, setPdf] = useState("");
  const ref = useRef(null);
  useEffect(() => { setAddress(`${email.user}@${email.domain}`); }, []);
  useEffect(() => () => pdf && URL.revokeObjectURL(pdf), [pdf]);
  useEffect(() => {
    if (still()) return;
    const ctx = gsap.context(() => {
      gsap.from(".px-close__big > span > span", { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.08,
        scrollTrigger: { trigger: ".px-close__big", start: "top 85%" } });
      gsap.utils.toArray(".px-up").forEach((el) => {
        gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(address); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!code.trim() || state === "checking") return;
    setState("checking");
    try {
      setPdf(await unlock(code.trim()));
      setState("granted");
      leaveTrace("authz.resume_unlock", "encrypted resume decrypted with an employer code", "granted");
      track("resume-unlocked", "Resume unlocked with the access code");
      setCode("");
    } catch (err) {
      setState(err.message === "unavailable" ? "unavailable" : "denied");
      if (err.message !== "unavailable") {
        leaveTrace("authn.code_attempt", "resume access code rejected", "denied");
        track("resume-wrong-code", "Resume: wrong code entered");
      }
    }
  };
  const msg = { denied: "That code isn't valid.", unavailable: "The resume couldn't be loaded. Please try again later." }[state];

  return (
    <section className="px-sec px-light px-close" id="contact" ref={ref}>
      <div className="px-head">
        <p className="px-label mono">Contact</p>
      </div>
      <p className="px-close__big">
        <span><span>{owner.headline}</span></span>{" "}
        <span><span>{owner.subline}</span></span>
      </p>

      <div className="px-close__grid">
        <div className="px-close__col px-up">
          <p className="px-label mono">Email</p>
          {address && (
            <p className="px-close__mail">
              <a href={`mailto:${address}`}>{address}</a>
              <button type="button" className="px-btn mono" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy"}</button>
            </p>
          )}
          <p className="px-label mono">Elsewhere</p>
          <ul className="px-close__links">
            {links.map((l) => <li key={l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
          </ul>
        </div>

        <div className="px-close__col px-up">
          <p className="px-label mono">Resume</p>
          {state === "granted" ? (
            <p className="px-close__row">
              <a className="px-btn mono" href={pdf} target="_blank" rel="noopener">View resume</a>
              <a className="px-btn mono" href={pdf} download="Amma-Kwarteng-Resume.pdf">Download PDF</a>
            </p>
          ) : (
            <>
              <form className="px-code" onSubmit={submit}>
                <label className="visually-hidden" htmlFor="px-code">Access code</label>
                <input id="px-code" type="password" autoComplete="off" autoCapitalize="none" spellCheck="false"
                  placeholder="Access code" value={code} aria-describedby="px-code-msg" aria-invalid={state === "denied"}
                  onChange={(e) => { setCode(e.target.value); if (state === "denied") setState("locked"); }} />
                <button className="px-btn mono" type="submit" disabled={!code.trim() || state === "checking"}>Unlock</button>
              </form>
              <p id="px-code-msg" className="px-code__msg" role="status" aria-live="polite">{msg || ""}</p>
              {address && <a className="px-btn mono" href={`mailto:${address}?subject=${encodeURIComponent("Resume access request")}`}>Request access</a>}
            </>
          )}
        </div>
      </div>

      <footer className="px-foot mono">
        <span>© {new Date().getFullYear()} {owner.name}</span>
        <nav aria-label="More">
          <a href="/roadmap/iam-analyst">Roadmap</a>
          <a href="/ctf">CTF Log</a>
          <a href="/school">Coursework</a>
          <a href="#top">Back to top</a>
        </nav>
      </footer>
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
      <Nav />
      <main>
        <Hero />
        <Projects />
        <About />
        <Contact />
      </main>
    </div>
  );
}
