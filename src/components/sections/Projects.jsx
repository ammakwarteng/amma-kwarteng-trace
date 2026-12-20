import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { projects } from "../../data/content.js";
import gsap from "gsap";
import KineticWords from "./KineticWords.jsx";
import "./sections.css";
import "./ProjectIndex.css";

const url = (src) => `${import.meta.env.BASE_URL}${src}`;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const desk = () => matchMedia("(hover: hover) and (min-width: 761px)").matches;

/*
  Projects as an index (December 2026 prototype): one row per lab, the title large.
  Laptop: hovering a title brings up a floating preview of that lab's lead screenshot that
  follows the cursor; moving between rows slides the preview to the next lab's picture.
  Phone: each lab is a large picture with its title, skills and summary underneath, and the
  picture reveals as it scrolls in. Choosing a lab opens its page: the picture grows to fill
  the screen first. Content lives in src/data/content.js.
*/
export default function Projects() {
  const listRef = useRef(null);
  const boxRef = useRef(null);   // the floating preview (laptop)
  const stripRef = useRef(null); // the pictures stacked inside it
  const [active, setActive] = useState(-1);
  const leads = projects.filter((p) => p.gallery?.length);

  // laptop: the preview follows the cursor with a little lag, and grows in and out
  useEffect(() => {
    const list = listRef.current, box = boxRef.current;
    if (!list || !box) return;
    gsap.set(box, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
    const lag = still() ? 0 : 0.55;
    const toX = gsap.quickTo(box, "x", { duration: lag, ease: "power3" });
    const toY = gsap.quickTo(box, "y", { duration: lag, ease: "power3" });
    let shown = false;
    const move = (e) => {
      if (!desk()) return;
      if (!shown) { gsap.set(box, { x: e.clientX, y: e.clientY }); enter(); }
      toX(e.clientX); toY(e.clientY);
    };
    const enter = () => {
      if (!desk()) return;
      shown = true;
      gsap.to(box, { scale: 1, autoAlpha: 1, duration: still() ? 0 : 0.5, ease: "power3.out", overwrite: "auto" });
    };
    const leave = () => {
      shown = false;
      setActive(-1);
      gsap.to(box, { scale: 0, autoAlpha: 0, duration: still() ? 0 : 0.4, ease: "power3.in", overwrite: "auto" });
    };
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerenter", enter);
    list.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", leave, { passive: true });
    return () => {
      list.removeEventListener("pointermove", move);
      list.removeEventListener("pointerenter", enter);
      list.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", leave);
    };
  }, []);

  // the stack of pictures slides to the lab under the cursor
  useEffect(() => {
    if (active < 0 || !stripRef.current) return;
    gsap.to(stripRef.current, { yPercent: -100 * active, duration: still() ? 0 : 0.7, ease: "power4.out", overwrite: true });
  }, [active]);

  // phone: each picture reveals from the bottom as it scrolls into view
  useEffect(() => {
    const list = listRef.current;
    if (!list || still()) return;
    const figs = [...list.querySelectorAll(".pidx__media")];
    const mm = gsap.matchMedia();
    mm.add("not ((hover: hover) and (min-width: 761px))", () => {
      gsap.set(figs, { clipPath: "inset(100% 0 0 0)" });
      gsap.set(figs.map((f) => f.firstChild), { scale: 1.18 });
      const io = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        io.unobserve(target);
        gsap.to(target, { clipPath: "inset(0% 0 0 0)", duration: 1.1, ease: "power4.inOut" });
        gsap.to(target.firstChild, { scale: 1, duration: 1.6, ease: "power3.out" });
      }), { rootMargin: "0px 0px -10% 0px" });
      figs.forEach((f) => io.observe(f));
      return () => io.disconnect();
    });
    return () => mm.revert();
  }, []);

  // opening a lab: its picture grows from where it is to fill the screen, then the page changes
  const open = (e, p) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || still()) return;
    const from = desk() ? boxRef.current : e.currentTarget.querySelector(".pidx__media");
    const r = from?.getBoundingClientRect();
    if (!r || !r.width) return;
    e.preventDefault();
    const cover = document.createElement("div");
    cover.className = "pidx__cover";
    cover.innerHTML = `<img src="${url(p.gallery[0].src)}" alt="">`;
    Object.assign(cover.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px` });
    document.body.appendChild(cover);
    if (desk()) gsap.set(boxRef.current, { autoAlpha: 0 });
    const href = e.currentTarget.href;
    gsap.timeline({ onComplete: () => { window.location.href = href; } })
      .to(cover, { top: 0, left: 0, width: "100vw", height: "100vh", duration: 0.9, ease: "power4.inOut" })
      .to(cover.firstChild, { opacity: 0, duration: 0.35, ease: "power1.in" }, "-=0.1");
  };

  // coming back with the browser's back button: clear the cover the page left behind
  useEffect(() => {
    const clear = () => document.querySelectorAll(".pidx__cover").forEach((c) => c.remove());
    addEventListener("pageshow", clear);
    return () => removeEventListener("pageshow", clear);
  }, []);

  return (
    <div className="projects-wrap">
      <KineticWords />
      <ol className="pidx" aria-label="Projects" ref={listRef}>
        {projects.map((p) => (
          <li key={p.name} className="pidx__item">
            <a
              className="pidx__link"
              href={`/projects/${p.slug}`}
              onPointerEnter={() => setActive(leads.indexOf(p))}
              onFocus={() => setActive(leads.indexOf(p))}
              onClick={(e) => open(e, p)}
            >
              {p.gallery?.length > 0 && (
                <figure className="pidx__media">
                  <img src={url(p.gallery[0].src)} alt="" width="1120" height="630" loading="lazy" />
                </figure>
              )}
              <h3 className="pidx__name"><span>{p.name}</span></h3>
              <p className="pidx__tags">{p.tags.join(", ")}</p>
              <p className="pidx__year mono">{p.year}</p>
              <p className="pidx__summary">{p.summary}</p>
            </a>
          </li>
        ))}
      </ol>

      {/* a quiet way to the coursework page: findable, not shouted */}
      <a className="road__more mono projects-school" href="/school">coursework</a>

      {createPortal(
        <div className="pidx__preview" ref={boxRef} aria-hidden="true">
          <div className="pidx__strip" ref={stripRef}>
            {leads.map((p) => <img key={p.name} src={url(p.gallery[0].src)} alt="" />)}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
