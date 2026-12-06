import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

/* The courses on a roadmap stage, laid out as a learning archive: each learning path (or single course) is a
   block with its name and a progress line; its courses sit underneath and open to show topics and certificate.

   Status: completed = solid square, static. In progress = outlined square that breathes slowly.
   Not started = faint outlined square, static.
   Motion principle: animate the achievement, not the achieved. A course plays its completion sequence once,
   the first time this browser sees it completed; after that it is static. Nothing moves under reduced motion. */

const SEEN_KEY = "trace.courses.completed";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad = (n) => String(n).padStart(2, "0");
const isDone = (c) => c.status === "complete";

// which completed courses this browser has already seen. null = never visited (or storage unavailable):
// then nothing celebrates, so a first visit or a refresh never replays anything.
function readSeen() {
  try { const v = localStorage.getItem(SEEN_KEY); return v ? JSON.parse(v) : null; } catch { return null; }
}
function writeSeen(names) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(names)); } catch { /* storage off: nothing to remember */ }
}

// a single course becomes a block of its own, named after its provider, so every block reads the same way
const toGroups = (courses) => courses.map((c) => c.courses
  ? { key: c.name, kicker: c.provider, title: c.name, courses: c.courses }
  : { key: c.name, kicker: "single course", title: c.provider, courses: [c] });

export default function CourseArchive({ courses }) {
  const groups = toGroups(courses);
  const all = groups.flatMap((g) => g.courses);
  // decided once per page view, so re-renders never replay a celebration
  const [fresh] = useState(() => {
    const seen = readSeen();
    if (!seen) { writeSeen(all.filter(isDone).map((c) => c.name)); return new Set(); }
    return new Set(all.filter((c) => isDone(c) && !seen.includes(c.name)).map((c) => c.name));
  });
  const celebrated = (name) => { const seen = readSeen() || []; if (!seen.includes(name)) writeSeen([...seen, name]); };

  return (
    <section className="rm-sec ar" aria-labelledby="rm-courses">
      <h2 className="rm-sec__label mono" id="rm-courses">courses</h2>
      <ol className="ar__groups">
        {groups.map((g, i) => <Group key={g.key} g={g} n={i + 1} fresh={fresh} onCelebrated={celebrated} />)}
      </ol>
    </section>
  );
}

function Group({ g, n, fresh, onCelebrated }) {
  const total = g.courses.length;
  const done = g.courses.filter(isDone).length;
  const pending = g.courses.filter((c) => fresh.has(c.name)).length;
  const [shown, setShown] = useState(done - pending);   // the count catches up as each new completion plays
  const segs = useRef({});

  // called by a course at the end of its completion sequence: advance its progress segment and the count
  const advance = (name) => {
    const fill = segs.current[name];
    const bump = () => setShown((s) => Math.min(done, s + 1));
    if (!fill || reduced()) { if (fill) gsap.set(fill, { scaleX: 1 }); bump(); return; }
    gsap.to(fill, { scaleX: 1, duration: 0.8, ease: "power3.inOut", onComplete: bump });
  };

  return (
    <li className="ar__group">
      <header className="ar__head">
        <span className="ar__index mono" aria-hidden="true">{pad(n)}</span>
        <p className="ar__kicker mono">{g.kicker}</p>
        <h3 className="ar__title">{g.title}</h3>
        <div className="ar__progress" role="img" aria-label={`${done} of ${total} completed`}>
          <span className="ar__segs" aria-hidden="true">
            {g.courses.map((c) => (
              <span key={c.name} className="ar__seg">
                {isDone(c) && <i ref={(el) => { segs.current[c.name] = el; }} style={{ transform: `scaleX(${fresh.has(c.name) ? 0 : 1})` }} />}
              </span>
            ))}
          </span>
          <span className="ar__count mono" aria-hidden="true">{pad(shown)} / {pad(total)} completed</span>
        </div>
      </header>
      <ol className="ar__courses">
        {g.courses.map((c, i) => (
          <Course key={c.name} c={c} n={i + 1} fresh={fresh.has(c.name)}
            onDone={() => { advance(c.name); onCelebrated(c.name); }} />
        ))}
      </ol>
    </li>
  );
}

const LABEL = { complete: "completed", "in progress": "in progress", "not started": "not started" };
const STATE = { complete: "is-complete", "in progress": "is-in-progress", "not started": "is-not-started" };

