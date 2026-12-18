import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./narrative.css";

gsap.registerPlugin(ScrollTrigger);

/*
  The homepage story. Amma's two sentences, set in staggered lines, and a small set of cubes that
  live in the empty space beside the words and act them out as each word is read.

    "I like knowing who has access to what, and why."
        who         the crosshair appears, tied by a fine line to the word: an identity
        has access  lines reach out from it
        to what,    the cubes settle at the ends of the lines: the resources
        and why.    corner marks close around the whole group: governance
    "I break my own labs so I learn how to fix them."
        the group travels down with the reader; on "break" the lines cut and the cubes tumble apart
    Projects
        they assemble into one block; the crosshair locks onto it, and the block opens the projects.

  The art lives in the page itself (not a fixed layer), placed from where the words actually are,
  so it is part of the same composition on every screen size. Each moment is one scrubbed GSAP
  timeline that also reveals the words, so text and art move together and play back when
  scrolling up. Reduced motion: the block, the crosshair and all the words are shown still.
*/

const N = 12;
const RX = -26, RY = -38;   // the view every cube is seen from when at rest
const rad = (d) => (d * Math.PI) / 180;
// where a point of a resting block lands on screen (the same rotation the cubes use)
function iso(x, y, z) {
  const b = rad(RY), a = rad(RX);
  const x1 = x * Math.cos(b) + z * Math.sin(b), z1 = -x * Math.sin(b) + z * Math.cos(b);
  return { x: x1, y: y * Math.cos(a) - z1 * Math.sin(a), d: y * Math.sin(a) + z1 * Math.cos(a) };
}
// a fixed shuffle, so the loose moments look loose but are the same on every visit
const seq = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
const JIT = Array.from({ length: N }, () => ({ a: seq(), b: seq(), c: seq(), d: seq() }));

