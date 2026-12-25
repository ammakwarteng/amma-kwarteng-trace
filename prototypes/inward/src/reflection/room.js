import * as THREE from "three";

/*
  The inside of the credential: a soft grey studio space. A matte floor with a fine grain curves up
  into a far wall with no corner, under one broad overhead light and a softer light from behind the
  viewer, fading into grey haze. The grain and the light on the floor are what make the forward
  movement perceptible. Built in the scene's own units, measured from the card's centre.
*/
// a floor that runs away from the viewer and bends up into the far wall (a studio cove)
function coveGeometry({ width = 60, run = 26, radius = 6, height = 20, floorY = -1.0, start = 2 } = {}) {
  const pts = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // floor, then a quarter circle, then the wall, measured along the profile
    const total = run + (Math.PI / 2) * radius + height;
    const s = t * total;
    if (s <= run) pts.push([floorY, start - s]);
    else if (s <= run + (Math.PI / 2) * radius) {
      const a = (s - run) / radius;
      pts.push([floorY + radius - Math.cos(a) * radius, start - run - Math.sin(a) * radius]);
    } else pts.push([floorY + radius + (s - run - (Math.PI / 2) * radius), start - run - radius]);
  }
  const g = new THREE.PlaneGeometry(width, 1, 1, steps);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const row = Math.round((0.5 - p.getY(i)) * steps);
    const [y, z] = pts[row];
    p.setXYZ(i, p.getX(i), y, z);
    uv.setY(i, 1 - row / steps);
  }
  g.computeVertexNormals();
  return g;
}

// fine, even grain for the floor's surface
function grainTexture() {
  const n = 256, c = document.createElement("canvas");
  c.width = c.height = n;
  const x = c.getContext("2d"), img = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = 214 + Math.floor(Math.random() * 42);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(16, 16);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}


export function makeRoom() {
  const scene = new THREE.Scene();
  const haze = new THREE.Color("#262628");
  scene.background = haze;
  scene.fog = new THREE.Fog(haze, 9, 40);
  const room = new THREE.Group();
  scene.add(room);
  room.add(new THREE.Mesh(
    coveGeometry(),
    new THREE.MeshStandardMaterial({ map: grainTexture(), color: "#9c9c9f", roughness: 0.9, metalness: 0, side: THREE.DoubleSide })
  ));
  const key = new THREE.SpotLight("#ffffff", 140, 0, 0.9, 1, 2);
  key.position.set(0, 6, -9);
  key.target.position.set(0, -1.0, -11);
  room.add(key, key.target);
  const front = new THREE.DirectionalLight("#ffffff", 0.55);
  front.position.set(0, 2, 6);
  room.add(front, new THREE.HemisphereLight("#ffffff", "#3a3a3c", 0.45));
  return { scene, room };
}
