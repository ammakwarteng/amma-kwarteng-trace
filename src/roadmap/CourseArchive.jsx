import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import StatusMark from "./StatusMark.jsx";
import { isNewlyCompleted, markSeen } from "./seen.js";

/* The courses on a roadmap stage, laid out as a learning archive: each learning path (or single course) is a
   block with its name and a progress line; its courses sit underneath and open to show topics and certificate.
   Status squares are the roadmap's shared StatusMark. Motion principle: animate the achievement, not the
   achieved. A newly completed course fills its square once, then its path's progress line and count advance;
   after that everything is static. Nothing moves under reduced motion. */

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad = (n) => String(n).padStart(2, "0");
const isDone = (c) => c.status === "complete";
const keyOf = (c) => `course:${c.name}`;
const MARK = { complete: "completed", "in progress": "learning", "not started": "planned" };

// a single course becomes a block of its own, named after its provider, so every block reads the same way
const toGroups = (courses) => courses.map((c) => c.courses
  ? { key: c.name, kicker: c.provider, title: c.name, courses: c.courses }
  : { key: c.name, kicker: "single course", title: c.provider, courses: [c] });

export default function CourseArchive({ courses }) {
  const groups = toGroups(courses);
  // decided once per page view, so re-renders never replay a completion
  const [fresh] = useState(() => new Set(groups.flatMap((g) => g.courses).filter((c) => isDone(c) && isNewlyCompleted(keyOf(c))).map((c) => c.name)));

  return (
    <section className="rm-sec ar" aria-labelledby="rm-courses">
      <h2 className="rm-sec__label mono" id="rm-courses">courses</h2>
      <ol className="ar__groups">
        {groups.map((g, i) => <Group key={g.key} g={g} n={i + 1} fresh={fresh} />)}
      </ol>
    </section>
  );
}

function Group({ g, n, fresh }) {
  const total = g.courses.length;
  const done = g.courses.filter(isDone).length;
  const pending = g.courses.filter((c) => fresh.has(c.name)).length;
  const [shown, setShown] = useState(done - pending);   // the count catches up as each new completion plays
  const segs = useRef({});

  // called when a course's square has filled: advance its progress segment, then the count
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
            onDone={() => { markSeen(keyOf(c)); advance(c.name); }} />
        ))}
      </ol>
    </li>
  );
}

const LABEL = { complete: "completed", "in progress": "in progress", "not started": "not started" };

function Course({ c, n, fresh, onDone }) {
  const [open, setOpen] = useState(false);
  // a newly completed course reads "in progress" until its square has filled
  const [status, setStatus] = useState(fresh ? "in progress" : c.status in LABEL ? c.status : "in progress");
  const panel = useRef(null);
  const first = useRef(true);
  const hasDetail = c.done?.length > 0 || !!c.certificate;
  const id = `ar-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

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
        <StatusMark state={MARK[c.status] || "learning"} celebrate={fresh} className="mk--sm ar__mark"
          onCelebrated={() => { setStatus("complete"); onDone(); }} />
        {LABEL[status]}
      </span>
      <span className={`ar__toggle ${hasDetail ? "" : "is-none"}`} aria-hidden="true" />
    </>
  );

  return (
    <li className={`ar__course ${open ? "is-open" : ""}`}>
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
