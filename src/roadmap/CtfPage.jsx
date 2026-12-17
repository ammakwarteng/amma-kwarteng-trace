import { useEffect, useRef, useState } from "react";
import { ctfs } from "../data/content.js";
import LockWord from "../components/daylight/LockWord.jsx";

// The CTF log (/ctf): the capture the flag challenges Amma practises on, newest first. Kept off
// the homepage, which stays about IAM; the menu links here. An entry may also carry points
// (details) and a gallery of screenshots, which open large when tapped.
const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const fmt = (d) =>
  /^\d{4}$/.test(d) ? d : new Date(`${d}T12:00:00`).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });

export default function CtfPage() {
  const list = [...ctfs].sort((a, b) => (a.date < b.date ? 1 : -1));
  const [shot, setShot] = useState(null); // { list, index }
  const dialogRef = useRef(null);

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

  const current = shot && shot.list[shot.index];

  return (
    <main className="rm" id="main">
      <header className="rm-head">
        <p className="rm-kicker mono">the practice</p>
        <h1 className="rm-title" style={{ "--long": 7 }}><LockWord text="CTF Log" at={5} /></h1>
        <p className="rm-goal">Capture the flag challenges I practise on: what each one was and what I learned.</p>
      </header>
      {list.length ? (
        <ol className="ctf">
          {list.map((c, k) => (
            <li key={k} className="ctf__row">
              <p className="ctf__meta mono"><time dateTime={c.date}>{fmt(c.date)}</time> · {c.platform} · {c.category}</p>
              <h2 className="ctf__name">{c.name}</h2>
              {c.lesson && <p className="ctf__lesson">{c.lesson}</p>}
              {c.points?.length > 0 && (
                <ul className="ctf__points">
                  {c.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
              )}
              {c.gallery?.length > 0 && (
                <ul className="ctf__gallery" aria-label={`${c.name} screenshots`}>
                  {c.gallery.map((g, i) => (
                    <li key={g.src}>
                      <button type="button" onClick={() => setShot({ list: c.gallery, index: i })} aria-label={`Open screenshot: ${g.caption}`}>
                        <img src={url(g.src)} alt="" width="1024" height="768" loading="lazy" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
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
              <span className="mono">{String(shot.index + 1).padStart(2, "0")} / {String(shot.list.length).padStart(2, "0")}</span>
              {current.caption}
            </figcaption>
            <div className="ctf-shot__nav">
              <button type="button" className="mono" onClick={() => setShot((s) => ({ ...s, index: (s.index - 1 + s.list.length) % s.list.length }))}>previous</button>
              <button type="button" className="mono" onClick={() => setShot((s) => ({ ...s, index: (s.index + 1) % s.list.length }))}>next</button>
              <button type="button" className="mono" onClick={() => setShot(null)}>close</button>
            </div>
          </figure>
        )}
      </dialog>
    </main>
  );
}
