import * as THREE from 'three';

/*
  The clasp's reverse side (Amma, December 2026): a swivel trigger snap hook. Its gate faces the card's front; the
  trigger lever that opens it sits on the spine at the back, and both turn on the rivet near the top. Seen from the
  back, the lever points almost straight at the viewer and the rivet is edge-on, so the back read as the front did.
  This keeps the model and its proportions and makes the reverse construction legible:
    the lever    stands a little further out of the spine, with three grip ridges across its thumb edge
    the hinge    the rivet's domed heads, slightly proud of both faces, so the pin reads from behind
    the opening  the slot in the spine that the lever passes through, a fine dark recess either side of it
  The gate stays closed: nothing here moves.
  Everything is built in the plate's own frame: t across the hook (+ toward the gate, - toward the spine), y up,
  n through the plate's thickness. The plate is turned 70 degrees from the card's axes in the model.
*/
const TURN = -70 * Math.PI / 180; // local x = t, local y = y, local z = -n
const T = new THREE.Vector3(Math.cos(TURN), 0, -Math.sin(TURN)), NRM = new THREE.Vector3(-Math.sin(TURN), 0, -Math.cos(TURN)).negate();

// the clamp's parts, by connected pieces: the body, the gate and the lever (largest first)
function parts(geo) {
  const P = geo.attributes.position, idx = geo.index.array, n = P.count;
  const par = new Int32Array(n).map((_, i) => i);
  const f = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  const u = (a, b) => { a = f(a); b = f(b); if (a !== b) par[a] = b; };
  for (let i = 0; i < idx.length; i += 3) { u(idx[i], idx[i + 1]); u(idx[i], idx[i + 2]); }
  const seen = new Map();
  for (let i = 0; i < n; i++) { const k = `${P.getX(i).toFixed(5)},${P.getY(i).toFixed(5)},${P.getZ(i).toFixed(5)}`; if (seen.has(k)) u(i, seen.get(k)); else seen.set(k, i); }
  const g = new Map();
  for (let i = 0; i < n; i++) { const r = f(i); if (!g.has(r)) g.set(r, []); g.get(r).push(i); }
  return [...g.values()].sort((a, b) => b.length - a.length);
}

export function claspDetail(clampGeo) {
  const geo = clampGeo.clone();
  const P = geo.attributes.position;
  const [body, , lever] = parts(geo);
  // the lever stands further out of the spine: its outer part pushed back along -t
  const v = new THREE.Vector3();
  for (const i of lever) {
    v.fromBufferAttribute(P, i);
    const t = v.dot(T);
    if (t < -0.026) v.addScaledVector(T, (t + 0.026) * 1.0);
    P.setXYZ(i, v.x, v.y, v.z);
  }
  P.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  // the lever's outer edge after the push, per height: where the grip ridges sit
  const edge = (y) => { let m = 0; for (const i of lever) { v.fromBufferAttribute(P, i); if (Math.abs(v.y - y) < 0.004) m = Math.min(m, v.dot(T)); } return m; };

  const extras = [];
  const place = (g, t, y, n) => { const m = new THREE.Matrix4().makeRotationY(TURN); g.applyMatrix4(m); g.translate(...T.clone().multiplyScalar(t).addScaledVector(NRM, n).add(new THREE.Vector3(0, y, 0)).toArray()); return g; };
  // grip ridges across the lever's thumb edge, set into it
  for (const y of [1.038, 1.047, 1.056]) {
    const r = new THREE.CylinderGeometry(0.0011, 0.0011, 0.0098, 12); r.rotateX(Math.PI / 2); // along n (local z)
    extras.push(['metal', place(r, edge(y) + 0.0005, y, -0.0007)]);
  }
  // the rivet: a domed head on each face
  for (const s of [1, -1]) {
    const h = new THREE.SphereGeometry(0.0064, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    h.scale(1, 0.42, 1); h.rotateX(s > 0 ? Math.PI / 2 : -Math.PI / 2);
    extras.push(['metal', place(h, 0, 1.079, s * 0.0102)]);
  }
  // the opening: the slot in the spine's back that the lever passes through, a fine dark recess either side of it
  // (laid on the spine's back face, just proud of it, so it shows only from behind)
  const spine = (y) => { let m = 0; for (const i of body) { v.fromBufferAttribute(P, i); if (Math.abs(v.y - y) < 0.004) m = Math.min(m, v.dot(T)); } return m; };
  for (const y of [1.047, 1.055, 1.063, 1.071]) {
    const k = new THREE.BoxGeometry(0.0006, 0.0082, 0.0196);
    extras.push(['recess', place(k, spine(y) - 0.0002, y, -0.0007)]);
  }
  return { geometry: geo, extras };
}
