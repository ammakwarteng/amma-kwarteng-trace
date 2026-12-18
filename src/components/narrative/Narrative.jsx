import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./narrative.css";

gsap.registerPlugin(ScrollTrigger);

/*
  The homepage story: Amma's words in staggered lines, alternating sides, and a small set of cubes
  living in the space beside them that act out each sentence as it is read.

    I like knowing who has access to what, and why.
        the crosshair (an identity) appears by "who"; lines reach out; the cubes settle as
        resources; corner marks close round the group (governance)
    How identities are created, how access is granted, and when it should be taken away.
        identities come out of the crosshair one by one; lines grant each one access to a
        resource; one grant is withdrawn and that identity is taken back
    That's what draws me to Identity & Access Management.
        everything joins into one network and is drawn in close
    I'm exploring the systems behind these decisions, one project at a time.
        the keys go into a small deck (a base, three rows of keys, a screen), one at a time
    Explore my projects.
        the crosshair fades away from the finished deck; the words and the deck open the projects

  The art lives in the page and is placed from where the words actually are, so it belongs to
  the same composition on every screen. Each sentence has one scrubbed GSAP timeline that also
  reveals its words, so text and art move together and play back when scrolling up.
  Reduced motion: the finished block and all the words, still.
*/

const N = 12;
const RX = -26, RY = -38;   // the view every cube is seen from when at rest
const rad = (d) => (d * Math.PI) / 180;
// where a point of a resting block lands on screen (turned about the vertical first, then tilted)
function iso(x, y, z) {
  const b = rad(RY), a = rad(RX);
  const x1 = x * Math.cos(b) + z * Math.sin(b), z1 = -x * Math.sin(b) + z * Math.cos(b);
  return { x: x1, y: y * Math.cos(a) - z1 * Math.sin(a), d: y * Math.sin(a) + z1 * Math.cos(a) };
}
// a fixed shuffle, so the loose moments look loose but are the same on every visit
const seq = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
const JIT = Array.from({ length: N }, () => ({ a: seq(), b: seq(), c: seq(), d: seq() }));

const IDS = [8, 9, 10, 11];          // the identities in the second sentence
const REVOKED = 10;                  // the one whose access is taken away
const NET = [0, 8, 2, 9, 4, 11, 6, 1, 3]; // the order the network joins in (the revoked one is absent)

const KEYS = ["Q", "W", "E", "R", "A", "S", "D", "F", "Z", "X", "C", "V"];
const FACES = ["front", "back", "right", "left", "top", "bottom"];

const TEXT = {
  a: ["I like knowing", "who has access", "to what,", "and why."],
  b: ["How identities are created,", "how access is granted,", "and when it should", "be taken away."],
  c: ["That’s what draws me to", "Identity & Access Management."],
  d: ["I’m exploring the systems", "behind these decisions,", "one project at a time."],
};

