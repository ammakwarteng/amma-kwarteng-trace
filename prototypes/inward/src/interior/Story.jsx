import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "../../../../src/data/content.js";

gsap.registerPlugin(ScrollTrigger);

/*
  Identity in practice (Amma, December 2026): a continuous horizontal gallery of the labs, each a large screenshot
  from the lab with its title underneath, and each lab's own page told as Build, Break, Learn. Every word and
  every screenshot is the lab's own (src/data/content.js); a lab's points and pictures are only placed.
*/
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const BASE = import.meta.env.BASE_URL;

// the screenshot each lab opens with, and the size of every screenshot used (so the layout never jumps)
export const COVER = {
  "entra-id-mfa-lab": "projects/entra-lab/26.webp",
  "okta-mfa-lab": "projects/okta-lab/okta-02.webp",
  "keycloak-sso-lab": "projects/keycloak-lab/07.webp",
  "active-directory-lab": "projects/ad-lab/06.webp",
};
const SIZE = {
  "projects/okta-lab/okta-02.webp": [1125, 2305], "projects/okta-lab/okta-04.webp": [1918, 803], "projects/okta-lab/okta-06.webp": [1918, 803],
  "projects/okta-lab/okta-11.webp": [1918, 827], "projects/keycloak-lab/07.webp": [1281, 800], "projects/ad-lab/06.webp": [1024, 768],
};
Object.assign(SIZE, {
  "projects/entra-lab/01.webp": [1912, 876], "projects/entra-lab/02.webp": [1918, 873], "projects/entra-lab/08.webp": [1909, 876],
  "projects/entra-lab/11.webp": [1915, 876], "projects/entra-lab/12.webp": [1915, 876], "projects/entra-lab/17.webp": [1920, 878],
  "projects/entra-lab/21.webp": [947, 185], "projects/entra-lab/23.webp": [947, 1938],
  "projects/okta-lab/okta-08.webp": [1918, 874], "projects/okta-lab/okta-10.webp": [1918, 874],
  "projects/okta-lab/okta-13.webp": [1918, 874], "projects/keycloak-lab/03.webp": [1281, 800], "projects/keycloak-lab/sso-02.webp": [1600, 783],
  "projects/ad-lab/10.webp": [1024, 768], "projects/ad-lab/13.webp": [1024, 768],
});
const size = (src) => SIZE[src] || (src.includes("entra-lab") ? [1918, 876] : src.includes("okta-lab") ? [1918, 874] : src.includes("ad-lab") ? [1024, 768]
  : /sso-0[125]/.test(src) ? [1600, 783] : [1280, 800]);