function Course({ c, n, fresh, onDone }) {
  const [open, setOpen] = useState(false);
  // a newly completed course starts out looking in progress, then plays its completion sequence
  const [state, setState] = useState(fresh ? "in progress" : c.status in STATE ? c.status : "in progress");
  const row = useRef(null);
  const panel = useRef(null);
  const mark = useRef(null);
  const word = useRef(null);
  const first = useRef(true);
  const hasDetail = c.done?.length > 0 || !!c.certificate;
  const id = `ar-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  // completion sequence, once, when the course comes into view
  useEffect(() => {
    if (!fresh) return;
    const finish = () => { setState("complete"); onDone(); };
    if (reduced()) { finish(); return; }
    let tl;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const fill = mark.current.querySelector("b");
      const letters = word.current.querySelectorAll("span");
      tl = gsap.timeline({ delay: 0.5 });
      tl.add(() => mark.current.classList.add("is-stilled"))                                  // 1 stop breathing
        .set(mark.current, { opacity: 1 })
        .fromTo(fill, { scale: 0 }, { scale: 1, duration: 0.45, ease: "power3.out" })         // 2 fill to a solid square
        .to(mark.current, { scale: 1.7, duration: 0.22, ease: "power2.out" }, "<")             // 3 a small scale
        .to(mark.current, { scale: 1, duration: 0.5, ease: "power3.out" })
        .add(() => setState("complete"), "<")                                                  // label becomes COMPLETED
        .fromTo(() => word.current.querySelectorAll("span"), { opacity: 0.25 },                // 4 light runs across it
          { opacity: 1, duration: 0.5, ease: "power1.out", stagger: 0.04 }, "<0.05")
        .add(onDone, "<0.15");                                                                 // 5-6 progress line and count
      void letters;
    }, { threshold: 0.9 });
    io.observe(row.current);
    return () => { io.disconnect(); tl?.kill(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // open and close: the panel's height eases to its content, then the topics come in one after another
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (first.current) { first.current = false; gsap.set(el, { height: 0, display: "none" }); return; }
    const items = el.querySelectorAll(".ar__topic, .ar__cert");
    gsap.killTweensOf([el, ...items]);
    if (reduced()) { gsap.set(el, { height: open ? "auto" : 0, display: open ? "block" : "none" }); gsap.set(items, { opacity: 1, y: 0 }); return; }
    if (open) {
      gsap.set(el, { display: "block" });
      gsap.fromTo(el, { height: el.offsetHeight }, { height: "auto", duration: 0.55, ease: "power3.out" });
      gsap.fromTo(items, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", stagger: 0.06, delay: 0.12 });
    } else {
      gsap.to(items, { opacity: 0, duration: 0.2, ease: "power1.in" });
      gsap.to(el, { height: 0, duration: 0.4, ease: "power2.inOut", onComplete: () => gsap.set(el, { display: "none" }) });
    }
  }, [open]);

  const head = (
    <>
      <span className="ar__no mono" aria-hidden="true">{pad(n)}</span>
      <span className="ar__name">{c.name}</span>
      <span className="ar__status mono">
        <i ref={mark} className={`ar__mark ${STATE[state]}`} aria-hidden="true"><b /></i>
        <span ref={word} className="ar__word">{[...LABEL[state]].map((ch, i) => <span key={i}>{ch}</span>)}</span>
      </span>
      <span className={`ar__toggle ${hasDetail ? "" : "is-none"}`} aria-hidden="true" />
    </>
  );

  return (
    <li className={`ar__course ${open ? "is-open" : ""}`} ref={row}>
      {hasDetail ? (
        <button type="button" className="ar__row" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>{head}</button>
      ) : (
        <div className="ar__row">{head}</div>
      )}
      {hasDetail && (
        <div className="ar__panel" id={id} ref={panel} role="region" aria-label={c.name}>
          <div className="ar__detail">
            {c.done?.length > 0 && (
              <div className="ar__block">
                <p className="ar__label mono">topics</p>
                <ul className="ar__topics">{c.done.map((d) => <li key={d} className="ar__topic">{d}</li>)}</ul>
              </div>
            )}
            {c.certificate && (
              <div className="ar__block ar__cert">
                <p className="ar__label mono">certificate</p>
                <p className="ar__certname">Certificate of Completion</p>
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
