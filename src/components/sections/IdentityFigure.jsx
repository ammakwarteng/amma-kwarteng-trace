import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./compositions.css";

/*
  The identity composition in About: an asymmetric, sculptural set of nine flowing Bézier curves
  (Amma's supplied geometry, unchanged), on a fine dot matrix inside four corner brackets.
  The linework draws itself in with GSAP when it comes into view, and draws again from the other
  end each time a state (01 Identity, 02 Authorization, 03 Governance) is chosen.
  Reduced motion shows the curves still.
*/

const W = 340, H = 260;
const CURVES = Array.from({ length: 9 }, (_, i) =>
  `M${111 + i * 5} ${174 + i * 3} C${72 + i * 9} ${105 - i * 7}, ${130 + i * 9} ${38 + i * 4}, ${184 + i * 6} ${72 + i * 6} S${255 - i * 4} ${160 + i * 5}, ${201 - i * 4} ${209 - i * 3}`);

const STATES = [
  {
    no: "01",
    title: "Identity",
    text: "Establishing who someone is: one unique account per person, proven at sign-in with strong authentication such as MFA before any access is granted.",
  },
  {
    no: "02",
    title: "Authorization",
    text: "Deciding what a verified identity may do. Roles grant only the access a job requires, following least privilege, and every request is checked against them.",
  },
  {
    no: "03",
    title: "Governance",
    text: "Keeping access correct over time: joiner, mover and leaver processes, regular access reviews and audit evidence showing who has access and why.",
  },
];

export default function IdentityFigure() {
  const [state, setState] = useState(0);
  const svgRef = useRef(null);
  const capRef = useRef(null);
  const shown = useRef(false);

  // keep the lines a fine 1px at any size (the drawing scales with the layout)
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ro = new ResizeObserver(() => {
      const w = svg.getBoundingClientRect().width;
      if (w) svg.style.setProperty("--sw", String(W / w));
    });
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);

  // draw the curves in once the artwork comes into view
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || matchMedia("(prefers-reduced-motion: reduce)").matches) { shown.current = true; return; }
    const paths = svg.querySelectorAll(".idf__c");
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      shown.current = true;
      gsap.to(paths, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.09 });
    }, { threshold: 0.35 });
    io.observe(svg);
    return () => { io.disconnect(); gsap.killTweensOf(paths); };
  }, []);

  // choosing a state redraws the linework, each state from a different end
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const svg = svgRef.current;
    const cap = capRef.current;
    if (!svg || !shown.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = svg.querySelectorAll(".idf__c");
    gsap.killTweensOf(paths);
    const from = state === 1 ? -1 : 1;
    gsap.fromTo(paths, { strokeDasharray: 1, strokeDashoffset: from },
      { strokeDashoffset: 0, duration: 1.3, ease: "power3.inOut", stagger: { each: 0.07, from: state === 2 ? "end" : "start" } });
    if (cap) gsap.fromTo(cap.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out", delay: 0.25 });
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
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${st.title} composition`}>
          <defs>
            <pattern id="idf-dots" width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="0.7" />
            </pattern>
          </defs>
          <rect className="idf__dots" x="16" y="16" width={W - 32} height={H - 32} fill="url(#idf-dots)" />
          {/* the four outer corner brackets only */}
          <path className="idf__reg" d={`M4 20V4h16M${W - 20} 4h16v16M${W - 4} ${H - 20}v16h-16M20 ${H - 4}H4v-16`} />
          {CURVES.map((d, i) => <path key={i} className="idf__c" d={d} pathLength="1" />)}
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