export default function Narrative() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const q = gsap.utils.selector(root);
    const cubes = q(".nv__cube"), boxes = q(".nv__box"), spins = q(".nv__spin");
    const lines = q(".nv__line"), tie = root.querySelector(".nv__tie"), frame = root.querySelector(".nv__frame");
    const hub = root.querySelector(".nv__hub"), enter = root.querySelector(".nv__enter");
    const [sayA, sayB] = q(".nv__say");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = () => matchMedia("(max-width: 760px)").matches;
    const L = {};   // layout, measured from the words

    // the free space that belongs to a sentence: beside its short lines, or below it on phones
    function region(say) {
      const o = root.getBoundingClientRect(), r = say.getBoundingClientRect();
      const lns = [...say.querySelectorAll(".nv__ln")].map((l) => l.getBoundingClientRect());
      const right = innerWidth - (parseFloat(getComputedStyle(say.parentElement).paddingRight) || 24);
      if (phone()) {
        const top = r.bottom - o.top + 18;
        return { x0: r.left - o.left, x1: right - o.left, y0: top, y1: top + innerHeight * 0.3 };
      }
      const from = Math.max(...lns.slice(1).map((l) => l.right)) - o.left + 48;
      return { x0: from, x1: right - o.left, y0: lns[0].top - o.top, y1: r.bottom - o.top };
    }
    function measure() {
      const o = root.getBoundingClientRect();
      L.u = phone() ? 20 : Math.max(24, Math.min(40, innerWidth * 0.024));
      L.A = region(sayA); L.B = region(sayB);
      const who = sayA.querySelector('[data-w="who"]').getBoundingClientRect();
      L.who = { x: who.right - o.left + 6, y: who.top - o.top + who.height * 0.62 };
      const e = enter.getBoundingClientRect();
      L.E = { x: e.left - o.left + e.width / 2, y: e.top - o.top + e.height / 2 };
    }
    const mid = (R) => ({ x: (R.x0 + R.x1) / 2, y: (R.y0 + R.y1) / 2, w: R.x1 - R.x0, h: R.y1 - R.y0 });
    // the hub of a group: left of centre beside the words, centred below them on phones
    const hubAt = (R) => { const m = mid(R); return { x: phone() ? m.x : R.x0 + m.w * 0.3, y: m.y }; };

    // the arrangements, as gsap vars for each cube (outer: place and size; inner: turn)
    const base = { rotationX: RX, rotationY: RY, rotationZ: 0 };
    const scatter = (R, i) => {
      const m = mid(R), j = JIT[i];
      return { o: { x: m.x + (j.a - 0.5) * m.w * 1.1, y: m.y + (j.b - 0.5) * m.h * 1.3, scale: 0.45 + j.c * 0.45 },
        i: { rotationX: RX + j.a * 160, rotationY: RY + j.b * 200, rotationZ: j.c * 90 } };
    };
    // six pairs on an ellipse round the hub: nearer ones larger, so the group has depth
    const pairs = (R, i) => {
      const m = mid(R), h = hubAt(R), g = Math.floor(i / 2), a = (g / 6) * Math.PI * 2 + 0.5;
      const rx = Math.min(m.w * 0.42, L.u * 6.5), ry = Math.min(m.h * 0.42, L.u * 3.6);
      const near = (Math.sin(a) + 1) / 2, s = 0.72 + near * 0.42;
      const off = i % 2 ? iso(1.04, 0, 0) : { x: 0, y: 0 };
      return { o: { x: h.x + Math.cos(a) * rx + off.x * L.u * s, y: h.y + Math.sin(a) * ry + off.y * L.u * s, scale: s, zIndex: 20 + Math.round(near * 40) },
        i: { ...base, rotationY: RY + (g % 3 - 1) * 8 } };
    };
    const broken = (R, i) => {
      const p = pairs(R, i).o, h = hubAt(R), j = JIT[i];
      const x = h.x + (p.x - h.x) * 1.3 + (j.a - 0.5) * L.u * 1.6;
      return { o: { x: Math.min(R.x1 - L.u, Math.max(R.x0 + L.u, x)), y: h.y + (p.y - h.y) * 1.45 + (j.b - 0.5) * L.u * 2.4, scale: p.scale * 0.9 },
        i: { rotationX: RX + 90 + j.c * 180, rotationY: RY + 120 + j.d * 160, rotationZ: j.a * 140 } };
    };
    const block = (i) => {
      const s = phone() ? 1.25 : 1.15, p = iso((i % 3) - 1, Math.floor(i / 6) - 0.5, (Math.floor(i / 3) % 2) - 0.5);   // screen y runs down
      return { o: { x: L.E.x + p.x * L.u * s, y: L.E.y + p.y * L.u * s, scale: s, zIndex: 100 + Math.round(p.d * 40) }, i: base };
    };

    // the lines follow the cubes as they move
    const draw = () => {
      const hx = gsap.getProperty(hub, "x"), hy = gsap.getProperty(hub, "y");
      lines.forEach((l, g) => {
        const c = cubes[g * 2];
        l.setAttribute("x1", hx); l.setAttribute("y1", hy);
        l.setAttribute("x2", gsap.getProperty(c, "x")); l.setAttribute("y2", gsap.getProperty(c, "y"));
      });
      if (L.who) { tie.setAttribute("x1", L.who.x); tie.setAttribute("y1", L.who.y); tie.setAttribute("x2", hx - 10); tie.setAttribute("y2", hy); }
    };
    // corner marks round the group: what oversight looks like
    const frameAt = (R) => {
      const h = hubAt(R), m = mid(R), w = Math.min(m.w * 0.5, L.u * 8.2), ht = Math.min(m.h * 0.5, L.u * 5), a = L.u * 0.9;
      const [l, r, t, b] = [h.x - w, h.x + w, h.y - ht, h.y + ht];
      frame.setAttribute("d", `M${l} ${t + a}V${t}H${l + a}M${r - a} ${t}H${r}V${t + a}M${r} ${b - a}V${b}H${r - a}M${l + a} ${b}H${l}V${b - a}`);
    };

    // a turn is split over two layers so the cube turns about its own vertical axis first, then
    // tilts toward the viewer (the order the block placement above assumes)
    const tilt = (r) => ({ rotationX: r.rotationX, rotationZ: r.rotationZ });
    const turn = (r) => ({ rotationY: r.rotationY });
    const setTurn = (i, r) => { gsap.set(boxes[i], tilt(r)); gsap.set(spins[i], turn(r)); };

    let ctx;
    const build = () => {
      ctx && ctx.revert();
      measure();
      ctx = gsap.context(() => {
        gsap.set(cubes, { xPercent: -50, yPercent: -50 });
        gsap.set(hub, { xPercent: -50, yPercent: -50 });
        if (still) {
          cubes.forEach((c, i) => { const s = block(i); gsap.set(c, s.o); setTurn(i, s.i); });
          gsap.set(hub, { ...L.E, "--lock": 1 });
          gsap.set([lines, tie, frame], { opacity: 0 });
          return;
        }
        const wordsA = sayA.querySelectorAll(".nv__w"), wordsB = sayB.querySelectorAll(".nv__w");
        gsap.set([wordsA, wordsB], { opacity: 0.12 });
        cubes.forEach((c, i) => { const s = scatter(L.A, i); gsap.set(c, { ...s.o, opacity: 0 }); setTurn(i, s.i); });
        const hA = hubAt(L.A);
        gsap.set(hub, { x: hA.x, y: hA.y, scale: 0, "--lock": 0 });
        gsap.set(lines, { strokeDashoffset: 1, opacity: 1 });
        gsap.set(tie, { strokeDashoffset: 1, opacity: 1 });
        frameAt(L.A); gsap.set(frame, { strokeDashoffset: 1, opacity: 1 });
        gsap.set(enter.querySelector("span"), { autoAlpha: 0 });
        draw();
        // each move states where it starts, so the timelines never pick up stale positions
        const move = (tl, to, R, at, dur, ease, from) => cubes.forEach((c, i) => {
          const s = to(R, i), t = at + i * 0.012;
          if (!from) {
            tl.to(c, { ...s.o, opacity: 1, duration: dur, ease }, t).to(boxes[i], { ...tilt(s.i), duration: dur, ease }, t).to(spins[i], { ...turn(s.i), duration: dur, ease }, t);
            return;
          }
          const f = from(i), no = { duration: dur, ease, immediateRender: false };
          tl.fromTo(c, { ...f.o, opacity: 1 }, { ...s.o, opacity: 1, ...no }, t)
            .fromTo(boxes[i], tilt(f.i), { ...tilt(s.i), ...no }, t).fromTo(spins[i], turn(f.i), { ...turn(s.i), ...no }, t);
        });
        const reveal = (tl, words, from, step) => words.forEach((w, k) => tl.to(w, { opacity: 1, duration: 0.18, ease: "none" }, from + k * step));

        // 1. "I like knowing who has access to what, and why."
        const a = gsap.timeline({ defaults: { ease: "power2.inOut" }, onUpdate: draw,
          scrollTrigger: { trigger: sayA, start: "top 85%", end: "bottom 45%", scrub: 0.7 } });
        reveal(a, wordsA, 0, 0.1);
        move(a, scatter, L.A, 0, 0.3, "power1.out");                                   // they drift in
        a.to(hub, { scale: 1, duration: 0.15, ease: "back.out(2)" }, 0.3)               // who
          .to(tie, { strokeDashoffset: 0, duration: 0.15 }, 0.32)
          .to(lines, { strokeDashoffset: 0, duration: 0.28, stagger: 0.03 }, 0.42);    // has access
        move(a, pairs, L.A, 0.5, 0.35);                                                 // to what,
        a.to(frame, { strokeDashoffset: 0, duration: 0.22 }, 0.86)                       // and why.
          .to({}, { duration: 0.1 });

        // 2. the group travels with the reader, then breaks on "break"
        const hB = hubAt(L.B);
        const b = gsap.timeline({ defaults: { ease: "power2.inOut" }, onUpdate: draw,
          scrollTrigger: { trigger: sayB, start: "top 72%", end: "bottom 40%", scrub: 0.7 } });
        const no = { immediateRender: false };
        b.fromTo(frame, { opacity: 1 }, { opacity: 0, duration: 0.15, ...no }, 0).fromTo(tie, { opacity: 1 }, { opacity: 0, duration: 0.15, ...no }, 0)
          .fromTo(hub, { x: hA.x, y: hA.y }, { x: hB.x, y: hB.y, duration: 0.35, ...no }, 0);
        move(b, pairs, L.B, 0, 0.35, undefined, (i) => pairs(L.A, i));
        reveal(b, wordsB, 0.3, 0.07);
        b.fromTo(lines, { opacity: 1 }, { opacity: 0, duration: 0.05, stagger: 0.02, ...no }, 0.4);   // break
        move(b, broken, L.B, 0.4, 0.3, "power2.out", (i) => pairs(L.B, i));
        b.to({}, { duration: 0.25 });

        // 3. how to fix them: one block, and the way into the projects
        const c = gsap.timeline({ defaults: { ease: "power3.inOut" },
          scrollTrigger: { trigger: enter, start: "top 95%", end: "center 55%", scrub: 0.7 } });
        cubes.forEach((cu, i) => {
          const s = block(i), f = broken(L.B, i);
          c.fromTo(cu, f.o, { ...s.o, duration: 0.7, ...no }, i * 0.02)
            .fromTo(boxes[i], tilt(f.i), { ...tilt(s.i), duration: 0.7, ...no }, i * 0.02)
            .fromTo(spins[i], turn(f.i), { ...turn(s.i), duration: 0.7, ...no }, i * 0.02);
        });
        c.fromTo(hub, { x: hB.x, y: hB.y }, { x: L.E.x, y: L.E.y, duration: 0.6, ...no }, 0.1)
          .to(hub, { "--lock": 1, duration: 0.3 }, 0.6)
          .to(enter.querySelector("span"), { autoAlpha: 1, duration: 0.25 }, 0.75);
      }, root);
    };

    build();
    // re-place everything from the words whenever the layout changes
    let t = 0;
    const onResize = () => { clearTimeout(t); t = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 150); };
    addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => { clearTimeout(t); removeEventListener("resize", onResize); ctx && ctx.revert(); };
  }, []);

  // a sentence in staggered lines; every word reveals on its own
  const say = (lines) => (
    <p className="nv__say">
      {lines.map((ln, i) => (
        <span key={i} className={`nv__ln nv__ln--${i}`}>
          {ln.split(" ").map((w, j) => <span key={j} className="nv__w" data-w={w.replace(/[^a-z]/gi, "")}>{w} </span>)}
        </span>
      ))}
    </p>
  );

  return (
    <div className="nv" ref={rootRef}>
      <div className="nv__art" aria-hidden="true">
        <svg className="nv__lines">
          <line className="nv__tie" pathLength="1" />
          {Array.from({ length: 6 }, (_, g) => <line key={g} className="nv__line" pathLength="1" />)}
          <path className="nv__frame" pathLength="1" />
        </svg>
        {Array.from({ length: N }, (_, i) => (
          <div key={i} className="nv__cube">
            <div className="nv__box">
              <div className="nv__spin">
                {["front", "back", "right", "left", "top", "bottom"].map((f) => <i key={f} className={`nv__f nv__f--${f}`} />)}
              </div>
            </div>
          </div>
        ))}
        <svg className="nv__hub" viewBox="-50 -50 100 100">
          <circle r="6" className="nv__hub-dot" />
          <circle r="14" className="nv__hub-ring" />
          <path className="nv__hub-ticks" d="M0 -48v14M0 34v14M-48 0h14M34 0h14" />
        </svg>
      </div>

      <section className="nv__beat" id="about" aria-label="About">
        {say(["I like knowing", "who has access", "to what,", "and why."])}
      </section>
      <section className="nv__beat">
        {say(["I break my own labs", "so I learn", "how to fix them."])}
      </section>
      <section className="nv__beat nv__beat--end" id="projects" aria-label="Projects">
        <a className="nv__enter" href="/projects"><span>Projects</span></a>
      </section>
    </div>
  );
}
