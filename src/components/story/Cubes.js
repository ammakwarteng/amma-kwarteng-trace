import {
  WebGLRenderer, Scene, PerspectiveCamera, AmbientLight, DirectionalLight, BoxGeometry,
  MeshStandardMaterial, InstancedMesh, Object3D, Color, ACESFilmicToneMapping, Group,
} from "three";
import gsap from "gsap";

/*
  The cubes: section titles and the breaks between sections are built from small white cubes,
  like the key. As a title scrolls up into view its cubes fly in and build the word, then the real
  (sharp) title takes over; as it leaves at the top it breaks back into cubes. A break between two
  sections is a row of cubes that builds and breaks the same way.
  One fixed canvas over the page draws every set of cubes, lined up with its element each frame.
  Loaded only when needed; not used with reduced motion (the titles are simply there).
*/
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => 1 - Math.pow(1 - x, 3);

// which small squares of the title's area are covered by its letters
function sampleTitle(el, cell) {
  const box = el.getBoundingClientRect();
  const w = Math.ceil(box.width), h = Math.ceil(box.height);
  if (!w || !h) return [];
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff";
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const cs = getComputedStyle(n.parentElement);
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    g.textBaseline = "alphabetic";
    const asc = g.measureText("H").fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8;
    for (let k = 0; k < n.length; k++) {
      range.setStart(n, k); range.setEnd(n, k + 1);
      const r = range.getBoundingClientRect();
      if (!r.width) continue;
      const ch = cs.textTransform === "uppercase" ? n.data[k].toUpperCase() : cs.textTransform === "lowercase" ? n.data[k].toLowerCase() : n.data[k];
      g.fillText(ch, r.left - box.left, r.top - box.top + asc);
    }
  }
  const data = g.getImageData(0, 0, w, h).data;
  const pts = [];
  for (let y = 0; y + cell <= h; y += cell) {
    for (let x = 0; x + cell <= w; x += cell) {
      let on = 0, all = 0;
      for (let yy = y; yy < y + cell; yy += 2) for (let xx = x; xx < x + cell; xx += 2) {
        all++; if (data[(yy * w + xx) * 4 + 3] > 128) on++;
      }
      if (on / all > 0.42) pts.push([x + cell / 2, y + cell / 2]);
    }
  }
  return pts;
}

// a row of cubes across the break
function sampleRule(el, cell) {
  const w = el.getBoundingClientRect().width, h = el.getBoundingClientRect().height;
  const pts = [];
  for (let x = cell / 2; x < w; x += cell * 1.6) pts.push([x, h / 2]);
  return pts;
}

export default function start(wrap) {
  const phone = matchMedia("(max-width: 760px)").matches;
  const canvas = document.createElement("canvas");
  canvas.className = "cubes";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.75 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 20000);
  scene.add(new AmbientLight(0xffffff, 0.6));
  const sun = new DirectionalLight(0xffffff, 2.3);
  sun.position.set(0.5, 0.8, 1);
  scene.add(sun);
  const fill = new DirectionalLight(0xffffff, 0.35);
  fill.position.set(-1, -0.4, 0.6);
  scene.add(fill);

  let vw = 0, vh = 0;
  const size = () => {
    vw = innerWidth; vh = innerHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    // one unit is one CSS pixel on the page's plane
    camera.position.set(0, 0, vh / 2 / Math.tan((camera.fov * Math.PI) / 360));
    camera.updateProjectionMatrix();
  };
  size();

  const o = new Object3D();
  let sets = [];
  const build = () => {
    sets.forEach((s) => { scene.remove(s.group); s.mesh.geometry.dispose(); s.mesh.material.dispose(); s.el.style.opacity = ""; });
    sets = [];
    wrap.querySelectorAll(".trail__title, .trail__cubes").forEach((el) => {
      const rule = el.classList.contains("trail__cubes");
      const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
      const cell = rule ? (phone ? 7 : 9) : Math.max(4, Math.round(fs / (phone ? 12 : 15)));
      const pts = rule ? sampleRule(el, cell) : sampleTitle(el, cell);
      if (!pts.length) return;
      const geo = new BoxGeometry(cell * 0.86, cell * 0.86, cell * 0.86);
      const mat = new MeshStandardMaterial({ color: new Color(0xf2f2f2), roughness: 0.55, transparent: true });
      const mesh = new InstancedMesh(geo, mat, pts.length);
      const group = new Group();
      group.add(mesh);
      scene.add(group);
      const spread = Math.min(vw * 0.45, 520);
      const cubes = pts.map(([x, y]) => ({
        x, y: -y,
        fx: rnd(-1, 1) * spread, fy: rnd(-1, 1) * 220, fz: rnd(-300, 420),
        rx: rnd(-3, 3), ry: rnd(-3, 3), rz: rnd(-3, 3),
        d: (x / Math.max(1, el.offsetWidth)) * 0.35 + rnd(0, 0.1),
      }));
      sets.push({ el, rule, group, mesh, cubes, p: -1, shown: -1 });
    });
    if (!sets.length) return;
  };

  // how built a set should be, from where its element is on the screen:
  // builds while rising from the bottom of the screen to 62% down, breaks again near the top
  const target = (r) => {
    const c = (r.top + r.height / 2) / vh;
    return Math.min(clamp01((1.02 - c) / 0.4), clamp01((c + 0.04) / 0.26));
  };

  const draw = () => {
    let any = false;
    for (const s of sets) {
      const r = s.el.getBoundingClientRect();
      const near = r.bottom > -vh * 0.4 && r.top < vh * 1.4;
      s.group.visible = false;
      if (!near) { if (!s.rule && s.shown !== 0) { s.el.style.opacity = "0"; s.shown = 0; } continue; }
      const want = target(r);
      s.p = s.p < 0 ? want : s.p + (want - s.p) * 0.14;
      if (Math.abs(want - s.p) < 0.002) s.p = want;
      // the sharp title takes over once the cubes are in place
      const swap = s.rule ? 0 : clamp01((s.p - 0.94) / 0.05);
      if (!s.rule && s.shown !== swap) { s.el.style.opacity = String(swap); s.shown = swap; }
      if (swap >= 1 || s.p <= 0) continue;
      s.group.visible = true; any = true;
      s.group.position.set(r.left - vw / 2, vh / 2 - r.top, 0);
      s.mesh.material.opacity = 1 - swap;
      s.cubes.forEach((c, i) => {
        const k = ease(clamp01((s.p - c.d) / 0.55));
        const m = 1 - k;
        o.position.set(c.x + c.fx * m, c.y + c.fy * m, c.fz * m);
        o.rotation.set(c.rx * m, c.ry * m, c.rz * m);
        o.scale.setScalar(0.55 + 0.45 * k);
        o.updateMatrix();
        s.mesh.setMatrixAt(i, o.matrix);
      });
      s.mesh.instanceMatrix.needsUpdate = true;
    }
    canvas.style.visibility = any ? "visible" : "hidden";
    if (any) renderer.render(scene, camera);
  };

  build();
  gsap.ticker.add(draw);
  let q = 0, lastW = innerWidth;
  const rebuild = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { size(); build(); }); };
  const onResize = () => { if (innerWidth !== lastW) { lastW = innerWidth; rebuild(); } else size(); };
  addEventListener("resize", onResize);
  document.fonts?.ready?.then(rebuild);

  return () => {
    gsap.ticker.remove(draw); removeEventListener("resize", onResize); cancelAnimationFrame(q);
    sets.forEach((s) => { s.mesh.geometry.dispose(); s.mesh.material.dispose(); s.el.style.opacity = ""; });
    renderer.dispose(); canvas.remove();
  };
}
