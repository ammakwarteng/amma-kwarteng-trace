import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { isNewlyCompleted, markSeen } from "./seen.js";
import { STAGES, stageBySlug, loadRoadmap, checkOwner, setLocked, saveAndLock, supabase, fmtDate, PROJECTS, projectName, cap } from "./data.js";
import Progress from "./Progress.jsx";
import CourseArchive from "./CourseArchive.jsx";
import Milestone from "./Milestone.jsx";
import LockWord from "../components/daylight/LockWord.jsx";

/*
  One career stage: its learning roadmap (milestones), progress, certification goals, linked
  projects and a history of completed milestones. Visitors only ever read. The owner, signed in
  with MFA (see /owner), sees a lock bar: Unlock, edit, then Save & Lock. The database enforces
  all of it; the bar is just the way in.
*/
// When a title wraps onto two lines its box still spans the full column, leaving the corner mark
// floating far from the words; this narrows the box to the widest line so the mark hugs the title.
function useHugTitle(ref, key) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.width = "";
      const range = document.createRange();
      range.selectNodeContents(el);
      const left = el.getBoundingClientRect().left;
      const right = Math.max(...[...range.getClientRects()].map((r) => r.right));
      const pad = parseFloat(getComputedStyle(el).paddingRight) || 0;
      if (isFinite(right)) el.style.width = `${Math.ceil(right - left + pad) + 1}px`;
    };
    fit();
    document.fonts?.ready?.then(fit);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [ref, key]);
}