export default function Narrative() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const q = gsap.utils.selector(root);
    const cubes = q(".nv__cube"), boxes = q(".nv__cube .nv__box"), spins = q(".nv__cube .nv__spin");
    const parts = q(".nv__part"), pBoxes = q(".nv__part .nv__box"), pSpins = q(".nv__part .nv__spin");
    const hubLines = q(".nv__line--hub"), grants = q(".nv__line--grant"), nets = q(".nv__line--net");
    const tie = root.querySelector(".nv__tie"), frame = root.querySelector(".nv__frame");
    const art = root.querySelector(".nv__art"), hub = root.querySelector(".nv__hub"), go = root.querySelector(".nv__go"), hot = root.querySelector(".nv__hot");
    const says = Object.fromEntries(["a", "b", "c", "d"].map((k) => [k, root.querySelector(`.nv__say--${k}`)]));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = () => matchMedia("(max-width: 760px)").matches;
    const L = {};

    // the free space that belongs to a sentence: beside its lines (on the side away from the text),
    // or below it on phones
    function region(say, below) {
      const o = root.getBoundingClientRect(), r = say.getBoundingClientRect();
      const lns = [...say.querySelectorAll(".nv__ln")].map((l) => l.firstElementChild.getBoundingClientRect());
      const beat = say.parentElement, pad = parseFloat(getComputedStyle(beat).paddingLeft) || 24;
      if (phone()) {
        const top = r.bottom - o.top + 14;
        const bottom = below ? below.getBoundingClientRect().top - o.top - 14 : top + innerHeight * 0.26;
        return { x0: pad, x1: innerWidth - pad, y0: top, y1: bottom };
      }
      const right = beat.classList.contains("nv__beat--r");
      const lefts = lns.map((l) => l.left - o.left), rights = lns.map((l) => l.right - o.left);
      const y0 = r.top - o.top, y1 = Math.max(r.bottom - o.top, y0 + L.u * 6);
      return right ? { x0: pad, x1: Math.min(...lefts) - 56, y0, y1 } : { x0: Math.max(...rights) + 56, x1: innerWidth - pad, y0, y1 };
    }
    function measure() {
      const o = root.getBoundingClientRect();
      L.u = phone() ? 22 : Math.max(24, Math.min(40, innerWidth * 0.024));
      L.A = region(says.a); L.B = region(says.b); L.C = region(says.c); L.D = region(says.d, go);
      const who = says.a.querySelector('[data-w="who"]').getBoundingClientRect();
      L.who = { x: who.right - o.left + 6, y: who.top - o.top + who.height * 0.62 };
      const m = mid(L.D);
      L.E = phone() ? { x: m.x + L.u * 0.3, y: m.y + L.u * 1.1 } : { x: L.D.x0 + m.w * 0.5, y: m.y + L.u * 0.6 };
      const s = L.u * 4.2;
      Object.assign(hot.style, { left: `${L.E.x - s}px`, top: `${L.E.y - s}px`, width: `${s * 2}px`, height: `${s * 2}px` });
    }
    const mid = (R) => ({ x: (R.x0 + R.x1) / 2, y: (R.y0 + R.y1) / 2, w: R.x1 - R.x0, h: R.y1 - R.y0 });
    const hubA = () => { const m = mid(L.A); return { x: phone() ? m.x : L.A.x0 + m.w * 0.3, y: m.y }; };
    const hubB = () => { const m = mid(L.B); return { x: L.B.x0 + Math.min(m.w * 0.1, L.u * 2), y: m.y }; };
    const hubC = () => { const m = mid(L.C); return { x: m.x, y: m.y }; };

    const base = { rotationX: RX, rotationY: RY, rotationZ: 0 };
    const at = (p, s = 1, r = base, z = 20) => ({ o: { x: p.x, y: p.y, scale: s, zIndex: z }, i: r });

    // 1. loose, then six pairs round the crosshair (nearer ones larger, for depth)
    const scatter = (i) => {
      const m = mid(L.A), j = JIT[i];
      return { o: { x: m.x + (j.a - 0.5) * m.w * 1.1, y: m.y + (j.b - 0.5) * m.h * 1.3, scale: 0.45 + j.c * 0.45 },
        i: { rotationX: RX + j.a * 160, rotationY: RY + j.b * 200, rotationZ: j.c * 90 } };
    };
    const pairs = (i) => {
      const m = mid(L.A), h = hubA(), g = Math.floor(i / 2), a = (g / 6) * Math.PI * 2 + 0.5;
      const rx = Math.min(m.w * 0.42, L.u * 6.5), ry = Math.min(m.h * 0.42, L.u * 3.6);
      const near = (Math.sin(a) + 1) / 2, s = 0.72 + near * 0.42, off = i % 2 ? iso(1.04, 0, 0) : { x: 0, y: 0 };
      return at({ x: h.x + Math.cos(a) * rx + off.x * L.u * s, y: h.y + Math.sin(a) * ry + off.y * L.u * s }, s, { ...base, rotationY: RY + (g % 3 - 1) * 8 }, 20 + Math.round(near * 40));
    };
    // 2. identities in a column, resources in pairs opposite them
    const row = (k) => { const m = mid(L.B); return m.y + (k - 1.5) * Math.min(m.h / 4.2, L.u * 1.9); };
    const idAt = (k) => at({ x: L.B.x0 + mid(L.B).w * 0.38, y: row(k) }, 0.9);
    const resAt = (i) => {
      const k = Math.floor(i / 2), off = i % 2 ? iso(1.04, 0, 0) : { x: 0, y: 0 };
      return at({ x: L.B.x0 + mid(L.B).w * 0.78 + off.x * L.u, y: row(k) + off.y * L.u }, 1, { ...base, rotationY: RY + (k % 2 ? 6 : -6) });
    };
    const inHub = () => at(hubB(), 0);
    const bStart = (i) => (IDS.includes(i) ? inHub() : resAt(i));
    const bGrant = (i) => (IDS.includes(i) ? idAt(IDS.indexOf(i)) : resAt(i));
    const bEnd = (i) => (i === REVOKED ? inHub() : bGrant(i));
    // 3. one network round the crosshair: wide, then drawn in close
    const ring = (i, f) => {
      if (i === REVOKED) return at(hubC(), 0);
      const k = NET.indexOf(i) >= 0 ? NET.indexOf(i) : NET.length + [5, 7].indexOf(i);
      const m = mid(L.C), h = hubC(), a = (k / 11) * Math.PI * 2 + 0.3, j = JIT[i];
      const rx = Math.min(m.w * 0.44, L.u * 7) * f * (0.85 + j.a * 0.3), ry = Math.min(m.h * 0.46, L.u * 3.4) * f * (0.85 + j.b * 0.3);
      const near = (Math.sin(a) + 1) / 2;
      return at({ x: h.x + Math.cos(a) * rx, y: h.y + Math.sin(a) * ry }, 0.7 + near * 0.4, { ...base, rotationY: RY + (j.c - 0.5) * 30 }, 20 + Math.round(near * 40));
    };
    const wide = (i) => ring(i, 1), close = (i) => ring(i, 0.62);
    // 4. the deck: the keys in three staggered rows on a base, a screen standing behind them
    const deckS = () => (phone() ? 1 : 1.35);
    const onDeck = (x, y, z, zi) => {
      const s = deckS(), p = iso(x, y, z);
      return at({ x: L.E.x + p.x * L.u * s, y: L.E.y + p.y * L.u * s }, s, base, zi + Math.round(p.d * 10));
    };
    const block = (i) => {
      const row = Math.floor(i / 4), col = i % 4;
      return onDeck((col - 1.5) * 1.08 + [0, 0.25, 0.75][row] - 0.4, -0.25, (row - 1) * 1.08 + 0.3, 100 + row * 4 + col);
    };
    const deckBase = () => onDeck(0, 0.22, 0, 60);
    const deckScreen = () => onDeck(0, -1.55, -1.98, 70);

    // a turn is split over two layers so the cube turns about its vertical axis, then tilts
    const tilt = (r) => ({ rotationX: r.rotationX, rotationZ: r.rotationZ });
    const turn = (r) => ({ rotationY: r.rotationY });
    const place = (i, s) => { gsap.set(cubes[i], s.o); gsap.set(boxes[i], tilt(s.i)); gsap.set(spins[i], turn(s.i)); };

    const pos = (el) => [gsap.getProperty(el, "x"), gsap.getProperty(el, "y")];
    const set = (l, [x1, y1], [x2, y2]) => { l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2); };
    const draw = () => {
      const h = pos(hub);
      hubLines.forEach((l, g) => set(l, h, pos(cubes[g * 2])));
      grants.forEach((l, k) => set(l, pos(cubes[IDS[k]]), pos(cubes[k * 2])));
      nets.forEach((l, j) => set(l, pos(cubes[NET[j]]), pos(cubes[NET[j + 1]])));
      if (L.who) set(tie, [L.who.x, L.who.y], [h[0] - 10, h[1]]);
    };
    const frameAt = () => {
      const h = hubA(), m = mid(L.A), w = Math.min(m.w * 0.5, L.u * 8.2), ht = Math.min(m.h * 0.5, L.u * 5), a = L.u * 0.9;
      const [l, r, t, b] = [h.x - w, h.x + w, h.y - ht, h.y + ht];
      frame.setAttribute("d", `M${l} ${t + a}V${t}H${l + a}M${r - a} ${t}H${r}V${t + a}M${r} ${b - a}V${b}H${r - a}M${l + a} ${b}H${l}V${b - a}`);
    };

    let ctx;
    const build = () => {
      ctx && ctx.revert();
      measure();
      ctx = gsap.context(() => {
        gsap.set([cubes, parts, hub], { xPercent: -50, yPercent: -50 });
        const placePart = (k, st) => { gsap.set(parts[k], st.o); gsap.set(pBoxes[k], tilt(st.i)); gsap.set(pSpins[k], turn(st.i)); };
        placePart(0, deckBase()); placePart(1, deckScreen());
        const words = q(".nv__w");
        if (still) {
          cubes.forEach((c, i) => place(i, block(i)));
          gsap.set(hub, { ...L.E, "--lock": 1 });
          gsap.set([hubLines, grants, nets, tie, frame], { opacity: 0 });
          return;
        }
        gsap.set(words, { opacity: 0.12 });
        gsap.set(parts, { opacity: 0 });
        cubes.forEach((c, i) => { place(i, scatter(i)); gsap.set(c, { opacity: 0 }); });
        const hA = hubA(), hB = hubB(), hC = hubC();
        gsap.set(hub, { x: hA.x, y: hA.y, scale: 0, "--lock": 0 });
        gsap.set([hubLines, grants, nets, tie, frame], { strokeDashoffset: 1, opacity: 1 });
        frameAt();
        draw();

        const no = { immediateRender: false };
        // move every cube from one arrangement to another (each move states where it starts)
        const move = (tl, from, to, t0, dur, ease = "power2.inOut", step = 0.012, only) => cubes.forEach((c, i) => {
          if (only && !only(i)) return;
          const f = from && from(i), s = to(i), t = t0 + (only ? 0 : i * step);
          const v = { duration: dur, ease, ...(f ? no : {}) };
          if (f) {
            tl.fromTo(c, { ...f.o, opacity: 1 }, { ...s.o, opacity: 1, ...v }, t)
              .fromTo(boxes[i], tilt(f.i), { ...tilt(s.i), ...v }, t).fromTo(spins[i], turn(f.i), { ...turn(s.i), ...v }, t);
          } else {
            tl.to(c, { ...s.o, opacity: 1, ...v }, t).to(boxes[i], { ...tilt(s.i), ...v }, t).to(spins[i], { ...turn(s.i), ...v }, t);
          }
        });
        const reveal = (tl, say, t0, span) => {
          const ws = say.querySelectorAll(".nv__w"), step = span / ws.length;
          ws.forEach((w, k) => tl.to(w, { opacity: 1, duration: step * 1.6, ease: "none" }, t0 + k * step));
        };
        const line = (tl, ls, t0, dur, stagger = 0.03, on = true) =>
          tl.fromTo(ls, { strokeDashoffset: on ? 1 : 0 }, { strokeDashoffset: on ? 0 : 1, duration: dur, stagger, ...no }, t0);
        const fade = (tl, els, t0, dur = 0.12) => tl.fromTo(els, { opacity: 1 }, { opacity: 0, duration: dur, ...no }, t0);
        // each sentence's timeline covers its own stretch of scroll; they are joined end to end
        // in one scrubbed timeline below, so two sentences never move the same cube at once
        const wins = [];
        const T = (say, start = "top 78%", end = "bottom 42%", endTrigger = say) => {
          const st = ScrollTrigger.create({ trigger: say, start, end, endTrigger });
          const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
          wins.push({ tl, start: st.start, end: st.end });
          st.kill();
          return tl;
        };

        // I like knowing who has access to what, and why.
        const a = T(says.a, "top 85%", "bottom 45%");
        reveal(a, says.a, 0, 1);
        move(a, null, scatter, 0, 0.3, "power1.out");
        a.to(hub, { scale: 1, duration: 0.15, ease: "back.out(2)" }, 0.3);            // who
        line(a, tie, 0.32, 0.15);
        line(a, hubLines, 0.42, 0.28);                                                  // has access
        move(a, null, pairs, 0.5, 0.35);                                                // to what,
        line(a, frame, 0.86, 0.22);                                                     // and why.
        a.to({}, { duration: 0.1 });

        // How identities are created, how access is granted, and when it should be taken away.
        const b = T(says.b);
        fade(b, [frame, tie, ...hubLines], 0);
        b.fromTo(hub, { x: hA.x, y: hA.y }, { x: hB.x, y: hB.y, duration: 0.25, ...no }, 0);
        move(b, pairs, bStart, 0, 0.25);
        reveal(b, says.b, 0.1, 0.85);
        IDS.forEach((id, k) => move(b, inHub, () => idAt(k), 0.22 + k * 0.06, 0.18, "power2.out", 0, (i) => i === id));   // created
        line(b, grants, 0.47, 0.16, 0.04);                                              // granted
        line(b, grants[IDS.indexOf(REVOKED)], 0.76, 0.1, 0, false);                     // taken away
        move(b, () => idAt(IDS.indexOf(REVOKED)), inHub, 0.8, 0.15, "power2.in", 0, (i) => i === REVOKED);
        b.to({}, { duration: 0.08 });

        // That's what draws me to Identity & Access Management.
        const c = T(says.c);
        fade(c, grants, 0);
        c.fromTo(hub, { x: hB.x, y: hB.y }, { x: hC.x, y: hC.y, duration: 0.35, ...no }, 0);
        move(c, bEnd, wide, 0, 0.38);
        reveal(c, says.c, 0.1, 0.8);
        line(c, nets, 0.36, 0.22, 0.025);                                               // one network
        move(c, wide, close, 0.62, 0.36, "power2.inOut", 0.01);                         // drawn in

        // I'm exploring the systems behind these decisions, one project at a time.  Explore my projects.
        const d = T(says.d, "top 80%", "bottom 90%", go);   // finished while the link is on screen
        fade(d, nets, 0, 0.1);
        d.fromTo(hub, { x: hC.x, y: hC.y }, { x: L.E.x, y: L.E.y, duration: 0.3, ...no }, 0.05);
        reveal(d, says.d, 0.05, 0.6);
        // the base comes up, the keys go in one at a time, back row first, then the screen
        d.fromTo(parts[0], { opacity: 0, y: L.E.y + L.u * 1.2 }, { opacity: 1, y: deckBase().o.y, duration: 0.14, ...no }, 0.08);
        [...cubes.keys()].forEach((i, k) => move(d, close, block, 0.16 + k * 0.045, 0.2, "power3.inOut", 0, (n) => n === i));
        d.fromTo(parts[1], { opacity: 0, y: deckScreen().o.y + L.u * 0.8 }, { opacity: 1, y: deckScreen().o.y, duration: 0.14, ...no }, 0.7)
          .to(hub, { "--lock": 1, duration: 0.12 }, 0.72);
        reveal(d, go, 0.8, 0.12);
        d.to({}, { duration: 0.05 });

        const from = wins[0].start;
        const all = gsap.timeline({ onUpdate: draw });
        let cur = from;
        wins.forEach((w) => {
          const s0 = Math.max(w.start, cur), s1 = Math.max(w.end, s0 + 120);
          all.add(w.tl, s0 - from);
          w.tl.duration(s1 - s0);
          cur = s1;
        });
        ScrollTrigger.create({ animation: all, start: from, end: cur, scrub: 0.7 });
      }, root);
    };

    build();
    let t = 0;
    const onResize = () => { clearTimeout(t); t = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 150); };
    addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => { clearTimeout(t); removeEventListener("resize", onResize); ctx && ctx.revert(); };
  }, []);

  // a sentence in staggered lines; every word reveals on its own
  const say = (key) => (
    <p className={`nv__say nv__say--${key}`}>
      {TEXT[key].map((ln, i) => (
        <span key={i} className={`nv__ln nv__ln--${i}`}>
          <span>{ln.split(" ").map((w, j) => <span key={j} className="nv__w" data-w={w.replace(/[^a-z]/gi, "")}>{w} </span>)}</span>
        </span>
      ))}
    </p>
  );

  return (
    <div className="nv" ref={rootRef}>
      <div className="nv__art" aria-hidden="true">
        <svg className="nv__lines">
          <line className="nv__tie" pathLength="1" />
          {Array.from({ length: 6 }, (_, g) => <line key={`h${g}`} className="nv__line nv__line--hub" pathLength="1" />)}
          {IDS.map((id) => <line key={`g${id}`} className="nv__line nv__line--grant" pathLength="1" />)}
          {NET.slice(1).map((n) => <line key={`n${n}`} className="nv__line nv__line--net" pathLength="1" />)}
          <path className="nv__frame" pathLength="1" />
        </svg>
        {/* the deck the keys build: a base and a screen */}
        {["base", "screen"].map((k) => (
          <div key={k} className={`nv__solid nv__part nv__part--${k}`}>
            <div className="nv__box"><div className="nv__spin">{FACES.map((f) => (
              <i key={f} className={`nv__f nv__f--${f}`}>{k === "screen" && f === "front" ? <b className="nv__cursor" /> : null}</i>
            ))}</div></div>
          </div>
        ))}
        {/* the keys */}
        {KEYS.map((ch, i) => (
          <div key={i} className="nv__solid nv__cube">
            <div className="nv__box"><div className="nv__spin">{FACES.map((f) => (
              <i key={f} className={`nv__f nv__f--${f}`}>{f === "top" ? <b>{ch}</b> : null}</i>
            ))}</div></div>
          </div>
        ))}
        <svg className="nv__hub" viewBox="-50 -50 100 100">
          <circle r="6" className="nv__hub-dot" />
          <circle r="14" className="nv__hub-ring" />
        </svg>
      </div>

      <section className="nv__beat" id="about" aria-label="About">{say("a")}</section>
      <section className="nv__beat nv__beat--r">{say("b")}</section>
      <section className="nv__beat">{say("c")}</section>
      <section className="nv__beat nv__beat--r nv__beat--end" id="projects" aria-label="Projects">
        {say("d")}
        <a className="nv__go" href="/projects">{"Explore my projects.".split(" ").map((w, j) => <span key={j} className="nv__w">{w} </span>)}</a>
        {/* the finished deck opens the projects too (the words above are the link for keyboards and screen readers) */}
        <a className="nv__hot" href="/projects" tabIndex={-1} aria-hidden="true" />
      </section>
    </div>
  );
}
