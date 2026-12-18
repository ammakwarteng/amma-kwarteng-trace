import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ctfs } from "../data/content.js";
import LockWord from "../components/daylight/LockWord.jsx";

// The CTF log (/ctf): the capture the flag events Amma takes part in, newest first, set like an
// investigation archive. Each event shows its result (challenges solved of the total, counted
// from its list), the evidence for the whole event, then one row per challenge that opens on its
// own with the explanation and its screenshots, and finally the identity and access takeaway.
// Screenshots keep their colours and full frame, and open large when tapped.
const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const fmt = (d) =>
  /^\d{4}$/.test(d) ? d : new Date(`${d}T12:00:00`).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });
const two = (n) => String(n).padStart(2, "0");
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// a screenshot: its whole frame, tappable to open large
function Shot({ g, onOpen }) {
  return (
    <figure className="ctfx__shot">
      <button type="button" onClick={onOpen} aria-label={`Open screenshot: ${g.caption}`}>
        <img src={url(g.src)} alt="" width={g.w || 1920} height={g.h || 874} loading="lazy" />
      </button>
      <figcaption>{g.caption}</figcaption>
    </figure>
  );
}

// one challenge: a row that opens and closes on its own
function Challenge({ c, k, id, shots, onOpen }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    const panel = panelRef.current;
    if (first.current) { first.current = false; return; }
    gsap.killTweensOf(panel);
    if (still()) { panel.hidden = !open; gsap.set(panel, { clearProps: "height" }); return; }
    if (open) {
      panel.hidden = false;
      gsap.fromTo(panel, { height: 0 }, { height: "auto", duration: 0.7, ease: "power3.out" });
      const imgs = panel.querySelectorAll(".ctfx__shot");
      gsap.fromTo(panel.querySelector(".ctfx__text"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.1 });
      gsap.fromTo(imgs, { opacity: 0, clipPath: "inset(0 0 100% 0)" },
        { opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.15, clearProps: "clipPath" });
    } else {
      gsap.to(panel, { height: 0, duration: 0.45, ease: "power2.inOut", onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: "height" }); } });
    }
  }, [open]);

  return (
    <li className={`ctfx__ch ${open ? "is-open" : ""}`}>
      <h3 className="ctfx__ch-head">
        <button type="button" className="ctfx__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          <span className="ctfx__no mono">{two(k + 1)}</span>
          <span className="ctfx__ch-name">{c.name}</span>
          <span className="ctfx__diff mono">{c.difficulty}</span>
          <span className="ctfx__concept mono">{c.concept}</span>
          <span className="ctfx__icon" aria-hidden="true" />
        </button>
      </h3>
      <div className="ctfx__panel" id={id} ref={panelRef} hidden>
        <div className="ctfx__panel-inner">
          <p className="ctfx__text">{c.text}</p>
          {shots.length > 0 && (
            <div className={`ctfx__shots ${shots.length > 1 ? "is-many" : ""}`}>
              {shots.map((g, i) => <Shot key={g.src} g={g} onOpen={() => onOpen(shots, i)} />)}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export default function CtfPage() {
  const list = [...ctfs].sort((a, b) => (a.date < b.date ? 1 : -1));
  const [shot, setShot] = useState(null); // { list, index }
  const dialogRef = useRef(null);
  const openShot = (l, index) => setShot({ list: l, index });

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (shot && !d.open) d.showModal();
    if (!shot && d.open) d.close();
  }, [shot]);

  useEffect(() => {
    if (!shot) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") setShot((s) => ({ ...s, index: (s.index + 1) % s.list.length }));
      if (e.key === "ArrowLeft") setShot((s) => ({ ...s, index: (s.index - 1 + s.list.length) % s.list.length }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shot]);

  // the page settles in: heading parts, then each event's result and rows
  const mainRef = useRef(null);
  useEffect(() => {
    if (still()) return;
    const ctx = gsap.context(() => {
      gsap.from(".ctfx__entry > *", { opacity: 0, y: 16, duration: 0.8, ease: "power2.out", stagger: 0.07, delay: 0.15 });
    }, mainRef);
    return () => ctx.revert();
  }, []);

  const current = shot && shot.list[shot.index];

  return (
    <main className="rm rm--ctf" id="main" ref={mainRef}>
      <header className="rm-head">
        <p className="rm-kicker mono">the practice</p>
        <h1 className="rm-title" style={{ "--long": 7 }}><LockWord text="CTF Log" at={5} /></h1>
        <p className="rm-goal">Capture the flag challenges I practise on: what each one was and what I learned.</p>
      </header>
      {list.length ? (
        <ol className="ctfx">
          {list.map((c, e) => {
            const byId = Object.fromEntries((c.gallery || []).map((g) => [g.src, g]));
            const chs = c.challenges || [];
            const used = new Set(chs.flatMap((ch) => ch.shots || []));
            const evidence = (c.gallery || []).filter((g) => !used.has(g.src));
            const solved = chs.filter((ch) => ch.solved !== false).length;
            return (
              <li key={e} className="ctfx__entry">
                <p className="ctfx__meta mono"><time dateTime={c.date}>{fmt(c.date)}</time> · {c.platform} · {c.category}</p>
                <h2 className="ctfx__name">{c.name}</h2>
                <div className="ctfx__intro">
                  {chs.length > 0 && (
                    <p className="ctfx__score" aria-label={`${solved} of ${chs.length} challenges solved`}>
                      <span aria-hidden="true">{two(solved)}</span><span className="ctfx__of" aria-hidden="true">/{two(chs.length)}</span>
                    </p>
                  )}
                  {c.lesson && <p className="ctfx__lesson">{c.lesson}</p>}
                </div>
                {evidence.length > 0 && (
                  <div className={`ctfx__shots ctfx__evidence ${evidence.length > 1 ? "is-many" : ""}`}>
                    {evidence.map((g, i) => <Shot key={g.src} g={g} onOpen={() => openShot(evidence, i)} />)}
                  </div>
                )}
                {chs.length > 0 && (
                  <ol className="ctfx__list">
                    {chs.map((ch, k) => {
                      const shots = (ch.shots || []).map((s) => byId[s]).filter(Boolean);
                      return <Challenge key={ch.name} c={ch} k={k} id={`ctf-${e}-${k}`} shots={shots} onOpen={openShot} />;
                    })}
                  </ol>
                )}
                {c.reflection && (
                  <section className="ctfx__reflect" aria-label="Lesson for identity and access">
                    <p className="ctfx__reflect-label mono">lesson for identity and access</p>
                    <p className="ctfx__statement">{c.reflection.statement}</p>
                    <p className="ctfx__reflect-text">{c.reflection.text}</p>
                  </section>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="rm-empty mono">no challenges logged yet.</p>
      )}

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
              <span className="mono">{two(shot.index + 1)} / {two(shot.list.length)}</span>
              {current.caption}
            </figcaption>
            <div className="ctf-shot__nav">
              {shot.list.length > 1 && <button type="button" className="mono" onClick={() => setShot((s) => ({ ...s, index: (s.index - 1 + s.list.length) % s.list.length }))}>previous</button>}
              {shot.list.length > 1 && <button type="button" className="mono" onClick={() => setShot((s) => ({ ...s, index: (s.index + 1) % s.list.length }))}>next</button>}
              <button type="button" className="mono" onClick={() => setShot(null)}>close</button>
            </div>
          </figure>
        )}
      </dialog>
    </main>
  );
}
