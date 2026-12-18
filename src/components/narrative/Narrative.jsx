import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./narrative.css";

gsap.registerPlugin(ScrollTrigger);

/*
  The homepage story, told in two of Amma's own sentences while a small set of cubes acts it out.
  The cubes are identities and the things they can reach; the crosshair is the one asking.

    "I like knowing who has access to what, and why."
        loose cubes gather into pairs around the crosshair, and fine lines draw from it to each
        pair: who has access to what.
    "I break my own labs so I learn how to fix them."
        the lines cut, the pairs tumble apart, then every cube settles into one block.
    Projects
        the crosshair locks onto the block; the block is the way into the projects.

  The cubes stay on a stage that holds still while the words scroll past, so the text is never
  pinned. One scrubbed timeline drives the cubes, so scrolling up plays the story backward.
  Reduced motion: the block, the crosshair and the words are shown as they end.
*/

const N = 12;
// a fixed shuffle, so the scatter looks loose but is the same on every visit
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
const SCATTER = Array.from({ length: N }, (_, i) => {
  const a = (i / N) * Math.PI * 2 + rnd() * 0.9, r = 3.2 + rnd() * 4.2;
  return { x: Math.cos(a) * r, y: (rnd() - 0.5) * 5, z: Math.sin(a) * r, rx: rnd() * 180, ry: rnd() * 180, rz: rnd() * 90, s: 0.55 + rnd() * 0.5 };
});
// six pairs set around the crosshair, on the ground plane: the things someone can reach
const PAIRS = Array.from({ length: N }, (_, i) => {
  const g = Math.floor(i / 2), a = (g / 6) * Math.PI * 2 + 0.35, r = 5.2;
  const side = i % 2 ? 1 : 0;   // the second cube of a pair sits beside the first
  const tx = -Math.sin(a), tz = Math.cos(a);
  return { x: Math.cos(a) * r + tx * side * 1.02, y: g % 2 ? -0.5 : 0, z: Math.sin(a) * r + tz * side * 1.02, rx: 0, ry: 0, rz: 0, s: 1 };
});
// broken apart: pushed out and tumbling
const BROKEN = PAIRS.map((p, i) => ({ x: p.x * 1.45, y: p.y + (i % 3 - 1) * 2.4, z: p.z * 1.45, rx: 70 + i * 23, ry: 40 + i * 31, rz: i * 17, s: 0.85 }));
// fixed: one block, 3 wide, 2 high, 2 deep
const BLOCK = Array.from({ length: N }, (_, i) => ({
  x: (i % 3) - 1, y: 0.5 - Math.floor(i / 6), z: (Math.floor(i / 3) % 2) - 0.5, rx: 0, ry: 0, rz: 0, s: 1,
}));