/* ---------------------------------------------------------------- the gallery */
// Each lab is an exhibit (Amma, December 2026): its title set large inside its own composition, with its own
// screenshots layered at different sizes and asymmetric positions; no two labs are composed alike, and every exhibit
// has the same footprint. Positions are in units of the exhibit's height (u). Overlaps cover only an empty edge of
// the screenshot behind. d is the depth of the gentle sideways parallax; the cover is the screenshot that grows
// into the lab's page. m: the same exhibit recomposed for a phone, in units of the exhibit's width.
const EXHIBIT = {
  "entra-id-mfa-lab": { w: 166, h: 94, m: [100, 146], title: { x: 0, y: 59, s: 8, m: [0, 114, 9.5], lines: ["Entra ID MFA", "& Sign-In", "Troubleshooting"] }, shots: [
    { src: "projects/entra-lab/28.webp", x: 74, y: 57, w: 92, m: [34, 52, 66], d: 0.03 },
    { src: COVER["entra-id-mfa-lab"], x: 0, y: 0, w: 106, m: [0, 0, 100], cover: true, d: 0 },
    { src: "projects/entra-lab/23.webp", x: 112, y: 0, w: 27, m: [0, 50, 30], d: -0.035 },
  ] },
  "okta-mfa-lab": { w: 166, h: 94, m: [100, 142], title: { x: 118, y: 62, s: 8.5, m: [0, 100, 13], lines: ["Okta MFA", "& Sign-On", "Policy Lab"] }, shots: [
    { src: "projects/okta-lab/okta-08.webp", x: 30, y: 0, w: 122, m: [50, 4, 50], d: 0.03 },
    { src: COVER["okta-mfa-lab"], x: 0, y: 12, w: 40, m: [0, 0, 46], d: 0, cover: true },
    { src: "projects/okta-lab/okta-10.webp", x: 46, y: 62, w: 66, m: [50, 30, 50], d: -0.035 },
  ] },
  "keycloak-sso-lab": { w: 166, h: 94, m: [100, 130], title: { x: 0, y: 0, s: 11.5, m: [0, 0, 13], lines: ["Keycloak SSO", "& MFA Lab"] }, shots: [
    { src: COVER["keycloak-sso-lab"], x: 18, y: 28, w: 98, d: 0, m: [0, 29, 100], cover: true },
    { src: "projects/keycloak-lab/03.webp", x: 106, y: 0, w: 60, m: [51, 93, 49], d: 0.035 },
    { src: "projects/keycloak-lab/sso-02.webp", x: 116, y: 56, w: 50, m: [0, 97, 50], d: -0.03 },
  ] },
  "active-directory-lab": { w: 166, h: 94, m: [100, 126], title: { x: 118, y: 44, s: 9, m: [52, 88, 10], lines: ["Active", "Directory", "Home Lab"] }, shots: [
    { src: "projects/ad-lab/10.webp", x: 0, y: 0, w: 70, m: [0, 0, 64], d: 0.03 },
    { src: COVER["active-directory-lab"], x: 34, y: 32, w: 82, m: [28, 28, 72], d: 0, cover: true },
    { src: "projects/ad-lab/13.webp", x: 118, y: 0, w: 46, m: [0, 85, 48], d: -0.035 },
  ] },
};
// The exhibition drifts (Amma, December 2026): the labs move slowly and continuously to the left, one after another
// without end, like a moving gallery; no stops and no play button. It eases to a halt while it is hovered, focused
// or handled, and while a lab's page is open, and starts again gently. It can be dragged with a mouse or a finger,
// scrolled sideways on a trackpad, moved with the arrow keys or with the rose bar beneath it. It never takes the
// page's vertical scroll. With reduced motion it does not drift; everything else still works.
const SPEED = 34, AFTER = 2500, COPIES = 3;
const mod = (a, n) => ((a % n) + n) % n;
export function Gallery({ onOpen, hold = false }) {
  const root = useRef(null), pin = useRef(null), track = useRef(null), bar = useRef(null), thumb = useRef(null), ghost = useRef(null);
  const [still] = useState(reduced);
  const st = useRef({ p: 0, v: 0, speed: 0, hover: false, focus: false, busy: 0, seen: false, drag: null, moved: false, tween: null });
  const holdRef = useRef(hold);
  holdRef.current = hold;
  useEffect(() => { st.current.busy = Date.now(); if (hold) { st.current.tween?.kill(); st.current.v = 0; } }, [hold]);

  useEffect(() => {
    const el = pin.current, tr = track.current, s = st.current;
    const all = [...tr.children], n = all.length / COPIES, first = all.slice(n, 2 * n); // the middle copy is the real one
    const layers = [...tr.querySelectorAll("[data-depth]")];
    let setW = 1, raf = 0, last = performance.now();
    const centre = (i) => first[i].offsetLeft - first[0].offsetLeft; // p that puts lab i in the middle
    const measure = () => { setW = all[n].offsetLeft - all[0].offsetLeft || 1; render(); };
    const nearest = () => {
      const m = mod(s.p, setW);
      let best = 0, bd = Infinity;
      first.forEach((_, i) => { const d = Math.abs(((m - centre(i) + setW / 2) % setW + setW) % setW - setW / 2); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    const render = () => {
      const pw = el.clientWidth, w0 = first[0].offsetWidth, m = mod(s.p, setW);
      const tx = pw / 2 - (first[0].offsetLeft + w0 / 2) - m;
      tr.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
      all.forEach((li) => {
        const l = li.offsetLeft + tx;
        if (still || (l < pw * 0.92 && l + li.offsetWidth > pw * 0.05)) li.classList.add("is-in");
      });
      if (!still) layers.forEach((ly) => {
        const li = ly.closest("li"), c = li.offsetLeft + tx + li.offsetWidth / 2 - pw / 2;
        if (Math.abs(c) < pw * 1.5) ly.style.transform = `translate3d(${(-c * +ly.dataset.depth).toFixed(1)}px, 0, 0)`;
      });
      const f = Math.min(1, pw / setW), k = m / setW;
      thumb.current.style.cssText = `left:${k * 100}%;width:${f * 100}%`;
      ghost.current.style.cssText = `left:${(k - 1) * 100}%;width:${f * 100}%`;
      bar.current.setAttribute("aria-valuenow", String(Math.round(k * 100)));
      bar.current.setAttribute("aria-valuetext", projects[nearest()]?.name || "");
    };
    const calm = () => !s.hover && !s.focus && !s.drag && !holdRef.current && Date.now() - s.busy > AFTER;
    const frame = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (s.seen && document.visibilityState === "visible") {
        const target = !still && calm() && !s.tween ? SPEED : 0;
        s.speed += (target - s.speed) * Math.min(1, dt / 0.7); // eases in and out, never jumps
        if (!s.drag && !s.tween) { s.p += s.v * dt; s.v *= Math.pow(0.04, dt); if (Math.abs(s.v) < 4) s.v = 0; }
        s.p += s.speed * dt;
        render();
      }
      raf = requestAnimationFrame(frame);
    };
    const busy = () => { s.busy = Date.now(); };
    const go = (i, dur = 0.9) => {
      busy(); s.tween?.kill(); s.v = 0;
      const m = mod(s.p, setW), c = centre(((i % n) + n) % n);
      let d = c - m; if (d > setW / 2) d -= setW; if (d < -setW / 2) d += setW;
      if (still) { s.p += d; render(); return; }
      s.tween = gsap.to(s, { p: s.p + d, duration: dur, ease: "power2.inOut", onUpdate: render, onComplete: () => { s.tween = null; busy(); } });
    };
    // trackpad: sideways scrolling moves the row; up and down is left to the page
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); busy(); s.tween?.kill(); s.tween = null; s.v = 0; s.p += e.deltaX; render();
    };
    // dragging, with a mouse or a finger (a finger moving up or down still scrolls the page)
    const down = (e) => {
      if (e.button !== 0) return;
      busy(); s.tween?.kill(); s.tween = null;
      s.drag = { x: e.clientX, p: s.p, t: performance.now(), lx: e.clientX, id: e.pointerId }; s.v = 0; s.moved = false;
    };
    const move = (e) => {
      const d = s.drag; if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      if (!s.moved && Math.abs(dx) > 6) { s.moved = true; el.classList.add("is-dragging"); try { el.setPointerCapture(d.id); } catch {} }
      if (!s.moved) return;
      const now = performance.now(), ddt = Math.max(1, now - d.t) / 1000;
      s.v = 0.8 * s.v + 0.2 * (-(e.clientX - d.lx) / ddt); d.t = now; d.lx = e.clientX;
      s.p = d.p - dx; render();
    };
    const up = (e) => {
      const d = s.drag; if (!d || e.pointerId !== d.id) return;
      s.drag = null; el.classList.remove("is-dragging"); busy();
      if (e.type === "pointercancel") s.v = 0;
    };
    const click = (e) => { if (s.moved) { e.preventDefault(); e.stopPropagation(); s.moved = false; } };
    const enter = (e) => { if (e.pointerType === "mouse") s.hover = true; };
    const leave = () => { s.hover = false; };
    const fin = () => { s.focus = true; };
    const fout = (e) => { if (!root.current.contains(e.relatedTarget)) s.focus = false; };
    const focusLab = (e) => { const li = e.target.closest?.(".ix-ex"); if (li && first.includes(li)) go(first.indexOf(li)); };
    const key = (e) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const i = nearest(), j = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : i + (e.key === "ArrowRight" ? 1 : -1);
      go(j);
      if (e.target.closest(".ix-ex")) first[((j % n) + n) % n].querySelector("a").focus({ preventScroll: true });
    };
    // the rose bar: drag along it, or click a place on it
    const bdown = (e) => {
      busy(); s.tween?.kill(); s.tween = null; s.v = 0; bar.current.setPointerCapture(e.pointerId);
      const r = bar.current.getBoundingClientRect(), f = Math.min(1, el.clientWidth / setW);
      const at = (cx) => { const k = (cx - r.left) / r.width - f / 2; s.p += (mod(k, 1) * setW - mod(s.p, setW)); render(); };
      at(e.clientX);
      const bm = (ev) => { busy(); at(ev.clientX); };
      const bu = () => { bar.current.removeEventListener("pointermove", bm); bar.current.removeEventListener("pointerup", bu); busy(); };
      bar.current.addEventListener("pointermove", bm); bar.current.addEventListener("pointerup", bu);
    };
    const io = new IntersectionObserver(([en]) => { s.seen = en.isIntersecting; last = performance.now(); }, { threshold: 0.15 });
    io.observe(el);
    const imgs = [...tr.querySelectorAll("img")];
    imgs.forEach((i) => i.addEventListener("load", measure));
    measure();
    raf = requestAnimationFrame(frame);
    const r = root.current, b = bar.current;
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    r.addEventListener("pointerenter", enter); r.addEventListener("pointerleave", leave);
    r.addEventListener("focusin", fin); r.addEventListener("focusout", fout);
    tr.addEventListener("focusin", focusLab); r.addEventListener("keydown", key);
    b.addEventListener("pointerdown", bdown);
    addEventListener("resize", measure); addEventListener("interior:arrive", measure);
    return () => {
      cancelAnimationFrame(raf); s.tween?.kill(); io.disconnect();
      imgs.forEach((i) => i.removeEventListener("load", measure));
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      r.removeEventListener("pointerenter", enter); r.removeEventListener("pointerleave", leave);
      r.removeEventListener("focusin", fin); r.removeEventListener("focusout", fout);
      tr.removeEventListener("focusin", focusLab); r.removeEventListener("keydown", key);
      b.removeEventListener("pointerdown", bdown);
      removeEventListener("resize", measure); removeEventListener("interior:arrive", measure);
    };
  }, [still]);

  const list = projects.filter((p) => EXHIBIT[p.slug]);
  return (
    <div ref={root} className="ix-gal" role="region" aria-roledescription="carousel" aria-label="Projects">
      <span className="ix-light ix-light--gal" aria-hidden="true" />
      <div ref={pin} className="ix-gal__pin">
        <ul ref={track} className="ix-gal__track">
          {Array.from({ length: COPIES }, (_, c) => list.map((p) => {
            const ex = EXHIBIT[p.slug], real = c === 1;
            const t = ex.title, lines = t.lines.join(" ") === p.name ? t.lines : [p.name];
            return (
              <li key={`${c}-${p.slug}`} className={`ix-ex ix-ex--${p.slug}`} aria-hidden={real ? undefined : "true"}
                style={{ "--w": ex.w, "--h": ex.h, "--mw": ex.m[0], "--mh": ex.m[1] }}>
                <a href={`#${p.slug}`} data-slug={real ? p.slug : undefined} tabIndex={real ? undefined : -1} draggable="false"
                  onClick={(e) => { e.preventDefault(); onOpen(p.slug, e.currentTarget); }}>
                  {ex.shots.map((sh, i) => {
                    const [w, h] = size(sh.src);
                    return (
                      <span key={sh.src} className="ix-ex__shot" data-depth={sh.d}
                        style={{ "--x": sh.x, "--y": sh.y, "--sw": sh.w, "--mx": sh.m[0], "--my": sh.m[1], "--msw": sh.m[2], "--i": i, zIndex: sh.cover ? 2 : i === 0 ? 1 : 3 }}>
                        <img src={BASE + sh.src} width={w} height={h} alt="" draggable="false" data-cover={sh.cover ? "" : undefined} style={{ aspectRatio: `${w} / ${h}` }} />
                      </span>
                    );
                  })}
                  <span className="ix-ex__title" style={{ "--x": t.x, "--y": t.y, "--s": t.s, "--mx": t.m[0], "--my": t.m[1], "--ms": t.m[2] }}>
                    {lines.map((l) => <span key={l} className="ix-ex__line"><span>{l}</span></span>)}
                  </span>
                </a>
              </li>
            );
          }))}
        </ul>
      </div>
      <div ref={bar} className="ix-gal__bar" role="slider" tabIndex={0} aria-label="Move through the projects" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <span className="ix-gal__rail"><span ref={thumb} className="ix-gal__thumb" /><span ref={ghost} className="ix-gal__thumb" /></span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- a lab's page */
// Build, Break, Learn: what the lab set out to do and what was configured, then "What happens when it fails?",
// then the outcome. Each entry places the lab's own points (by their index in its list) or its screenshots:
//   text  the points, beside the pictures, on the left or the right
//   layer related screenshots at different sizes and offsets; where one overlaps another it covers only an
//         empty corner of the one behind (a backdrop or white space), never what the screenshot documents
//   wide  one screenshot across the page, for detailed evidence; mask: revealed through a mask as it arrives
//   fail  the heading of the middle part;  next  the lab's closing line
export const STORY = {
  "entra-id-mfa-lab": [
    { t: "text", idx: [0, 1], side: "r" },
    { t: "layer", v: "a", shots: ["01", "02", "03"] },
    { t: "layer", v: "b", shots: ["04", "05"] },
    { t: "text", idx: [2], side: "l" },
    { t: "layer", v: "c", shots: ["06", "07"] },
    { t: "wide", shot: "08" },
    { t: "fail" },
    { t: "text", idx: [3], side: "l" },
    { t: "wide", shot: "09", mask: true },
    { t: "text", idx: [4], side: "r" },
    { t: "layer", v: "c", shots: ["10", "11"] },
    { t: "text", idx: [5], side: "l" },
    { t: "layer", v: "a", shots: ["12", "13", "14"] },
    { t: "wide", shot: "15" },
    { t: "text", idx: [6], side: "r" },
    { t: "layer", v: "b", shots: ["16", "17"] },
    { t: "layer", v: "a", shots: ["18", "19", "20"] },
    { t: "wide", shot: "21" },
    { t: "layer", v: "c", shots: ["22", "23"] },
    { t: "wide", shot: "24" },
    { t: "text", idx: [7], side: "l" },
    { t: "layer", v: "b", shots: ["25", "26"] },
    { t: "text", idx: [8], side: "r" },
    { t: "layer", v: "b", shots: ["27", "28"] },
    { t: "text", idx: [9], side: "l" },
    { t: "next" },
  ],
  "okta-mfa-lab": [
    { t: "text", idx: [0, 1], side: "r" },
    { t: "layer", v: "a", shots: ["okta-04", "okta-05", "okta-06"] },
    { t: "text", idx: [2, 3], side: "l" },
    { t: "layer", v: "c", shots: ["okta-08", "okta-07"] },
    { t: "text", idx: [4, 5], side: "r" },
    { t: "layer", v: "b", shots: ["okta-09", "okta-10"] },
    { t: "wide", shot: "okta-11" },
    { t: "fail" },
    { t: "text", idx: [6], side: "l" },
    { t: "text", idx: [7], side: "r" },
    { t: "wide", shot: "okta-12", mask: true },
    { t: "text", idx: [8], side: "l" },
    { t: "layer", v: "a", shots: ["okta-13", "okta-01"] },
    { t: "wide", shot: "okta-03", mask: true },
    { t: "text", idx: [9], side: "r" },
    { t: "next" },
  ],
  "keycloak-sso-lab": [
    { t: "text", idx: [0, 2], side: "r" },
    { t: "layer", v: "b", shots: ["03", "04"] },
    { t: "text", idx: [3, 4], side: "l" },
    { t: "layer", v: "c", shots: ["06", "05"] },
    { t: "text", idx: [5, 6], side: "r" },
    { t: "wide", shot: "01" },
    { t: "text", idx: [7, 11], side: "l" },
    { t: "layer", v: "b", shots: ["sso-03", "sso-04"] },
    { t: "fail" },
    { t: "text", idx: [1], side: "l" },
    { t: "wide", shot: "02", mask: true },
    { t: "text", idx: [8], side: "l" },
    { t: "text", idx: [9], side: "r" },
    { t: "wide", shot: "sso-05" },
    { t: "text", idx: [10], side: "r" },
    { t: "text", idx: [12], side: "l" },
    { t: "layer", v: "c", shots: ["sso-02", "sso-01"] },
    { t: "next" },
  ],
  "active-directory-lab": [
    { t: "text", idx: [0], side: "r" },
    { t: "wide", shot: "01" },
    { t: "text", idx: [2, 3], side: "l" },
    { t: "layer", v: "b", shots: ["04", "03"] },
    { t: "text", idx: [4], side: "r" },
    { t: "layer", v: "c", shots: ["05", "07"] },
    { t: "text", idx: [5], side: "l" },
    { t: "layer", v: "b", shots: ["08", "09"] },
    { t: "wide", shot: "10" },
    { t: "fail" },
    { t: "text", idx: [1], side: "l" },
    { t: "wide", shot: "02", mask: true },
    { t: "text", idx: [6], side: "r" },
    { t: "wide", shot: "11", mask: true },
    { t: "text", idx: [7], side: "l" },
    { t: "layer", v: "b", shots: ["13", "12"] },
    { t: "text", idx: [8], side: "r" },
    { t: "layer", v: "c", shots: ["14", "15"] },
    { t: "next" },
  ],
};
const DIR = { "entra-id-mfa-lab": "projects/entra-lab/", "okta-mfa-lab": "projects/okta-lab/", "keycloak-sso-lab": "projects/keycloak-lab/", "active-directory-lab": "projects/ad-lab/" };

function Shot({ p, src, depth = 0, className = "" }) {
  const g = p.gallery.find((x) => x.src === src);
  const [w, h] = size(src);
  return (
    <figure className={`ix-st__fig ${h > w ? "ix-st__fig--tall " : ""}${className}`} data-depth={depth || undefined}>
      <img src={BASE + src} width={w} height={h} alt={g?.caption || ""} loading="lazy" />
      {g && <figcaption>{g.caption}</figcaption>}
    </figure>
  );
}

export function StoryView({ slug, from, onClose }) {
  const p = projects.find((x) => x.slug === slug);
  const flow = STORY[slug], dir = DIR[slug];
  const view = useRef(null), hero = useRef(null), close = useRef(null), leaving = useRef(false);

  // the gallery's screenshot grows into the page's own; the rest of the page fades in around it
  useLayoutEffect(() => {
    close.current?.focus({ preventScroll: true });
    const v = view.current, fades = v.querySelectorAll("[data-fade]");
    if (reduced()) return;
    const r = (from?.querySelector("[data-cover]") || from?.querySelector("img"))?.getBoundingClientRect(), to = hero.current.getBoundingClientRect();
    const tl = gsap.timeline();
    tl.fromTo(v, { backgroundColor: "rgba(13,14,18,0)" }, { backgroundColor: "rgba(13,14,18,1)", duration: 0.6, ease: "power2.out" }, 0);
    if (r && r.width) {
      gsap.set(from, { visibility: "hidden" });
      tl.fromTo(hero.current, { x: r.left - to.left, y: r.top - to.top, scale: r.width / to.width, transformOrigin: "0 0" },
        { x: 0, y: 0, scale: 1, duration: 1.05, ease: "expo.inOut" }, 0);
    }
    tl.fromTo(fades, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.out", stagger: 0.06 }, r ? 0.75 : 0.2);
    return () => { tl.kill(); if (from) gsap.set(from, { visibility: "" }); };
  }, []);

  // depth (screenshots drift at different speeds as the page scrolls) and masked reveals; text never moves
  useEffect(() => {
    if (reduced()) return;
    const v = view.current, made = [];
    v.querySelectorAll("[data-depth]").forEach((el) => {
      const d = +el.dataset.depth;
      made.push(gsap.fromTo(el, { y: d }, { y: -d, ease: "none", scrollTrigger: { trigger: el, scroller: v, start: "top bottom", end: "bottom top", scrub: true } }));
    });
    v.querySelectorAll(".ix-st__mask").forEach((el) => {
      const img = el.querySelector("img");
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, scroller: v, start: "top 82%", once: true } });
      tl.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "expo.out" }, 0)
        .fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.6, ease: "expo.out" }, 0);
      made.push(tl);
    });
    return () => made.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
  }, []);

  // closing: the page's screenshot returns to its place in the gallery
  const leave = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (reduced() || !from) return onClose();
    const r = (from.querySelector("[data-cover]") || from.querySelector("img"))?.getBoundingClientRect(), to = hero.current.getBoundingClientRect(), v = view.current;
    const tl = gsap.timeline({ onComplete: () => { gsap.set(from, { visibility: "" }); onClose(); } });
    tl.to(v.querySelectorAll("[data-fade]"), { opacity: 0, duration: 0.35, ease: "power2.in" }, 0)
      .to(v, { backgroundColor: "rgba(13,14,18,0)", duration: 0.55, ease: "power2.in" }, 0.25);
    if (r && r.width) tl.to(hero.current, { x: r.left - to.left, y: r.top - to.top, scale: r.width / to.width, transformOrigin: "0 0", duration: 0.85, ease: "expo.inOut" }, 0);
  };
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") leave(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const [hw, hh] = size(COVER[slug]);
  const heroCap = p.gallery.find((g) => g.src === COVER[slug])?.caption || "";
  const src = (n) => `${dir}${n}.webp`;
  const block = (b, k) => {
    if (b.t === "text") return (
      <ul key={k} className={`ix-st__text ix-st__text--${b.side}`} data-fade>{b.idx.map((i) => <li key={i}>{p.points[i]}</li>)}</ul>
    );
    if (b.t === "layer") return (
      <div key={k} className={`ix-st__layer ix-st__layer--${b.v} ix-st__layer--n${b.shots.length}`} data-fade>
        {b.shots.map((s, i) => <Shot key={s} p={p} src={src(s)} depth={[0, 36, 18][i]} className={`ix-st__l${i + 1}`} />)}
      </div>
    );
    if (b.t === "wide") return b.mask
      ? <div key={k} className="ix-st__wide" data-fade><div className="ix-st__mask"><Shot p={p} src={src(b.shot)} /></div></div>
      : <div key={k} className="ix-st__wide" data-fade><Shot p={p} src={src(b.shot)} /></div>;
    if (b.t === "fail") return (
      <h3 key={k} className="ix-st__fail" data-fade><span>What happens</span><span>when it fails?</span></h3>
    );
    if (b.t === "next") return <p key={k} className="ix-st__next" data-fade>{p.next}</p>;
    return null;
  };

  return (
    <div ref={view} className="ix-view ix-st" role="dialog" aria-modal="true" aria-label={p.name}>
      <div className="ix-st__bar" data-fade>
        <button ref={close} type="button" className="ix-view__close mono-meta" onClick={leave}>Close</button>
      </div>
      <article className="ix-st__page">
        <header className="ix-st__head">
          <span className="ix-light ix-light--st" aria-hidden="true" />
          <h2 className="ix-st__title" data-fade>
            {p.name.split(" ").map((w, i) => <span key={i} className={w.includes("-") ? "ix-st__nb" : undefined}>{i ? " " : ""}{w}</span>)}
          </h2>
          <p className="ix-st__lead" data-fade>{p.summary}</p>
          <div className="ix-st__hero">
            <img ref={hero} src={BASE + COVER[slug]} width={hw} height={hh} alt={heroCap} />
            {heroCap && <p className="ix-st__cap" data-fade>{heroCap}</p>}
          </div>
        </header>
        {flow.map(block)}
      </article>
    </div>
  );
}
