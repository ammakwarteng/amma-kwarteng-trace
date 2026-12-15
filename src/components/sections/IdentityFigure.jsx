import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./compositions.css";

/*
  The IAM collection in About: four compositions, one per state, drawn in the same hand as the
  Identity piece (Amma's nine Bezier curves, unchanged): fine 1px linework, contour families,
  negative space, on a sparse dot field inside four corner brackets.
    01 Identity       nine flowing curves
    02 Authentication two forms (a circle and a diamond) sliding together until the circle sits
                      exactly inside the diamond
    03 Authorization  a receding archway: a wall line with one deliberate opening, and a single
                      path that passes through it
    04 Governance     a balanced matrix of outlined and solid marks, crossed by a review hairline
  Each piece draws itself in with GSAP when it comes into view and when its state is chosen.
  Reduced motion shows them still.
*/

const W = 340, H = 260;
const CX = 170, CY = 130;

// 01 Identity: Amma's supplied geometry, unchanged
const CURVES = Array.from({ length: 9 }, (_, i) =>
  `M${111 + i * 5} ${174 + i * 3} C${72 + i * 9} ${105 - i * 7}, ${130 + i * 9} ${38 + i * 4}, ${184 + i * 6} ${72 + i * 6} S${255 - i * 4} ${160 + i * 5}, ${201 - i * 4} ${209 - i * 3}`);

// 02 Authentication: a circle family and a diamond family; aligned, the circle is inscribed in the diamond
const RINGS = Array.from({ length: 5 }, (_, i) => ({ cx: CX - 4 + i * 2, cy: CY + 3 - i * 1.5, r: 66 - i * 1.4 }));
const DIAMONDS = Array.from({ length: 3 }, (_, j) => {
  const x = CX + 3 - j * 3, y = CY - 2 + j * 2, h = 94 - j * 2.5;
  return `M${x} ${y - h}L${x + h} ${y}L${x} ${y + h}L${x - h} ${y}Z`;
});

// 03 Authorization: nested arches receding toward a point, one gap in the wall, one path through it
const VP = { x: 204, y: 150 };
const arch = (s) => {
  const cx = VP.x + (CX - VP.x) * s, w = 120 * s, base = VP.y + (226 - VP.y) * s, top = VP.y + (44 - VP.y) * s;
  const r = w / 2;
  return `M${cx - r} ${base}V${top + r}A${r} ${r} 0 0 1 ${cx + r} ${top + r}V${base}`;
};
const ARCHES = [1, 0.74, 0.52, 0.34].map(arch);
const WALL = ["M26 226H110", "M230 226H314"];
const INNER = { x: VP.x + (CX - VP.x) * 0.34, y: VP.y + (226 - VP.y) * 0.34 };
// the one path: from in front of the wall, through the opening, to the innermost arch
const THROUGH = `M100 242C136 242 158 236 168 226S${INNER.x - 4} ${INNER.y + 14} ${INNER.x} ${INNER.y}`;

// 04 Governance: a 4 x 3 matrix, four marks solid, balanced about the centre
const COLS = [89, 143, 197, 251], ROWS = [76, 130, 184];
const SOLID = new Set(["1-0", "2-1", "3-1", "0-2"]);
const MARKS = ROWS.flatMap((y, r) => COLS.map((x, c) => ({ x, y, solid: SOLID.has(`${c}-${r}`) })));

const STATES = [
  {
    no: "01",
    title: "Identity",
    text: "Establishing who someone is: one unique account per person, proven at sign-in with strong authentication such as MFA before any access is granted.",
  },
  {
    no: "02",
    title: "Authentication",
    text: "Proving a person is who they claim to be at sign-in: something they know, have or are, combined through MFA so a stolen password alone is not enough.",
  },
  {
    no: "03",
    title: "Authorization",
    text: "Deciding what a verified identity may do. Roles grant only the access a job requires, following least privilege, and every request is checked against them.",
  },
  {
    no: "04",
    title: "Governance",
    text: "Keeping access correct over time: joiner, mover and leaver processes, regular access reviews and audit evidence showing who has access and why.",
  },
];

