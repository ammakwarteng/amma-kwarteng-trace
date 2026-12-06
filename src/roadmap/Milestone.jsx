import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { fmtDate, projectName, cap } from "./data.js";
import StatusMark from "./StatusMark.jsx";

const STATUSES = ["planned", "learning", "completed"];
const today = () => new Date().toLocaleDateString("en-CA");   // YYYY-MM-DD, local

/*
  One milestone, in the same archive row as the courses: number, title, status square and word, and a fine
  plus that opens it (GSAP) to its linked projects. In the owner's editing mode
  it also holds the status switch, the completion date, project links and (for certifications)
  the explicit "I passed this exam" confirmation the database requires.
*/
export default function Milestone({ m, n, editing, edit, remove, projects, dates = true, fresh = false, onCelebrated }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const isCert = m.kind === "certification";
  const id = `ms-${m.id || m.tmp}`;
  const panel = useRef(null);
  const first = useRef(true);
  const shown = open || editing;

  const status = (s) => {
    if (s === m.status) return;
    if (s === "completed" && isCert && !m.earned_confirmed) { setConfirming(true); return; }
    edit(m, s === "completed" ? { status: s, completed_on: m.completed_on || today() } : { status: s, completed_on: null });
  };
  const toggleProject = (slug) => {
    const has = (m.projects || []).includes(slug);
    edit(m, { projects: has ? m.projects.filter((p) => p !== slug) : [...(m.projects || []), slug] });
  };

  const label =
    !dates ? m.status :
    m.status === "completed" ? `completed · ${fmtDate(m.completed_on) || "today"}` :
    m.status === "learning" ? `learning${m.started_on ? ` · since ${fmtDate(m.started_on)}` : ""}` : "planned";

  // open and close: the panel's height eases to its content, then its lines come in one after another
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first.current) { first.current = false; gsap.set(el, shown ? { height: "auto", display: "block" } : { height: 0, display: "none" }); return; }
    const items = el.querySelectorAll(".ar__block");
    gsap.killTweensOf([el, ...items]);
    if (still || editing) { gsap.set(el, { height: shown ? "auto" : 0, display: shown ? "block" : "none" }); gsap.set(items, { opacity: 1, y: 0 }); return; }
    if (shown) {
      gsap.set(el, { display: "block" });
      gsap.fromTo(el, { height: el.offsetHeight }, { height: "auto", duration: 0.55, ease: "power3.out" });
      gsap.fromTo(items, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", stagger: 0.06, delay: 0.12 });
    } else {
      gsap.to(items, { opacity: 0, duration: 0.2, ease: "power1.in" });
      gsap.to(el, { height: 0, duration: 0.4, ease: "power2.inOut", onComplete: () => gsap.set(el, { display: "none" }) });
    }
  }, [shown, editing]);

  return (
    <li className={`ar__course ms is-${m.status} ${isCert ? "is-cert" : ""} ${shown ? "is-open" : ""}`}>
      <button type="button" className="ar__row" aria-expanded={shown} aria-controls={id} onClick={() => setOpen((v) => !v)} disabled={editing}>
        <span className="ar__no mono" aria-hidden="true">{String(n).padStart(2, "0")}</span>
        <span className="ar__name">{cap(m.title)}</span>
        <span className="ar__status mono"><StatusMark state={m.status} celebrate={fresh} className="ar__mark" onCelebrated={onCelebrated} />{label}</span>
        <span className="ar__toggle" aria-hidden="true" />
      </button>

      <div className="ar__panel" id={id} ref={panel}>
        <div className="ar__detail">
          {!editing && (
            <>
              {isCert && m.status === "completed" && m.earned_confirmed && <div className="ar__block"><p className="ar__label mono">certification</p><p className="ar__certname">Earned</p></div>}
              {dates && m.started_on && <div className="ar__block"><p className="ar__label mono">started</p><p className="ar__certname">{fmtDate(m.started_on)}</p></div>}
              {dates && m.completed_on && <div className="ar__block"><p className="ar__label mono">completed</p><p className="ar__certname">{fmtDate(m.completed_on)}</p></div>}
              <div className="ar__block">
                <p className="ar__label mono">projects</p>
                {m.projects?.length
                  ? <ul className="ar__topics">{m.projects.map((p) => <li key={p} className="ar__topic"><a href="/#projects">{projectName(p)}</a></li>)}</ul>
                  : <p className="ar__certname">None linked yet</p>}
              </div>
            </>
          )}

          {editing && (
            <div className="ms__edit">
              <div className="ms__seg" role="radiogroup" aria-label={`Status of ${m.title}`}>
                {STATUSES.map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={m.status === s} className={m.status === s ? "is-on" : ""} onClick={() => status(s)}>{s}</button>
                ))}
              </div>

              {confirming && (
                <div className="ms__confirm" role="alertdialog" aria-label="Confirm certification">
                  <p>Mark <b>{m.title}</b> as earned? Only do this once you've passed the exam.</p>
                  <button type="button" className="rm-btn rm-btn--solid" onClick={() => { edit(m, { status: "completed", earned_confirmed: true, completed_on: m.completed_on || today() }); setConfirming(false); }}>yes, I passed it</button>
                  <button type="button" className="rm-btn" onClick={() => setConfirming(false)}>cancel</button>
                </div>
              )}

              {m.status === "completed" && (
                <label className="ms__field mono">
                  completed on
                  <input type="date" value={m.completed_on || today()} max={today()} onChange={(e) => edit(m, { completed_on: e.target.value || today() })} />
                </label>
              )}

              {projects.length > 0 && (
                <fieldset className="ms__projects">
                  <legend className="mono">linked projects</legend>
                  {projects.map((p) => (
                    <label key={p.slug}>
                      <input type="checkbox" checked={(m.projects || []).includes(p.slug)} onChange={() => toggleProject(p.slug)} />
                      <span>{p.name}</span>
                    </label>
                  ))}
                </fieldset>
              )}

              {m.tmp && <button type="button" className="rm-btn rm-btn--quiet" onClick={() => remove(m)}>remove (not saved yet)</button>}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
