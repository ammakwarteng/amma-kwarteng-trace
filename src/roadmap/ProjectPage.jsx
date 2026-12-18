import { Fragment, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { projects } from "../data/content.js";

// One lab on its own page (/projects/<slug>), laid out like a case study (after amirmohseni.com,
// Amma's reference): the name, one sentence, the quick facts, the screenshots, how it was built,
// what it shows, then the next project.
const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ProjectPage({ p }) {
  const [shot, setShot] = useState(null); // index of the screenshot open large
  const dialogRef = useRef(null);
  const mainRef = useRef(null);
  const list = p.gallery || [];
  // step by step: each step is one thing done, beside its screenshots (labs that have steps)
  const steps = p.steps?.map(([pt, shots]) => ({ text: p.points[pt], shots }));
  const labs = projects.filter((x) => x.slug);
  const next = labs[(labs.indexOf(p) + 1) % labs.length];
  const facts = [["type", p.type], ["year", p.year], ["status", p.status], ["tools", p.tags.join(", ")]];

  useEffect(() => { document.title = `${p.name} · Amma Kwarteng`; }, [p.name]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (shot !== null && !d.open) d.showModal();
    if (shot === null && d.open) d.close();
  }, [shot]);

  useEffect(() => {
    if (shot === null) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") setShot((i) => (i + 1) % list.length);
      if (e.key === "ArrowLeft") setShot((i) => (i - 1 + list.length) % list.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shot, list.length]);

  // the page settles in, then each screenshot reveals as it scrolls into view
  useEffect(() => {
    if (still()) return;
    const ctx = gsap.context(() => {
      // the name rises in word by word from behind its line, like the homepage, then the rest settles
      gsap.from(".lab__title .lab__w > span", { yPercent: 110, duration: 1.0, ease: "power3.out", stagger: 0.05, delay: 0.15 });
      gsap.from(".lab__intro > :not(.lab__title)", { opacity: 0, y: 16, duration: 0.8, ease: "power2.out", stagger: 0.07, delay: 0.5 });
    }, mainRef);
    const figs = [...mainRef.current.querySelectorAll(".lab__shot, .lab__step")];
    gsap.set(figs, { opacity: 0, y: 24 });
    const io = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      gsap.to(target, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" });
    }), { rootMargin: "0px 0px -8% 0px" });
    figs.forEach((f) => io.observe(f));
    return () => { ctx.revert(); io.disconnect(); gsap.set(figs, { clearProps: "all" }); };
  }, []);

  const current = shot !== null && list[shot];

  return (
    <main className="rm rm--lab" id="main" ref={mainRef}>
      <header className="rm-head lab__intro">
        <h1 className="lab__title" aria-label={p.name}>
          {p.name.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="lab__w" aria-hidden="true"><span>{w}</span></span></Fragment>)}
        </h1>
        <p className="lab__lead">{p.summary}</p>
        <dl className="lab__facts">
          {facts.map(([k, v]) => <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </header>

      {steps ? (
        <ol className="lab__steps" aria-label="What I did, step by step">
          {steps.map((st, k) => (
            <li key={k} className={`lab__step ${st.shots.length ? "" : "is-text"}`}>
              <p className="lab__step-text">{st.text}</p>
              {st.shots.length > 0 && (
                <div className={`lab__step-shots ${st.shots.length > 1 ? "is-many" : ""}`}>
                  {st.shots.map((i) => (
                    <figure key={i} className="lab__step-shot">
                      <button type="button" onClick={() => setShot(i)} aria-label={`Open screenshot: ${list[i].caption}`}>
                        <img src={url(list[i].src)} alt="" loading={k < 2 ? "eager" : "lazy"} />
                      </button>
                      <figcaption>{list[i].caption}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      ) : list.length > 0 && (
        <section className="lab__shots" aria-label="Screenshots">
          {list.map((g, i) => (
            <figure key={g.src} className="lab__shot">
              <button type="button" onClick={() => setShot(i)} aria-label={`Open screenshot: ${g.caption}`}>
                <img src={url(g.src)} alt="" loading={i < 2 ? "eager" : "lazy"} />
              </button>
              <figcaption>{g.caption}</figcaption>
            </figure>
          ))}
        </section>
      )}

      {!steps && (
        <section className="lab__done" aria-label="What I did">
          <h2 className="lab__label mono">how I built it</h2>
          <ul className="lab__points">
            {p.points.map((pt) => <li key={pt}>{pt}</li>)}
          </ul>
        </section>
      )}

      {p.next && (
        <section className="lab__why" aria-label="Why it matters">
          <h2 className="lab__label mono">what this shows</h2>
          <p className="lab__statement">{p.next}</p>
        </section>
      )}

      {next && next !== p && (
        <a className="lab__next" href={`/projects/${next.slug}`}>
          <span className="lab__label mono">next project</span>
          <span className="lab__next-name">{next.name} →</span>
        </a>
      )}
      <a className="lab__back mono" href="/projects">← all projects</a>

      <dialog
        ref={dialogRef}
        className="ctf-shot"
        onClose={() => setShot(null)}
        onClick={(e) => { if (e.target === dialogRef.current) setShot(null); }}
      >
        {current && (
          <figure className="ctf-shot__figure">
            <img src={url(current.src)} alt={current.caption} />
            <figcaption>
              <span className="mono">{shot + 1} / {list.length}</span>
              {current.caption}
            </figcaption>
            <div className="ctf-shot__nav">
              {list.length > 1 && <button type="button" className="mono" onClick={() => setShot((i) => (i - 1 + list.length) % list.length)}>previous</button>}
              {list.length > 1 && <button type="button" className="mono" onClick={() => setShot((i) => (i + 1) % list.length)}>next</button>}
              <button type="button" className="mono" onClick={() => setShot(null)}>close</button>
            </div>
          </figure>
        )}
      </dialog>
    </main>
  );
}
