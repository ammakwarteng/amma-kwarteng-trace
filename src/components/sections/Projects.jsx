import { useEffect, useRef, useState } from "react";
import { projects } from "../../data/content.js";
import gsap from "gsap";
import KineticWords from "./KineticWords.jsx";
import "./sections.css";

const url = (src) => `${import.meta.env.BASE_URL}${src}`;

// Projects, newest first. Content lives in src/data/content.js.
// A project's gallery shows thumbnails; tapping one opens it large.
export default function Projects() {
  const [shot, setShot] = useState(null); // { list, index }
  const [openCards, setOpenCards] = useState(() => new Set()); // cards showing full details
  const toggleCard = (name) =>
    setOpenCards((prev) => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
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

  // With a mouse, the projects row can be dragged sideways (trackpads and touch scroll it natively).
  const rowRef = useRef(null);
  // the cards line up side by side: each part (caption, title, summary, tags) takes the height of
  // the tallest one in the row, so the parts below start at the same height in every card
  useEffect(() => {
    const row = rowRef.current;
    const parts = [".project__lead figcaption", ".project__name", ".project__summary", ".project__tags"];
    let q = 0;
    const even = () => {
      const cards = [...row.querySelectorAll(".project")];
      parts.forEach((sel) => {
        const els = cards.map((c) => c.querySelector(sel)).filter(Boolean);
        els.forEach((el) => { el.style.minHeight = ""; });
        // phone: one card at a time, nothing to line up
        if (matchMedia("(max-width: 760px)").matches) return;
        const h = Math.max(...els.map((el) => el.getBoundingClientRect().height));
        els.forEach((el) => { el.style.minHeight = `${Math.ceil(h)}px`; });
      });
    };
    const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(even); };
    even();
    addEventListener("resize", later);
    document.fonts?.ready?.then(later);
    return () => { removeEventListener("resize", later); cancelAnimationFrame(q); };
  }, []);
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    let start = null, moved = false;
    const down = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if (row.scrollWidth <= row.clientWidth + 1) return; // laid out as a grid: nothing to drag
      start = { x: e.clientX, left: row.scrollLeft }; moved = false;
    };
    const move = (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; row.classList.add("is-dragging"); }
      row.scrollLeft = start.left - dx;
    };
    const up = () => {
      if (!start) return;
      start = null;
      if (moved) {
        // let the row settle on the nearest lab
        const left = row.scrollLeft;
        row.classList.remove("is-dragging");
        row.scrollLeft = left;
      }
    };
    // a drag shouldn't also count as a click on whatever it started on
    const click = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    row.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    row.addEventListener("click", click, true);
    row.addEventListener("dragstart", (e) => e.preventDefault());
    return () => {
      row.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      row.removeEventListener("click", click, true);
    };
  }, []);

  // The dividers between projects draw into place as each project is revealed.
  // (An IntersectionObserver, so the trigger is right even after the section opens and changes height.)
  useEffect(() => {
    const row = rowRef.current;
    if (!row || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const arts = [...row.querySelectorAll(".project")];
    const rules = (art) => [art.querySelector(".project__rule--h"), art.querySelector(".project__rule--v")];
    arts.forEach((art) => { const [h, v] = rules(art); gsap.set(h, { scaleX: 0 }); gsap.set(v, { scaleY: 0 }); });
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        io.unobserve(target);
        const [h, v] = rules(target);
        gsap.to(h, { scaleX: 1, duration: 1.1, ease: "power3.inOut", delay: 0.6 });
        gsap.to(v, { scaleY: 1, duration: 1.2, ease: "power3.inOut", delay: 0.85 });
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    arts.forEach((a) => io.observe(a));
    return () => { io.disconnect(); gsap.set(arts.flatMap(rules), { clearProps: "transform" }); };
  }, []);

  return (
    <div className="projects-wrap">
    <KineticWords />
    <div className="projects" aria-label="Projects" ref={rowRef}>
      {projects.map((p, n) => {
        const isOpen = openCards.has(p.name);
        const detailsId = `project-details-${p.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
        return (
        <article key={p.name} className={`project tf tf-hover ${isOpen ? "is-open" : ""}`}>
          {/* fine dividers: a horizontal rule above each row, a vertical one between side-by-side projects (desktop) */}
          <span className="project__rule project__rule--h" aria-hidden="true" />
          <span className="project__rule project__rule--v" aria-hidden="true" />
          {/* the exhibit number */}
          <span className="project__no" aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>
          <p className="project__meta mono">
            <span className="project__status idl">
              {p.type && <span>{p.type} ·</span>}
              <i className={`project__dot is-${p.status.replace(/\s+/g, "-")}`} aria-hidden="true" />
              <span className={`st ${p.status === "live" ? "is-secure" : ""}`}>{p.status}</span>
            </span>
            <span>{p.year}</span>
          </p>
          <h3 className="project__name">{p.name}</h3>
          {/* the lead picture, set like a magazine figure with its caption */}
          {p.gallery?.length > 0 && (
            <figure className="project__lead">
              <button type="button" onClick={() => setShot({ list: p.gallery, index: 0 })} aria-label={`Open screenshot: ${p.gallery[0].caption}`}>
                <img src={url(p.gallery[0].src)} alt="" width="1120" height="630" loading="lazy" />
              </button>
              <figcaption><span className="mono">fig. {n + 1}</span>{p.gallery[0].caption}</figcaption>
            </figure>
          )}
          <p className="project__summary">{p.summary}</p>
          {p.gallery?.length > 1 && (
            <ul
              className="project__gallery"
              aria-label={`${p.name} screenshots`}
              onScroll={(e) => {
                const g = e.currentTarget;
                g.classList.toggle("is-end", g.scrollLeft + g.clientWidth >= g.scrollWidth - 4);
              }}
            >
              {p.gallery.map((g, i) => i === 0 ? null : (
                <li key={g.src}>
                  <button type="button" onClick={() => setShot({ list: p.gallery, index: i })} aria-label={`Open screenshot: ${g.caption}`}>
                    <img src={url(g.src)} alt="" width="1024" height="768" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {p.gallery?.length > 1 && (
            <p className="project__gallery-hint mono" aria-hidden="true">{p.gallery.length - 1} more</p>
          )}
          {p.image && (
            <figure className="project__figure">
              <img src={url(p.image.src)} alt={p.image.alt} width="72" height="72" loading="lazy" />
              <figcaption className="mono">{p.image.caption}</figcaption>
            </figure>
          )}
          <div className="project__details" id={detailsId} hidden={!isOpen}>
            <ul className="project__points">
              {p.points.map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
            {p.next && <p className="project__next mono">{p.next}</p>}
          </div>
          <button
            type="button"
            className="project__more mono"
            aria-expanded={isOpen}
            aria-controls={detailsId}
            onClick={() => toggleCard(p.name)}
          >
            {isOpen ? "show less" : `read more · ${p.points.length} details`}
          </button>
          <ul className="project__tags" aria-label="Skills used">
            {p.tags.map((t) => <li key={t} className="mono">{t}</li>)}
          </ul>
          {p.links?.length > 0 && (
            <p className="project__links">
              {p.links.map((l) => (
                <a key={l.url} href={l.url} {...(/^https?:/.test(l.url) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l.label}</a>
              ))}
            </p>
          )}
        </article>
        );
      })}
    </div>

      {/* a quiet way to the coursework page: findable, not shouted */}
      <a className="road__more mono projects-school" href="/school">coursework</a>

      <dialog
        ref={dialogRef}
        className="shot"
        onClose={() => setShot(null)}
        onClick={(e) => { if (e.target === dialogRef.current) setShot(null); }}
      >
        {current && (
          <figure className="shot__figure">
            <img src={url(current.src)} alt={current.caption} />
            <figcaption>
              <span className="mono">{String(shot.index + 1).padStart(2, "0")} / {String(shot.list.length).padStart(2, "0")}</span>
              {current.caption}
            </figcaption>
            <div className="shot__nav">
              <button type="button" onClick={() => setShot((s) => ({ ...s, index: (s.index - 1 + s.list.length) % s.list.length }))}>previous</button>
              <button type="button" onClick={() => setShot((s) => ({ ...s, index: (s.index + 1) % s.list.length }))}>next</button>
              <button type="button" onClick={() => setShot(null)}>close</button>
            </div>
          </figure>
        )}
      </dialog>
    </div>
  );
}