export default function StagePage({ slug }) {
  const titleRef = useRef(null);
  useHugTitle(titleRef, slug);
  const meta = stageBySlug(slug);
  const [data, setData] = useState(null);
  const [owner, setOwner] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [changes, setChanges] = useState({});   // id -> patch, not yet saved
  const [added, setAdded] = useState([]);       // new milestones, not yet saved

  const reload = async () => setData(await loadRoadmap());
  useEffect(() => { reload(); checkOwner().then(setOwner); }, [slug]);
  useEffect(() => { document.title = `${meta.title} · roadmap · TRACE`; }, [meta]);

  const stage = data?.stages.find((s) => s.slug === slug);
  const editing = owner && data?.live && stage && !stage.locked;
  const saved = useMemo(() => (data ? data.milestones.filter((m) => m.stage_slug === slug) : []), [data, slug]);
  const list = [...saved.map((m) => ({ ...m, ...(changes[m.id] || {}) })), ...added];
  const skills = list.filter((m) => m.kind !== "certification");
  const certs = list.filter((m) => m.kind === "certification");
  const history = list.filter((m) => m.status === "completed" && m.completed_on).sort((a, b) => b.completed_on.localeCompare(a.completed_on));
  const unsaved = Object.keys(changes).length + added.length;

  const edit = (m, patch) => {
    if (m.tmp) setAdded((a) => a.map((x) => (x.tmp === m.tmp ? { ...x, ...patch } : x)));
    else setChanges((c) => ({ ...c, [m.id]: { ...(c[m.id] || {}), ...patch } }));
  };
  const remove = (m) => setAdded((a) => a.filter((x) => x.tmp !== m.tmp));
  const add = (title, kind) => setAdded((a) => [...a, { tmp: `new-${Date.now()}`, title, kind, status: "planned", projects: [], earned_confirmed: false, position: Math.max(0, ...list.map((m) => m.position || 0)) + 1 }]);

  const run = async (label, fn) => {
    setBusy(label); setError("");
    try { await fn(); } catch (e) { setError(e.message || String(e)); }
    setBusy("");
  };
  const unlock = () => run("unlocking", async () => {
    if (!(await setLocked(slug, false))) throw new Error("The database refused to unlock this stage. Sign in again at /owner.");
    await reload();
  });
  const save = () => run("saving", async () => {
    await saveAndLock(slug, changes, added);
    setChanges({}); setAdded([]);
    await reload();
  });
  const discard = () => run("locking", async () => {
    setChanges({}); setAdded([]);
    await setLocked(slug, true);
    await reload();
  });
  const signOut = async () => { await supabase.auth.signOut(); setOwner(false); };

  const i = STAGES.indexOf(meta), prev = STAGES[i - 1], next = STAGES[i + 1];

  return (
    <main className="rm" id="main">
      {owner && data?.live && (
        <div className={`rm-lock ${editing ? "is-open" : ""}`} role="region" aria-label="Owner controls">
          <p className="rm-lock__state mono">
            <i className="rm-lock__dot" aria-hidden="true" />
            {editing ? `unlocked · editing${unsaved ? ` · ${unsaved} unsaved` : ""}` : "stage locked · read-only"}
          </p>
          <div className="rm-lock__actions">
            {editing ? (
              <>
                <button type="button" className="rm-btn rm-btn--solid" onClick={save} disabled={!!busy}>{busy === "saving" ? "saving…" : "save & lock"}</button>
                <button type="button" className="rm-btn" onClick={discard} disabled={!!busy}>discard</button>
              </>
            ) : (
              <button type="button" className="rm-btn" onClick={unlock} disabled={!!busy}>{busy === "unlocking" ? "unlocking…" : "unlock to edit"}</button>
            )}
            <button type="button" className="rm-btn rm-btn--quiet" onClick={signOut}>sign out</button>
          </div>
          {error && <p className="rm-lock__error" role="alert">{error}</p>}
        </div>
      )}

      <header className="rm-head">
        <p className="rm-kicker mono">roadmap · {String(i + 1).padStart(2, "0")} / {String(STAGES.length).padStart(2, "0")} · {meta.when}</p>
        <h1 className="rm-title" ref={titleRef} style={{ "--long": Math.max(...meta.title.split(" ").map((w) => w.length)) }}><StageTitle text={meta.title} /></h1>
        <p className="rm-goal">{meta.goal}</p>
        {data && <Progress items={list} />}
      </header>

      {!data && <p className="rm-note mono">loading…</p>}
      {data && !data.live && <p className="rm-note mono">live progress couldn't be loaded right now; this is the plan.</p>}

      {data && (
        <>
          <Group label="milestones" items={skills} editing={editing} edit={edit} remove={remove} add={(t) => add(t, "skill")} dates={meta.dates} />
          <Group label="certification goals" items={certs} editing={editing} edit={edit} remove={remove} add={(t) => add(t, "certification")} dates={meta.dates} />

          {meta.courses.length > 0 && <CourseArchive courses={meta.courses} />}

          {meta.dates && <section className="rm-sec" aria-labelledby="rm-history">
            <h2 className="rm-sec__label mono" id="rm-history">history</h2>
            {history.length ? (
              <ol className="rm-history">
                {history.map((m) => (
                  <li key={m.id || m.tmp}>
                    <time className="mono" dateTime={m.completed_on}>{fmtDate(m.completed_on)}</time>
                    <span>{cap(m.title)}</span>
                    {m.projects?.length > 0 && <span className="rm-history__proj mono">{m.projects.map(projectName).join(" · ")}</span>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="rm-empty mono">nothing completed here yet. completed milestones are recorded here with their dates.</p>
            )}
          </section>}
        </>
      )}

      <nav className="rm-pager" aria-label="Other stages">
        {prev ? <a href={`/roadmap/${prev.slug}`}><span className="mono">previous</span>{prev.title}</a> : <span />}
        {next ? <a href={`/roadmap/${next.slug}`} className="is-next"><span className="mono">next</span>{next.title}</a> : <span />}
      </nav>
    </main>
  );
}

function Group({ label, items, editing, edit, remove, add, dates }) {
  const [title, setTitle] = useState("");
  const keyOf = (m) => (m.id ? `ms:${m.id}` : null);
  // completed since this browser last looked: these fill their square once, then advance the progress line
  const [pending, setPending] = useState(() => new Set(items.filter((m) => m.status === "completed" && keyOf(m) && isNewlyCompleted(keyOf(m))).map(keyOf)));
  const segs = useRef({});
  if (!items.length && !editing) return null;

  const done = items.filter((m) => m.status === "completed").length;
  const shownDone = done - items.filter((m) => pending.has(keyOf(m))).length;
  const pad = (v) => String(v).padStart(2, "0");
  const heading = label === "milestones" ? "Milestones" : "Certification Goals";
  const word = label === "milestones" ? "completed" : "earned";

  const celebrated = (m) => {
    const k = keyOf(m);
    if (k) markSeen(k);
    if (!k || !pending.has(k)) return;
    const fill = segs.current[k];
    const settle = () => setPending((p) => { const n = new Set(p); n.delete(k); return n; });
    if (!fill || matchMedia("(prefers-reduced-motion: reduce)").matches) { settle(); return; }
    gsap.to(fill, { scaleX: 1, duration: 0.8, ease: "power3.inOut", onComplete: settle });
  };

  return (
    <section className="rm-sec ar ar--list" aria-labelledby={`rm-${label.replace(/ /g, "-")}`}>
      <div className="ar__groups">
        <div className="ar__group">
          <header className="ar__head">
            <h2 className="ar__title" id={`rm-${label.replace(/ /g, "-")}`}>{heading}</h2>
            <div className="ar__progress" role="img" aria-label={`${done} of ${items.length} ${word}`}>
              <span className="ar__segs" aria-hidden="true">
                {items.map((m) => {
                  const k = keyOf(m) || m.tmp;
                  const full = m.status === "completed" && !pending.has(keyOf(m));
                  return <span key={k} className="ar__seg">{m.status === "completed" && <i ref={(el) => { segs.current[k] = el; }} style={{ transform: `scaleX(${full ? 1 : 0})` }} />}</span>;
                })}
              </span>
              <span className="ar__count mono" aria-hidden="true">{pad(shownDone)} / {pad(items.length)} {word}</span>
            </div>
          </header>
          <div>
            <ol className="ar__courses">
              {items.map((m, n) => (
                <Milestone key={m.id || m.tmp} m={m} n={n + 1} editing={editing} edit={edit} remove={remove} projects={PROJECTS} dates={dates}
                  fresh={pending.has(keyOf(m))} onCelebrated={() => celebrated(m)} />
              ))}
            </ol>
            {editing && (
              <form className="rm-add" onSubmit={(e) => { e.preventDefault(); if (title.trim()) { add(title.trim()); setTitle(""); } }}>
                <label className="visually-hidden" htmlFor={`add-${label}`}>New {label === "milestones" ? "milestone" : "certification"}</label>
                <input id={`add-${label}`} value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} placeholder={label === "milestones" ? "add a milestone" : "add a certification goal"} />
                <button type="submit" className="rm-btn" disabled={!title.trim()}>add</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* the stage title, with the trace crosshair locked onto one letter of its longest word, as on the
   homepage section titles and the coursework page. Each word stays whole so the title wraps by word. */
function StageTitle({ text }) {
  const words = text.split(" ");
  const longest = words.reduce((k, w, i) => (w.length > words[k].length ? i : k), 0);
  return <>{words.map((w, i) => <span key={i}>{i > 0 && " "}{i === longest ? <LockWord text={w} /> : w}</span>)}</>;
}
