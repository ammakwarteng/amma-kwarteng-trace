import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./compositions.css";

/*
  The identity composition in About: one set of SVG shapes that rearranges into three states.
    01 Identity: concentric circles around a solid verification point.
    02 Authorization: squares, each turned a little further, around a solid square.
    03 Governance: radial lines set evenly around a single circular boundary.
  The same seven outlines, centre mark and 48 rays are reused in every state, so moving between
  states is one continuous change of size, corner radius, rotation and opacity (GSAP). A fine dot
  matrix and the TRACE registration marks sit behind. Reduced motion switches states instantly.
*/

const C = 200;                    // centre of the 400 x 400 drawing
const N = 7;                      // outlines
const RAYS = 48;

const STATES = [
  {
    no: "01",
    title: "Identity",
    text: "Establishing who someone is: one unique account per person, proven at sign-in with strong authentication such as MFA before any access is granted.",
    shape: (i) => { const s = 46 + i * 46; return { s, r: s / 2, rot: 0, o: 1 }; },
    core: { s: 12, r: 6, o: 1 },
    ray: () => ({ a: 0, b: 0, o: 0 }),
  },
  {
    no: "02",
    title: "Authorization",
    text: "Deciding what a verified identity may do. Roles grant only the access a job requires, following least privilege, and every request is checked against them.",
    shape: (i) => { const s = 52 + i * 34; return { s, r: 0, rot: i * 7.5, o: 1 }; },
    core: { s: 34, r: 0, o: 1 },
    ray: () => ({ a: 0, b: 0, o: 0 }),
  },
  {
    no: "03",
    title: "Governance",
    text: "Keeping access correct over time: joiner, mover and leaver processes, regular access reviews and audit evidence showing who has access and why.",
    shape: (i) => (i === 0 ? { s: 128, r: 64, rot: 0, o: 1 } : { s: 128, r: 64, rot: 0, o: 0 }),
    core: { s: 6, r: 3, o: 1 },
    // every fourth ray runs longer, so the ring reads as measured rather than decorative
    ray: (k) => ({ a: 80, b: k % 4 === 0 ? 176 : 146, o: 1 }),
  },
];

const rectAttr = ({ s, r }) => ({ x: C - s / 2, y: C - s / 2, width: s, height: s, rx: r, ry: r });

export default function IdentityFigure() {
  const [state, setState] = useState(0);
  const svgRef = useRef(null);
  const capRef = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const st = STATES[state];
    const still = first.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.current = false;
    const shapes = svg.querySelectorAll(".idf__s");
    const core = svg.querySelector(".idf__core");
    const rays = svg.querySelectorAll(".idf__r");
    const go = (el, vars, extra) => (still ? gsap.set(el, vars) : gsap.to(el, { ...vars, ...extra }));
    gsap.killTweensOf([...shapes, core, ...rays]);
    shapes.forEach((el, i) => {
      const v = st.shape(i);
      go(el, { attr: rectAttr(v), rotation: v.rot, svgOrigin: `${C} ${C}`, opacity: v.o },
        { duration: 1.25, ease: "expo.inOut", delay: (state === 0 ? i : N - 1 - i) * 0.035 });
    });
    go(core, { attr: rectAttr(st.core), opacity: st.core.o }, { duration: 1.1, ease: "expo.inOut", delay: 0.15 });
    rays.forEach((el, k) => {
      const v = st.ray(k);
      go(el, { attr: { y1: C - v.a, y2: C - v.b }, opacity: v.o },
        { duration: 0.9, ease: v.o ? "expo.out" : "power2.in", delay: v.o ? 0.45 + (k % 12) * 0.018 : 0 });
    });
    // the caption changes with a short lift
    const cap = capRef.current;
    if (cap && !still) gsap.fromTo(cap.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out", delay: 0.25 });
  }, [state]);

  const st = STATES[state];
  return (
    <figure className="idf" aria-label="Identity, authorization and governance">
      <div className="idf__nav" role="group" aria-label="Choose a state">
        {STATES.map((s, i) => (
          <button key={s.no} type="button" className={`idf__btn mono ${i === state ? "is-on" : ""}`}
            aria-pressed={i === state} aria-label={`${s.no} ${s.title}`} onClick={() => setState(i)}>
            {s.no}
          </button>
        ))}
      </div>
      <div className="idf__art">
        <svg ref={svgRef} viewBox="0 0 400 400" role="img" aria-label={`${st.title} composition`}>
          <defs>
            <pattern id="idf-dots" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="0.8" />
            </pattern>
          </defs>
          <rect className="idf__dots" x="18" y="18" width="364" height="364" fill="url(#idf-dots)" />
          {/* registration: corner brackets and centre ticks on each edge */}
          <path className="idf__reg" d="M4 22V4h18M378 4h18v18M396 378v18h-18M22 396H4v-18M200 0v12M200 388v12M0 200h12M388 200h12" />
          {Array.from({ length: RAYS }, (_, k) => (
            <line key={k} className="idf__r" x1={C} y1={C} x2={C} y2={C} transform={`rotate(${(k * 360) / RAYS} ${C} ${C})`} />
          ))}
          {Array.from({ length: N }, (_, i) => <rect key={i} className="idf__s" />)}
          <rect className="idf__core" />
        </svg>
      </div>
      <figcaption className="idf__cap" ref={capRef} aria-live="polite">
        <span className="idf__no mono">{st.no}</span>
        <span className="idf__title">{st.title}</span>
        <span className="idf__text">{st.text}</span>
      </figcaption>
    </figure>
  );
}
