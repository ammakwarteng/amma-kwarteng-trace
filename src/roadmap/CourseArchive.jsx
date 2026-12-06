import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

/* The courses on a roadmap stage, laid out as a learning archive: each learning path (or single course)
   is a block with its name and a progress line on the left and its courses on the right. A course opens
   to show its topics and certificate. Everything animates with GSAP and holds still under reduced motion. */

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad = (n) => String(n).padStart(2, "0");

// a single course becomes a block of its own, named after its provider, so every block reads the same way
const toGroups = (courses) => courses.map((c) => c.courses
  ? { key: c.name, kicker: c.provider, title: c.name, courses: c.courses }
  : { key: c.name, kicker: "single course", title: c.provider, courses: [c] });

export default function CourseArchive({ courses }) {
  const groups = toGroups(courses);
  return (
    <section className="rm-sec ar" aria-labelledby="rm-courses">
      <h2 className="rm-sec__label mono" id="rm-courses">courses</h2>
      <ol className="ar__groups">
        {groups.map((g, i) => <Group key={g.key} g={g} n={i + 1} />)}
      </ol>
    </section>
  );
}

function Group({ g, n }) {
  const ref = useRef(null);
  const total = g.courses.length;
  const done = g.courses.filter((c) => c.status === "complete").length;

  // progress line: one segment per course; completed segments draw in once the block is on screen
  useEffect(() => {
    const el = ref.current;
    const fills = el.querySelectorAll(".ar__seg.is-complete i");
    if (reduced()) { gsap.set(fills, { scaleX: 1 }); return; }
    gsap.set(fills, { scaleX: 0 });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      gsap.to(fills, { scaleX: 1, duration: 0.9, ease: "power3.out", stagger: 0.18, delay: 0.15 });
      io.disconnect();
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); gsap.killTweensOf(fills); };
  }, []);

  return (
    <li className="ar__group" ref={ref}>
      <header className="ar__head">
        <span className="ar__index mono" aria-hidden="true">{pad(n)}</span>
        <p className="ar__kicker mono">{g.kicker}</p>
        <h3 className="ar__title">{g.title}</h3>
        <div className="ar__progress" role="img" aria-label={`${done} of ${total} completed`}>
          <span className="ar__segs" aria-hidden="true">
            {g.courses.map((c) => <span key={c.name} className={`ar__seg ${c.status === "complete" ? "is-complete" : ""}`}><i /></span>)}
          </span>
          <span className="ar__count mono" aria-hidden="true">{pad(done)} / {pad(total)} completed</span>
        </div>
      </header>
      <ol className="ar__courses">
        {g.courses.map((c, i) => <Course key={c.name} c={c} n={i + 1} />)}
      </ol>
    </li>
  );
}

function Course({ c, n }) {
  const [open, setOpen] = useState(false);
  const panel = useRef(null);
  const first = useRef(true);
  const complete = c.status === "complete";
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
      {/* the status square sits beside the word and pulses, like the project statuses on the homepage */}
      <span className="ar__status mono"><i className={`rm-dot ${complete ? "is-complete" : "is-in-progress"}`} aria-hidden="true" />{complete ? "completed" : c.status}</span>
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
                <ul className="ar__topics">{c.done.map((d) => <li key={d} className="ar__topic mono">{d}</li>)}</ul>
              </div>
            )}
            {c.certificate && (
              <div className="ar__block ar__cert">
                <p className="ar__label mono">certificate</p>
                <p className="ar__certname mono">certificate of completion</p>
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
