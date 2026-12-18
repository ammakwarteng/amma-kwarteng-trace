import {
  WebGLRenderer, Scene, PerspectiveCamera, BoxGeometry, MeshStandardMaterial, InstancedMesh,
  Object3D, AmbientLight, DirectionalLight, Euler, Quaternion, Vector3, Color, ACESFilmicToneMapping,
} from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
  A key built from small white blocks, on the black page. As the statement scrolls into view the
  blocks fly in from all around and lock into the shape of a key; a few loose blocks keep drifting
  nearby. Soft light from the upper right, monochrome. It renders only while on screen, at a capped
  pixel ratio, with fewer loose blocks on phones. Reduced motion: the key is already built and still.
*/

// the key, drawn on a grid (# = block): a round bow with a hole, a shaft, and two teeth
const MAP = [
  "..###...................",
  ".#####..................",
  "##...##.................",
  "##...##################.",
  "##...##################.",
  "##...##..........##.###.",
  ".#####...........##.##..",
  "..###...................",
];

export default function start(canvas, host) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = matchMedia("(max-width: 760px)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.75 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 200);
  camera.position.set(0, 0, 46);

  scene.add(new AmbientLight(0xffffff, 0.55));
  const key = new DirectionalLight(0xffffff, 2.4);
  key.position.set(14, 18, 22);
  scene.add(key);
  const fill = new DirectionalLight(0xffffff, 0.35);
  fill.position.set(-20, -8, 10);
  scene.add(fill);

  // target positions: the map, two blocks deep
  const targets = [];
  const W = MAP[0].length, H = MAP.length;
  MAP.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== "#") return;
    for (let z = 0; z < 2; z++) targets.push(new Vector3(x - W / 2 + 0.5, H / 2 - y - 0.5, z - 0.5));
  }));
  const loose = phone ? 10 : 16;
  const n = targets.length;
  const geo = new BoxGeometry(0.9, 0.9, 0.9);
  const mat = new MeshStandardMaterial({ color: new Color(0xf2f2f2), roughness: 0.55, metalness: 0.0 });
  const mesh = new InstancedMesh(geo, mat, n + loose);
  scene.add(mesh);

  const rnd = (a, b) => a + Math.random() * (b - a);
  // where each block starts: scattered widely around and in front of the key
  const from = targets.map(() => new Vector3(rnd(-26, 26), rnd(-16, 16), rnd(-14, 18)));
  const spin = targets.map(() => new Euler(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)));
  const delay = targets.map((t) => Math.min(0.5, Math.max(0, (t.x + W / 2) / W) * 0.45 + rnd(0, 0.08)));
  const drift = Array.from({ length: loose }, () => ({
    p: new Vector3(rnd(-24, 24), rnd(-14, 14), rnd(-10, 10)), r: new Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6)),
    v: new Vector3(rnd(-0.6, 0.6), rnd(-0.5, 0.5), 0), w: rnd(0.2, 0.6),
  }));

  const o = new Object3D(), q0 = new Quaternion(), q1 = new Quaternion();
  const state = { p: still ? 1 : 0 };
  let t = 0;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const draw = () => {
    for (let i = 0; i < n; i++) {
      const k = ease(Math.min(1, Math.max(0, (state.p - delay[i]) / 0.5)));
      o.position.lerpVectors(from[i], targets[i], k);
      q0.setFromEuler(spin[i]); q1.identity();
      o.quaternion.slerpQuaternions(q0, q1, k);
      o.scale.setScalar(0.6 + 0.4 * k);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    drift.forEach((d, j) => {
      o.position.set(d.p.x + Math.sin(t * d.w + j) * 1.4, d.p.y + Math.cos(t * d.w * 0.8 + j) * 1.1, d.p.z);
      o.rotation.set(d.r.x + t * d.w * 0.5, d.r.y + t * d.w * 0.4, d.r.z);
      o.scale.setScalar(0.7);
      o.updateMatrix();
      mesh.setMatrixAt(n + j, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    // the built key turns slowly, catching the light
    mesh.rotation.y = -0.35 + Math.sin(t * 0.35) * 0.22 + (1 - state.p) * 0.6;
    mesh.rotation.x = 0.18 + Math.sin(t * 0.27) * 0.06;
    renderer.render(scene, camera);
  };

  const size = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    // fit the key's width to the canvas
    const fitW = (W + 2) / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    const fitH = (H + 10) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.position.z = Math.max(fitW, fitH);
    camera.updateProjectionMatrix();
    draw();
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);

  let st = null, visible = false, last = 0;
  if (!still) {
    gsap.registerPlugin(ScrollTrigger);
    // builds as it comes up the screen, holds, then breaks back into cubes as it leaves
    st = gsap.timeline({ scrollTrigger: { trigger: host, start: "clamp(top 85%)", end: "bottom top", scrub: 0.8 } })
      .to(state, { p: 1, ease: "none", duration: 1 })
      .to(state, { p: 1, duration: 0.5 })
      .to(state, { p: 0, ease: "none", duration: 0.9 });
  }
  const loop = (time) => {
    if (!visible) return;
    t += Math.min(0.05, (time - last) / 1000 || 0.016); last = time;
    draw();
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting && !still;
    if (visible) { last = performance.now(); gsap.ticker.add(tickFn); }
    else gsap.ticker.remove(tickFn);
    if (still) draw();
  });
  const tickFn = () => loop(performance.now());
  io.observe(canvas);

  return () => {
    io.disconnect(); ro.disconnect(); gsap.ticker.remove(tickFn);
    st?.scrollTrigger?.kill(); st?.kill();
    geo.dispose(); mat.dispose(); renderer.dispose();
  };
}
