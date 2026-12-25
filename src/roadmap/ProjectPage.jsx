import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

// One lab on its own page (/projects/<slug>): the summary, every screenshot at full size with its
// caption, then what was done and why it matters. The portfolio shows only a short card for each.
const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// which screenshots belong to which step (screenshot numbers, counted from 1, per step in order), so each
// step shows its own screenshots beside it instead of one long run of images (Amma, December 2026)
const STEP_SHOTS = {
  "entra-id-mfa-lab": [[], [1, 2, 3, 4, 5], [6, 7, 8], [9], [10, 11], [12, 13, 14, 15], [16, 17, 18, 19, 20, 21, 22, 23, 24], [25, 26], [27, 28], []],
  "okta-mfa-lab": [[4], [5, 6], [7], [8], [9, 10], [11], [], [12], [13, 1, 2, 3], []],
  "keycloak-sso-lab": [[], [4], [5], [6], [7, 8], [9], [3], [10, 11], [], [12], [], [], [2, 1]],
  "active-directory-lab": [[1], [2], [3], [4], [5, 6, 7], [8], [9, 10, 11], [12, 13], [14, 15]],
};

export default function ProjectPage({ p }) {
  const [shot, setShot] = useState(null); // index of the screenshot open large
  const dialogRef = useRef(null);
  const mainRef = useRef(null);
  const list = p.gallery || [];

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
      gsap.from(".lab__intro > *", { opacity: 0, y: 16, duration: 0.8, ease: "power2.out", stagger: 0.07, delay: 0.15 });
    }, mainRef);
    const figs = [...mainRef.current.querySelectorAll(".lab__step")];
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
        <p className="rm-kicker mono">{p.type} · {p.status} · {p.year}</p>
        <h1 className="lab__title">{p.name}</h1>
        <p className="rm-goal">{p.summary}</p>
        <ul className="lab__tags" aria-label="Skills used">
          {p.tags.map((t) => <li key={t} className="mono">{t}</li>)}
        </ul>
      </header>

      {/* each step with its own screenshots beside it; one text size for all the writing */}
      <section className="lab__done" aria-label="What I did">
        <h2 className="lab__label mono">what I did</h2>
        <ol className="lab__steps">
          {p.points.map((pt, i) => {
            const mine = (STEP_SHOTS[p.slug]?.[i] || []).filter((n) => list[n - 1]);
            return (
              <li key={pt} className={`lab__step${mine.length ? "" : " lab__step--text"}`}>
                <span className="lab__n mono">{String(i + 1).padStart(2, "0")}</span>
                <p className="lab__text">{pt}</p>
                {mine.length > 0 && (
                  <div className={`lab__thumbs lab__thumbs--${Math.min(mine.length, 3)}`}>
                    {mine.map((n) => (
                      <button key={n} type="button" className="lab__thumb" onClick={() => setShot(n - 1)} aria-label={`Open screenshot: ${list[n - 1].caption}`}>
                        <img src={url(list[n - 1].src)} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {p.next && (
        <section className="lab__why" aria-label="Why it matters">
          <h2 className="lab__label mono">why it matters</h2>
          <p className="lab__statement">{p.next}</p>
        </section>
      )}

      <a className="lab__back mono" href="/#projects">← all projects</a>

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