function Art({ state }) {
  if (state === 1) return (
    <g className="idf__piece">
      <g className="idf__a">{RINGS.map((c, i) => <circle key={i} className="idf__c" cx={c.cx} cy={c.cy} r={c.r} pathLength="1" />)}</g>
      <g className="idf__b">{DIAMONDS.map((d, i) => <path key={i} className="idf__c" d={d} pathLength="1" />)}</g>
    </g>
  );
  if (state === 2) return (
    <g className="idf__piece">
      {WALL.map((d) => <path key={d} className="idf__c" d={d} pathLength="1" />)}
      {ARCHES.map((d) => <path key={d} className="idf__c" d={d} pathLength="1" />)}
      <path className="idf__c idf__path" d={THROUGH} pathLength="1" />
    </g>
  );
  if (state === 3) return (
    <g className="idf__piece">
      <path className="idf__c" d={`M58 ${ROWS[1]}H282`} pathLength="1" />
      <path className="idf__c" d={`M${COLS[2]} 46V214`} pathLength="1" />
      {MARKS.map((m) => (
        <circle key={`${m.x}-${m.y}`} className={`idf__c idf__m ${m.solid ? "is-solid" : ""}`} cx={m.x} cy={m.y} r="13" pathLength="1" />
      ))}
    </g>
  );
  return <g className="idf__piece">{CURVES.map((d, i) => <path key={i} className="idf__c" d={d} pathLength="1" />)}</g>;
}

// a line is hidden until its own draw starts, so no round end-cap dots show while it waits
function draw(tl, targets, vars, at) {
  const { stagger, ...rest } = vars;
  tl.to(targets, { strokeDashoffset: 0, stagger, ...rest }, at);
  tl.to(targets, { opacity: 1, duration: 0.01, stagger }, at);
}

// draws the current piece in; `again` is true when a state is chosen (not the first reveal)
function play(svg, state, again) {
  const lines = svg.querySelectorAll(".idf__c");
  const tl = gsap.timeline();
  gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 });
  if (state === 0) {
    draw(tl, lines, again
      ? { duration: 1.3, ease: "power3.inOut", stagger: 0.07 }
      : { duration: 1.6, ease: "power2.inOut", stagger: 0.09 }, 0);
  } else if (state === 1) {
    const a = svg.querySelector(".idf__a"), b = svg.querySelector(".idf__b");
    draw(tl, lines, { duration: 1.2, ease: "power2.inOut", stagger: 0.06 }, 0);
    tl.fromTo(a, { x: -78 }, { x: 0, duration: 1.8, ease: "power3.inOut" }, 0.15)
      .fromTo(b, { x: 78 }, { x: 0, duration: 1.8, ease: "power3.inOut" }, 0.15);
  } else if (state === 2) {
    const path = svg.querySelector(".idf__path");
    const rest = [...lines].filter((l) => l !== path);
    draw(tl, rest, { duration: 1.2, ease: "power2.inOut", stagger: 0.12 }, 0);
    draw(tl, path, { duration: 1.4, ease: "power2.inOut" }, 0.8);
  } else {
    const marks = svg.querySelectorAll(".idf__m");
    const solids = svg.querySelectorAll(".idf__m.is-solid");
    const hair = [...lines].filter((l) => !l.classList.contains("idf__m"));
    gsap.set(solids, { fillOpacity: 0 });
    draw(tl, hair, { duration: 1.2, ease: "power2.inOut", stagger: 0.1 }, 0);
    draw(tl, marks, { duration: 0.9, ease: "power2.inOut", stagger: { each: 0.05, from: "center", grid: [3, 4] } }, 0.2);
    tl.to(solids, { fillOpacity: 1, duration: 0.6, ease: "power2.out", stagger: 0.12 }, 1.1);
  }
  return tl;
}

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

  // draw the piece in once the artwork comes into view, and again whenever a state is chosen
  const tlRef = useRef(null);
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || reduce()) { shown.current = true; return; }
    gsap.set(svg.querySelectorAll(".idf__c"), { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      shown.current = true;
      tlRef.current = play(svg, stateRef.current, false);
    }, { threshold: 0.35 });
    io.observe(svg);
    return () => { io.disconnect(); tlRef.current?.kill(); };
  }, []);

  const stateRef = useRef(state);
  const first = useRef(true);
  useLayoutEffect(() => {
    stateRef.current = state;
    if (first.current) { first.current = false; return; }
    const svg = svgRef.current;
    const cap = capRef.current;
    if (!svg || !shown.current || reduce()) return;
    tlRef.current?.kill();
    tlRef.current = play(svg, state, true);
    if (cap) gsap.fromTo(cap.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out", delay: 0.25 });
  }, [state]);

  const st = STATES[state];
  return (
    <figure className="idf" aria-label="Identity, authentication, authorization and governance">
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
            <pattern id="idf-dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="0.6" />
            </pattern>
          </defs>
          <rect className="idf__dots" x="16" y="16" width={W - 32} height={H - 32} fill="url(#idf-dots)" />
          {/* the four outer corner brackets only */}
          <path className="idf__reg" d={`M4 20V4h16M${W - 20} 4h16v16M${W - 4} ${H - 20}v16h-16M20 ${H - 4}H4v-16`} />
          <Art key={state} state={state} />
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