export default function Narrative() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const q = gsap.utils.selector(root);
    const cubes = q(".nv__cube");
    const lines = q(".nv__line");
    const svg = root.querySelector(".nv__lines");
    const stage = root.querySelector(".nv__stage");
    const hub = root.querySelector(".nv__hub");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const unit = () => parseFloat(getComputedStyle(stage).getPropertyValue("--u")) || 36;
    const place = (state, i) => {
      const u = unit(), p = state[i];
      return { x: p.x * u, y: p.y * u, z: p.z * u, rotationX: p.rx, rotationY: p.ry, rotationZ: p.rz, scale: p.s };
    };
    // the access lines run from the crosshair to the first cube of each pair
    const draw = () => {
      const o = svg.getBoundingClientRect(), h = hub.getBoundingClientRect();
      const hx = h.left + h.width / 2 - o.left, hy = h.top + h.height / 2 - o.top;
      lines.forEach((l, g) => {
        const c = cubes[g * 2].getBoundingClientRect();
        l.setAttribute("x1", hx); l.setAttribute("y1", hy);
        l.setAttribute("x2", c.left + c.width / 2 - o.left); l.setAttribute("y2", c.top + c.height / 2 - o.top);
      });
    };

    const ctx = gsap.context(() => {
      if (still) {
        cubes.forEach((c, i) => gsap.set(c, place(BLOCK, i)));
        gsap.set(hub, { "--lock": 1 });
        gsap.set(lines, { opacity: 0 });
        gsap.set(q(".nv__w"), { opacity: 1 });
        gsap.set(q(".nv__enter"), { autoAlpha: 1 });
        return;
      }
      cubes.forEach((c, i) => gsap.set(c, { ...place(SCATTER, i), opacity: 0.9 }));
      gsap.set(lines, { opacity: 0, strokeDashoffset: 1 });
      gsap.set(q(".nv__enter"), { autoAlpha: 0 });

      const to = (state, extra = {}) => (i) => ({ ...place(state, i), ...extra });
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onUpdate: draw,
        scrollTrigger: { trigger: root, start: "top 70%", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true },
      });
      const each = (state, dur, at, ease) => cubes.forEach((c, i) => tl.to(c, { ...to(state)(i), opacity: 1, duration: dur, ease }, `${at}+=${(i * 0.025).toFixed(3)}`));
      tl.addLabel("gather", 0.2);
      each(PAIRS, 1, "gather");
      tl.to(lines, { opacity: 1, strokeDashoffset: 0, duration: 0.6, stagger: 0.08, ease: "power1.out" }, "gather+=0.8")
        .to(hub, { "--lock": 0.35, duration: 0.6 }, "gather+=0.6")
        .addLabel("break", "+=0.7")
        .to(lines, { opacity: 0, duration: 0.25, stagger: 0.03 }, "break");
      each(BROKEN, 0.7, "break", "power2.out");
      tl.addLabel("fix", "break+=1.1");
      each(BLOCK, 1, "fix", "power3.inOut");
      tl.to(hub, { "--lock": 1, duration: 0.6 }, "fix+=0.9")
        .to(q(".nv__enter"), { autoAlpha: 1, duration: 0.4 }, "fix+=1.2")
        .to({}, { duration: 0.6 });

      // the words come forward as they are read
      q(".nv__say").forEach((say) => {
        gsap.fromTo(say.querySelectorAll(".nv__w"), { opacity: 0.14 }, {
          opacity: 1, stagger: 0.12, ease: "none",
          scrollTrigger: { trigger: say, start: "top 82%", end: "bottom 48%", scrub: 0.6 },
        });
        gsap.fromTo(say.querySelectorAll(".nv__ln"), { rotationX: 14, z: -60, transformOrigin: "0% 100%" }, {
          rotationX: 0, z: 0, stagger: 0.1, ease: "power2.out",
          scrollTrigger: { trigger: say, start: "top 90%", end: "center 55%", scrub: 0.6 },
        });
      });
      addEventListener("resize", draw);
    }, root);
    return () => { removeEventListener("resize", draw); ctx.revert(); };
  }, []);

  // each sentence in staggered lines; every word reveals on its own
  const say = (lines) => (
    <p className="nv__say">
      {lines.map((ln, i) => (
        <span key={i} className={`nv__ln nv__ln--${i}`}>
          {ln.split(" ").map((w, j) => <span key={j} className="nv__w">{w} </span>)}
        </span>
      ))}
    </p>
  );

  return (
    <div className="nv" ref={rootRef}>
      <div className="nv__stage">
        <svg className="nv__lines" aria-hidden="true">
          {Array.from({ length: 6 }, (_, g) => <line key={g} className="nv__line" pathLength="1" />)}
        </svg>
        <div className="nv__view" aria-hidden="true">
          <div className="nv__scene">
            {Array.from({ length: N }, (_, i) => (
              <div key={i} className="nv__cube">
                {["front", "back", "right", "left", "top", "bottom"].map((f) => <i key={f} className={`nv__f nv__f--${f}`} />)}
              </div>
            ))}
          </div>
        </div>
        {/* the crosshair: small while it is asking, wide when it locks onto the block */}
        <svg className="nv__hub" viewBox="-50 -50 100 100" aria-hidden="true">
          <circle r="6" className="nv__hub-dot" />
          <circle r="14" className="nv__hub-ring" />
          <path className="nv__hub-ticks" d="M0 -48v14M0 34v14M-48 0h14M34 0h14" />
        </svg>
        <a className="nv__enter" href="/projects"><span>Projects</span></a>
      </div>

      <div className="nv__flow">
        <section className="nv__beat" id="about" aria-label="About">
          {say(["I like knowing", "who has access", "to what,", "and why."])}
        </section>
        <section className="nv__beat">
          {say(["I break my own labs", "so I learn", "how to fix them."])}
        </section>
        <section className="nv__beat nv__beat--end" id="projects" aria-label="Projects" />
      </div>
    </div>
  );
}
