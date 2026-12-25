/* eslint-disable react/no-unknown-property */
'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture, Environment, Lightformer } from '@react-three/drei';
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';

// replace with your own imports, see the usage snippet for details
import cardGLB from './card.glb';
import inlaySvg from './nfc-inlay.svg?url';
import lanyard from './lanyard.png';

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import './Lanyard.css';
import { claspDetail } from './claspDetail.js';

extend({ MeshLineGeometry, MeshLineMaterial });

// [inward prototype] shared with the camera rig: how far the visitor has entered (0 to 1),
// and where the card's face is in the scene, updated every frame
// [inward prototype] the resting card's motion: a slow pendulum sway (about 5 s a swing) and a small tilt
// toward the pointer on hover (quaternion units: about 10 degrees of turn, 6 of lean at the card's edge)
// the drop-in: once the opening is showing, the card is lifted a little and pushed aside, then falls back onto
// its strap and swings (the physics does the rest); the sway takes over after it
const DROP_LIFT = 6.5, DROP_SIDE = 3.2;
const SWAY_DELAY = 2.6, SWAY_W = (2 * Math.PI) / 5.2, SWAY_SPEED = 0.22;
const TILT_YAW = 0.09, TILT_PITCH = 0.05;
const REDUCED_MOTION = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : null;
// [inward prototype] the pull, in world units (the card is 2.25 tall): how far it may move, and how far down enters
const PULL_MAX = 0.9, PULL_UP = 0.15, PULL_SIDE = 0.5, PULL_ENTER = 0.5;
export const rig = { progress: 0, cardCenter: new THREE.Vector3(), cardReady: false, hovered: false, dropIn: false, dropAt: -1, noDrop: false, settled: false, pulling: false, onPull: null };

// 1x1 transparent pixel — lets useTexture be called unconditionally when a
// front/back image isn't supplied.
const BLANK_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// The card model's front face is UV-mapped to the LEFT half of the texture
// atlas and the back face to the RIGHT half (measured from card.glb). Each
// custom image is composited into its own half so the two faces render
// independently, aspect-preserving (no stretching).
const FRONT_UV_RECT = { x: 0, y: 0, w: 0.5, h: 0.755 };
const BACK_UV_RECT = { x: 0.5, y: 0, w: 0.5, h: 0.757 };

// [inward prototype] the strap fades softly into the dark below the headline: fully gone STRAP_GAP px
// under the lettering, fully there STRAP_FADE px further down (a long fall-off, like light, no edge)
const STRAP_GAP = 10, STRAP_FADE = 56; // keep in step with InwardRig.jsx
function fadeBelowHeadline(shader, renderer) {
  const fade = { uClear: { value: 0 }, uFull: { value: 1 }, uHeight: { value: 1 } };
  Object.assign(shader.uniforms, fade);
  this.userData.fade = fade;
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', 'uniform float uClear;\nuniform float uFull;\nuniform float uHeight;\nvoid main() {')
    .replace('gl_FragColor = diffuseColor;', 'float fromTop = uHeight - gl_FragCoord.y;\n    diffuseColor.a *= smoothstep(uClear, uFull, fromTop);\n    gl_FragColor = diffuseColor;');
}

// [inward prototype] the slot for the clasp, now in the clear holder's tab (the card itself has none). slotCut can
// still punch it through a card-shaped material, with a rounded lip and soft occlusion; group coordinates.
const SLOT_C = [0, 0.944], SLOT_HALF = 0.0608, SLOT_R = 0.02; // centre, half-length of the straight part, end radius
const SLOT_BEVEL = 0.009, SLOT_AO = 0.03; // rounded lip width, spread of the occlusion
const CARD_Z = [0.0014, 0.0054]; // the card's back and front faces
const SLOT_GLSL = `
  uniform vec3 uSlotScale;
  varying vec3 vSlotP;
  varying vec3 vSlotX;
  varying vec3 vSlotY;
  // distance outside the slot (negative inside) and the in-plane direction away from it
  float slotDist(vec2 p, out vec2 away) {
    vec2 o = p - vec2(${SLOT_C[0].toFixed(4)}, ${SLOT_C[1].toFixed(4)});
    vec2 m = max(abs(o) - vec2(${SLOT_HALF.toFixed(4)}, 0.0), 0.0);
    float L = length(m);
    away = sign(o) * m / max(L, 1e-5);
    return L - ${SLOT_R.toFixed(4)};
  }
`;
// cut the slot from a card-shaped material; with bevel, also round its edge and shade around it. With cut false it
// only passes on the card's own coordinates (the card no longer has a slot: the holder carries it)
function slotCut(shader, bevel, scale, cut = true) {
  shader.uniforms.uSlotScale = { value: new THREE.Vector3(...scale) };
  shader.vertexShader = shader.vertexShader
    .replace('void main() {', SLOT_GLSL + 'void main() {')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    vSlotP = position * uSlotScale;
    vSlotX = normalize(mat3(modelViewMatrix) * vec3(1.0, 0.0, 0.0));
    vSlotY = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));`);
  if (!cut) { shader.fragmentShader = shader.fragmentShader.replace('void main() {', SLOT_GLSL + 'void main() {'); return; }
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', SLOT_GLSL + 'void main() {')
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    vec2 slotAway;
    float slotD = slotDist(vSlotP.xy, slotAway);
    if (slotD < 0.0) discard;`);
  if (!bevel) return;
  shader.fragmentShader = shader.fragmentShader
    // occlusion: the face darkens gently towards the opening, as light reaches less of it
    .replace('#include <color_fragment>', `#include <color_fragment>
    diffuseColor.rgb *= mix(0.74, 1.0, smoothstep(0.0, ${SLOT_AO.toFixed(4)}, slotD));`)
    // the rounded lip: the surface turns down into the opening (steepest at the very edge)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    float slotT = clamp(slotD / ${SLOT_BEVEL.toFixed(4)}, 0.0, 1.0);
    float slotA = (1.0 - slotT) * (1.0 - slotT) * 1.25;
    vec3 slotIn = -normalize(vSlotX * slotAway.x + vSlotY * slotAway.y);
    normal = normalize(normal * cos(slotA) + slotIn * sin(slotA));`);
}

// [inward prototype] the credential's face (Amma, December 2026): plain satin white, with a micro-bevel round the
// card's outline, drawn in the card's own material so the room's lights shade it.
// Card coordinates: x -0.358 to 0.358, y 0.023 to 1.023 (54 mm across, so 1 unit is about 75 mm).
const CARD_C = [0, 0.5229], CARD_H = [0.3582, 0.5], CARD_R = 0.0406, EDGE_W = 0.005; // CARD_R measured from card.glb
// [inward prototype] the card's own geometry, rebuilt without the model's pinhole (Amma: no hole in the credential):
// the same outline, corners and thickness as card.glb's card, as one solid piece, so its face is seamless
function makeCard() {
  const [hx, hy] = CARD_H, r = CARD_R, cx = CARD_C[0], cy = CARD_C[1];
  // the faces: a fine grid (as dense as the model's own), its corners drawn in onto the rounded outline, so the
  // card's glass and reflections, which follow the mesh, stay smooth
  const face = (z, flip) => {
    const g = new THREE.PlaneGeometry(2 * hx, 2 * hy, 56, 78).toNonIndexed();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i);
      const ox = Math.abs(x) - (hx - r), oy = Math.abs(y) - (hy - r);
      if (ox > 0 && oy > 0) {
        const L = Math.hypot(ox, oy);
        if (L > r) { x = Math.sign(x) * (hx - r + (ox / L) * r); y = Math.sign(y) * (hy - r + (oy / L) * r); }
      }
      p.setXYZ(i, x + cx, y + cy, z);
    }
    if (flip) { g.rotateY(Math.PI); g.translate(2 * cx, 0, 2 * z); }
    g.computeVertexNormals();
    return g;
  };
  // the sides: the outline extruded through the card's thickness
  const sh = new THREE.Shape();
  sh.moveTo(cx - hx + r, cy - hy);
  sh.lineTo(cx + hx - r, cy - hy); sh.absarc(cx + hx - r, cy - hy + r, r, -Math.PI / 2, 0, false);
  sh.lineTo(cx + hx, cy + hy - r); sh.absarc(cx + hx - r, cy + hy - r, r, 0, Math.PI / 2, false);
  sh.lineTo(cx - hx + r, cy + hy); sh.absarc(cx - hx + r, cy + hy - r, r, Math.PI / 2, Math.PI, false);
  sh.lineTo(cx - hx, cy - hy + r); sh.absarc(cx - hx + r, cy - hy + r, r, Math.PI, Math.PI * 1.5, false);
  const ext = new THREE.ExtrudeGeometry(sh, { depth: CARD_Z[1] - CARD_Z[0], bevelEnabled: false, curveSegments: 16 });
  ext.translate(0, 0, CARD_Z[0]);
  const side = ext.groups[1]; // ExtrudeGeometry: the faces first, then the sides
  const pick = (attr) => new THREE.Float32BufferAttribute(attr.array.slice(side.start * attr.itemSize, (side.start + side.count) * attr.itemSize), attr.itemSize);
  const sides = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) sides.setAttribute(k, pick(ext.attributes[k]));
  const g = mergeGeometries([face(CARD_Z[1], false), face(CARD_Z[0], true), sides]);
  g.computeBoundingBox();
  return g;
}
// [inward prototype] the card: smooth satin white, no markings (Amma, December 2026)
const CARD_COLOUR = '#F2F2F0';
const f4 = (v) => v.toFixed(4);
const v2 = (a) => `vec2(${f4(a[0])}, ${f4(a[1])})`;
// [inward prototype] the clear protective holder (Amma, December 2026): rigid polycarbonate fitted closely round the card,
// with a small tab at the top that carries the slot the clasp hooks through. The card sits CARD_DROP lower than the
// model had it, so the clasp and its slot stay where they were; the strap's anchor rises by as much, so the card hangs
// where it did. Group coordinates (the card's own, before its drop).
const HOLDER_FIT = 0.012, HOLDER_Z = [-0.0066, 0.0134], HOLDER_BEVEL = 0.0015; // about 0.9 mm round the card, 1.5 mm thick
const TAB_HALF = 0.115, TAB_ABOVE = 0.03, TAB_R = 0.03, TAB_FILLET = 0.016;
const CARD_DROP = SLOT_C[1] - (1.0229 + HOLDER_FIT + SLOT_R + 0.02);
function makeHolder() {
  const W = 0.3582 + HOLDER_FIT - HOLDER_BEVEL, R = 0.035 + HOLDER_FIT;
  const yb = 0.0229 - HOLDER_FIT + HOLDER_BEVEL + CARD_DROP, yt = 1.0229 + HOLDER_FIT - HOLDER_BEVEL + CARD_DROP;
  const tw = TAB_HALF, f = TAB_FILLET, yT = SLOT_C[1] + SLOT_R + TAB_ABOVE, rt = TAB_R;
  const sh = new THREE.Shape();
  sh.moveTo(-W + R, yb);
  sh.lineTo(W - R, yb); sh.absarc(W - R, yb + R, R, -Math.PI / 2, 0, false);
  sh.lineTo(W, yt - R); sh.absarc(W - R, yt - R, R, 0, Math.PI / 2, false);
  sh.lineTo(tw + f, yt); sh.absarc(tw + f, yt + f, f, -Math.PI / 2, -Math.PI, true);
  sh.lineTo(tw, yT - rt); sh.absarc(tw - rt, yT - rt, rt, 0, Math.PI / 2, false);
  sh.lineTo(-tw + rt, yT); sh.absarc(-tw + rt, yT - rt, rt, Math.PI / 2, Math.PI, false);
  sh.lineTo(-tw, yt + f); sh.absarc(-tw - f, yt + f, f, 0, -Math.PI / 2, true);
  sh.lineTo(-W + R, yt); sh.absarc(-W + R, yt - R, R, Math.PI / 2, Math.PI, false);
  sh.lineTo(-W, yb + R); sh.absarc(-W + R, yb + R, R, Math.PI, Math.PI * 1.5, false);
  const slot = new THREE.Path();
  slot.moveTo(-SLOT_HALF, SLOT_C[1] - SLOT_R);
  slot.lineTo(SLOT_HALF, SLOT_C[1] - SLOT_R);
  slot.absarc(SLOT_HALF, SLOT_C[1], SLOT_R, -Math.PI / 2, Math.PI / 2, false);
  slot.lineTo(-SLOT_HALF, SLOT_C[1] + SLOT_R);
  slot.absarc(-SLOT_HALF, SLOT_C[1], SLOT_R, Math.PI / 2, Math.PI * 1.5, false);
  sh.holes.push(slot);
  const depth = HOLDER_Z[1] - HOLDER_Z[0] - 2 * HOLDER_BEVEL;
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: HOLDER_BEVEL, bevelSize: HOLDER_BEVEL, bevelSegments: 3, curveSegments: 24 });
  g.translate(0, 0, HOLDER_Z[0] + HOLDER_BEVEL);
  return g; // groups: 0 the faces, 1 the edges (and the slot's walls)
}

// [inward prototype] the card's insides shown while it is pulled (Amma, December 2026): the card stays white, only slightly milky,
// and the NFC inlay beneath its surface shows: Amma's drawing (nfc-inlay.svg), four antenna windings (shown rose-copper) with their
// jumper and the gold chip pad, turned upright for the vertical card. uXray runs 0 to 1 with the pull and eases back
// when the card is let go. The drawing is rendered once into a texture laid over the card's face (card coordinates).
export const cardXray = { uXray: { value: 0 }, uInlay: { value: null } };
const XRAY_ALPHA = 0.95, XRAY_INK = 1.0; // at a full pull: how much of the white body stays (barely any less), and how strongly the inlay shows
if (typeof document !== 'undefined') {
  const img = new Image();
  img.onload = () => {
    const W = 1296, H = 2048; // portrait, the card's proportions
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.translate(W, 0); x.rotate(Math.PI / 2); // a quarter turn clockwise: the drawing's left edge runs along the top
    x.drawImage(img, 0, 0, H, W);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.premultiplyAlpha = true; // clean line edges: the colour is divided back out in the shader
    cardXray.uInlay.value = t;
  };
  img.src = inlaySvg;
}
// [inward prototype] the holder's plastic: shading principles adapted from React Bits' Fluid Glass
// (https://reactbits.dev/components/fluid-glass), which ray-marches its own glass in raw WebGL. Only its
// lighting rules are taken, inside three's physical material: a Fresnel set by the index of refraction
// (polycarbonate, 1.585), a frost that grows with the distance light travels through the sheet, and its
// light-catching rim, brighter on edges that face the key light (upper left). No refraction or transmission:
// the sheet is thin and stays flat and undistorted.
export const holderLook = {
  face: { frost: 0.05, rim: 0.9, edge: 0.4 },
  edge: { frost: 0.16, rim: 1.6, edge: 0 }
};
function holderGlass(shader, look) {
  const B = HOLDER_BEVEL;
  const W = 0.3582 + HOLDER_FIT, R = 0.035 + HOLDER_FIT;
  const yb = 0.0229 - HOLDER_FIT + CARD_DROP, yt = 1.0229 + HOLDER_FIT + CARD_DROP;
  const yT = SLOT_C[1] + SLOT_R + TAB_ABOVE + B, tw = TAB_HALF + B, rt = TAB_R + B;
  shader.uniforms.uHFrost = { get value() { return look.frost; } };
  shader.uniforms.uHRim = { get value() { return look.rim; } };
  shader.uniforms.uHEdge = { get value() { return look.edge; } };
  shader.vertexShader = shader.vertexShader
    .replace('void main() {', 'varying vec2 vHP;\nvoid main() {')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHP = position.xy;');
  const f = (v) => v.toFixed(5);
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', `uniform float uHFrost;
uniform float uHRim;
uniform float uHEdge;
varying vec2 vHP;
float hBox(vec2 p, vec2 c, vec2 b, float r) { vec2 q = abs(p - c) - b + vec2(r); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float hUnion(float a, float b, float r) { vec2 u = max(vec2(r - a, r - b), 0.0); return max(r, min(a, b)) - length(u); }
// the holder's outline as a distance (negative inside the plastic): the body, the tab joined by its fillets, less the slot
float hShape(vec2 p) {
  float body = hBox(p, vec2(0.0, ${f((yb + yt) / 2)}), vec2(${f(W)}, ${f((yt - yb) / 2)}), ${f(R)});
  float tab = hBox(p, vec2(0.0, ${f((yt - 0.05 + yT) / 2)}), vec2(${f(tw)}, ${f((yT - yt + 0.05) / 2)}), ${f(rt)});
  float d = hUnion(body, tab, ${f(TAB_FILLET)});
  vec2 o = p - vec2(${f(SLOT_C[0])}, ${f(SLOT_C[1])});
  float slot = length(vec2(max(abs(o.x) - ${f(SLOT_HALF)}, 0.0), o.y)) - ${f(SLOT_R - B)};
  return max(d, -slot);
}
void main() {`)
    .replace('#include <opaque_fragment>', `{
      vec3 hv = normalize(vViewPosition);
      vec3 hn = normalize(normal);
      float cosi = clamp(abs(dot(hn, hv)), 0.0, 1.0);
      vec2 facing = normalize(vec2(-0.42, 0.55));
      // frost: a little milky scattering, more where light crosses the sheet at a slant
      float travel = 1.0 / max(cosi, 0.2);
      float frost = 1.0 - exp(-travel * 0.9);
      // the rim: light caught by surfaces turned away from the viewer, strongest toward the key light
      float rim = pow(1.0 - cosi, 3.0) * (0.25 + 0.75 * abs(dot(normalize(hn.xy + 1e-5), facing))) * 0.55;
      rim *= smoothstep(0.0, 0.08, cosi);
      // the polished edge seen through the face: a fine line of light along the outline (and round the slot),
      // brighter where the edge faces the key light
      float edge = 0.0;
      if (uHEdge > 0.0) {
        float d = hShape(vHP);
        float e = 0.0004;
        vec2 g = vec2(hShape(vHP + vec2(e, 0.0)) - hShape(vHP - vec2(e, 0.0)), hShape(vHP + vec2(0.0, e)) - hShape(vHP - vec2(0.0, e)));
        g /= max(length(g), 1e-6);
        float w = max(fwidth(d), 1e-5);
        float line = 1.0 - smoothstep(w * 0.5, w * 2.2, abs(d + w * 1.2));
        float lip = exp(-abs(d) / 0.0032) * 0.35;
        edge = (line + lip) * (0.3 + 0.7 * abs(dot(g, facing)));
      }
      outgoingLight += vec3(0.9, 0.92, 0.94) * frost * uHFrost + vec3(rim * uHRim) + vec3(0.93, 0.95, 0.97) * edge * uHEdge;
      diffuseColor.a = clamp(diffuseColor.a + rim * uHRim, 0.0, 1.0);
    }
    #include <opaque_fragment>`);
}

function faceDetail(shader) {
  Object.assign(shader.uniforms, cardXray);
  const fns = `
  float sdRR(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + vec2(r); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  vec2 sdGrad(vec2 p, vec2 b, float r) {
    float e = 0.0004;
    vec2 g = vec2(sdRR(p + vec2(e, 0.0), b, r) - sdRR(p - vec2(e, 0.0), b, r), sdRR(p + vec2(0.0, e), b, r) - sdRR(p - vec2(0.0, e), b, r));
    return g / max(length(g), 1e-6);
  }
`;
  const inlay = `
  uniform float uXray;
  uniform sampler2D uInlay;
  float chipM = 0.0; // how much of this point is the gold chip (it is shown as satin metal there)
  float chipK = 1.0; // the drawing's shading at this point of the chip (below 1 in the engraved lines and the darker bevel)
  // the chip pad in card coordinates (nfc-inlay.svg, turned upright): its centre, half size and corner
  const vec2 CHIP_C = vec2(-0.0683, 0.6935);
  const vec2 CHIP_H = vec2(0.0467, 0.0470);
  const float CHIP_R = 0.011;
  // the chip's material, as a MeshStandardMaterial would have it: metalness 1, roughness 0.4, base colour #C9A35B
  // (in linear light), with its share of the environment's reflection held back a little
  const vec3 CHIP_GOLD = vec3(0.584, 0.366, 0.105);
  const float CHIP_ROUGH = 0.4;
  const float CHIP_ENV = 0.8;
`;
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', fns + inlay + 'void main() {')
    .replace('#include <color_fragment>', `#include <color_fragment>
    {
      if (uXray > 0.001) {
        // the card stays white, and the inlay shows through it in its own colours
        vec2 iuv = vec2((vSlotP.x + 0.3582) / 0.7164, (vSlotP.y - 0.0229));
        vec4 ink = texture2D(uInlay, iuv);
        // the drawing's own colours: red windings and jumper (#E04F5F), gold chip pad
        vec3 tone = ink.rgb / max(ink.a, 0.001);
        float a = min(1.0, ink.a * 1.5) * uXray * ${XRAY_INK.toFixed(2)}; // a little stronger, so thin lines stay red on small screens
        diffuseColor.rgb = mix(diffuseColor.rgb, tone, a);
        diffuseColor.a *= mix(1.0, ${XRAY_ALPHA.toFixed(2)}, uXray);
        float cd = sdRR(vSlotP.xy - CHIP_C, CHIP_H, CHIP_R);
        chipM = (1.0 - smoothstep(-0.0004, 0.0004, cd)) * a;
        // the chip as metal: one gold (CHIP_GOLD), shaded only by the drawing's lines and bevel, so the engraving
        // stays visible whatever the light does
        chipK = clamp(dot(tone, vec3(0.2126, 0.7152, 0.0722)) / 0.43, 0.45, 1.12);
        diffuseColor.rgb = mix(diffuseColor.rgb, CHIP_GOLD * chipK, chipM);
      }
    }`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
    roughnessFactor = mix(roughnessFactor, CHIP_ROUGH, chipM); // satin, not polished
`)
    .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
    metalnessFactor = mix(metalnessFactor, 1.0, chipM);
`)
    .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
    material.clearcoat = mix(material.clearcoat, 0.0, chipM); // the chip has the standard material's response only
`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    if (chipM > 0.0) {
      // controlled reflections: the environment held back, the light reflected at grazing angles kept gold
      // instead of turning white, and the engraving darkening what it reflects
      vec3 keepGold = mix(vec3(1.0), CHIP_GOLD / CHIP_GOLD.r, 0.55 * chipM);
      float engr = mix(1.0, chipK, chipM);
      reflectedLight.indirectSpecular *= mix(1.0, CHIP_ENV, chipM) * keepGold * engr;
      reflectedLight.directSpecular *= keepGold * engr;
    }
`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    float onFront = smoothstep(0.0046, 0.0052, vSlotP.z);
    if (onFront > 0.0) {
      // the micro-bevel: the face rounds over at the card's outline
      vec2 cardP = vSlotP.xy - ${v2(CARD_C)};
      float cardD = sdRR(cardP, ${v2(CARD_H)}, ${f4(CARD_R)});
      if (cardD > -${f4(EDGE_W)}) {
        vec2 cg = sdGrad(cardP, ${v2(CARD_H)}, ${f4(CARD_R)});
        float ct = clamp(-cardD / ${f4(EDGE_W)}, 0.0, 1.0);
        float ca = (1.0 - ct) * (1.0 - ct) * 0.85 * onFront;
        normal = normalize(normal * cos(ca) + normalize(vSlotX * cg.x + vSlotY * cg.y) * sin(ca));
      }
      // the chip's fine bevel: its face rounds over in the last fraction of a millimetre at its edge
      if (chipM > 0.0) {
        vec2 chipP = vSlotP.xy - CHIP_C;
        float chipD = sdRR(chipP, CHIP_H, CHIP_R);
        float bt = clamp(1.0 + chipD / 0.0018, 0.0, 1.0);
        if (bt > 0.0) {
          vec2 chg = sdGrad(chipP, CHIP_H, CHIP_R);
          float ba = bt * bt * 0.55 * chipM * onFront;
          normal = normalize(normal * cos(ba) + normalize(vSlotX * chg.x + vSlotY * chg.y) * sin(ba));
        }
      }
    }`);
}

// [inward prototype] "Activate pass" pressed into the card's face (Amma's choice): the words, in Inter Medium, live
// in a texture laid out like the card's own atlas. The card's material darkens to slate ink where they are and tilts
// its surface along each letter's edge, so the room's lights shade them as a shallow deboss, not a printed overlay.
// uTextAmt reveals them (0 to 1) once the lanyard has settled, and gives way as the card comes forward.
// off since the entrance buttons (Amma: no buttons or lettering on the credential itself)
const CARD_WORDS = false;
export const cardText = { uText: { value: null }, uTextAmt: { value: 0 }, uTexel: { value: new THREE.Vector2(1 / 2048, 1 / 2048) } };
function cardTextIn(shader) {
  Object.assign(shader.uniforms, cardText);
  const decl = 'uniform sampler2D uText;\nuniform float uTextAmt;\nuniform vec2 uTexel;\n';
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', decl + 'void main() {')
    .replace('#include <color_fragment>', `#include <color_fragment>
    float textA = uTextAmt > 0.001 ? texture2D(uText, vMapUv).a * uTextAmt : 0.0;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.05, 0.058), textA * 0.82);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    if (uTextAmt > 0.001) {
      vec2 o = uTexel * 1.5;
      float tR = texture2D(uText, vMapUv + vec2(o.x, 0.0)).a, tL = texture2D(uText, vMapUv - vec2(o.x, 0.0)).a;
      float tUp = texture2D(uText, vMapUv - vec2(0.0, o.y)).a, tDn = texture2D(uText, vMapUv + vec2(0.0, o.y)).a;
      vec2 g = vec2(tR - tL, tUp - tDn) * uTextAmt; // the letters sit lower than the card: their edges face inward
      normal = normalize(normal + (vSlotX * g.x + vSlotY * g.y) * 0.9);
    }`);
}

export default function Lanyard({
  position = [0, 0, 30],
  gravity = [0, -40, 0],
  fov = 20,
  transparent = true,
  frontImage = null,
  backImage = null,
  imageFit = 'cover',
  lanyardImage = null,
  lanyardWidth = 1,
  children = null, // [inward prototype] extra scene parts, such as the camera rig
  cardOverlay = null // [inward prototype] (geometry) => a mesh drawn on the card, under the holder
}) {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="lanyard-wrapper">
      <Canvas
        camera={{ position: position, fov: fov }}
        dpr={[1, isMobile ? 1.5 : 2]}
        gl={{ alpha: transparent }}
        onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1)}
      >
        {/* [inward prototype] studio lighting: a soft key from the upper left, a low fill, and a cool rim
            from behind that catches the credential's edges, so its face has gentle tonal variation */}
        <ambientLight intensity={0.12} />
        <spotLight position={[1.5, 9, 7]} angle={0.42} penumbra={1} intensity={55} decay={2} color="#ffffff" />
        {/* the key: a soft spot from the upper left whose falloff crosses the card, lighter at the top corner */}
        <spotLight position={[-4, 5, 6]} target-position={[0.6, -1.9, 0]} angle={0.24} penumbra={1} intensity={175} decay={2} color="#fffaf3" />
        <directionalLight position={[4, -1, 6]} intensity={0.18} color="#eef1f6" />
        {/* a low, grazing light from the left: it finds the pearl sidewalls and the bevel */}
        <directionalLight position={[-7, 1.5, 1.2]} intensity={0.45} color="#ffffff" />
        <directionalLight position={[3, 5, -6]} intensity={1.4} color="#ffffff" />
        <Physics gravity={gravity} timeStep={isMobile ? 1 / 30 : 1 / 60}>
          <Band
            isMobile={isMobile}
            frontImage={frontImage}
            backImage={backImage}
            imageFit={imageFit}
            lanyardImage={lanyardImage}
            lanyardWidth={lanyardWidth}
            cardOverlay={cardOverlay}
          />
        </Physics>
        <Environment blur={0.75}>
          <Lightformer
            intensity={2}
            color="white"
            position={[0, -1, 5]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[-1, -1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[1, 1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={10}
            color="white"
            position={[-10, 0, 14]}
            rotation={[0, Math.PI / 2, Math.PI / 3]}
            scale={[100, 10, 1]}
          />
          {/* [inward prototype] large soft panels: an overhead softbox and a dim front card, for the metal and the holder */}
          <Lightformer intensity={1.6} color="white" position={[0, 6, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 6, 1]} />
          <Lightformer intensity={0.35} color="white" position={[0, 0, 10]} scale={[14, 10, 1]} />
        </Environment>
        {children}
      </Canvas>
    </div>
  );
}
function Band({
  maxSpeed = 50,
  minSpeed = 0,
  isMobile = false,
  frontImage = null,
  backImage = null,
  imageFit = 'cover',
  lanyardImage = null,
  lanyardWidth = 1,
  cardOverlay = null // [inward prototype]
}) {
  const band = useRef(),
    fixed = useRef(),
    j1 = useRef(),
    j2 = useRef(),
    j3 = useRef(),
    card = useRef(),
    cardMesh = useRef(); // [inward prototype]
  const vec = new THREE.Vector3(),
    ang = new THREE.Vector3(),
    rot = new THREE.Vector3(),
    dir = new THREE.Vector3();
  const segmentProps = { type: 'dynamic', canSleep: true, colliders: false, angularDamping: 4, linearDamping: 4 };
  const { nodes, materials } = useGLTF(cardGLB);
  const clasp = useMemo(() => claspDetail(nodes.clamp.geometry), [nodes]);
  const texture = useTexture(lanyardImage || lanyard);
  // useTexture must be called unconditionally; use a blank pixel when an image
  // isn't supplied for a given face, then skip compositing it below.
  const frontTex = useTexture(frontImage || BLANK_PIXEL);
  const backTex = useTexture(backImage || BLANK_PIXEL);

  // Composite the front/back images into the card's texture atlas (front = left
  // half, back = right half). Each image is drawn aspect-preserving (no stretch).
  const cardMap = useMemo(() => {
    const baseMap = materials.base.map;
    if (!frontImage && !backImage) return baseMap;

    const baseImg = baseMap.image;
    const W = baseImg.width;
    const H = baseImg.height;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return baseMap;
    // Keep the original baked atlas for the card edges and any untouched face.
    ctx.drawImage(baseImg, 0, 0, W, H);

    const drawFitted = (img, rect) => {
      const rx = rect.x * W;
      const ry = rect.y * H;
      const rw = rect.w * W;
      const rh = rect.h * H;
      const pick = imageFit === 'contain' ? Math.min : Math.max;
      const scale = pick(rw / img.width, rh / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = rx + (rw - dw) / 2;
      const dy = ry + (rh - dh) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    };

    if (frontImage && frontTex.image) drawFitted(frontTex.image, FRONT_UV_RECT);
    if (backImage && backTex.image) drawFitted(backTex.image, BACK_UV_RECT);

    const composite = new THREE.CanvasTexture(canvas);
    composite.colorSpace = THREE.SRGBColorSpace;
    composite.flipY = baseMap.flipY;
    composite.anisotropy = 16;
    composite.needsUpdate = true;
    return composite;
  }, [frontImage, backImage, imageFit, frontTex, backTex, materials.base.map]);
  // [inward prototype] the words' texture: the card's atlas size, with "Activate pass" centred on the front face,
  // drawn once Inter Medium has loaded (proportions corrected for the face's place in the atlas)
  useEffect(() => {
    const baseImg = materials.base.map?.image;
    if (!CARD_WORDS || !baseImg) return;
    let tex = null, gone = false;
    const W = baseImg.width, H = baseImg.height;
    (document.fonts?.load ? document.fonts.load('500 100px "Inter"') : Promise.resolve()).then(() => {
      if (gone) return;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const r = FRONT_UV_RECT, fw = r.w * W, fh = r.h * H;
      // one unit of the card's width and height in atlas pixels; the letters are drawn square in card units
      const ux = fw / 0.716, uy = fh / 1.0, sx = ux / uy;
      ctx.save();
      ctx.translate(r.x * W + fw / 2, r.y * H + fh * 0.555); // in the gap between the two recesses
      ctx.scale(sx, 1);
      const label = 'Activate pass';
      ctx.font = '500 100px "Inter", system-ui, sans-serif';
      const size = 100 * (fw * 0.5) / (ctx.measureText(label).width * sx); // about half the card's width
      ctx.font = `500 ${size}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(label, 0, 0);
      ctx.restore();
      tex = new THREE.CanvasTexture(c);
      tex.flipY = materials.base.map.flipY;
      tex.anisotropy = 16;
      cardText.uText.value = tex;
      cardText.uTexel.value.set(1 / W, 1 / H);
    });
    return () => { gone = true; tex?.dispose(); if (cardText.uText.value === tex) cardText.uText.value = null; };
  }, [materials.base.map]);
  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()])
  );
  // [inward prototype] three.js ignores a material's envMapIntensity while it borrows the scene's
  // environment, so the card and holder take the environment as their own map: the card can then
  // reflect the studio softly (satin) and the holder more clearly (glossy), each at its own strength
  const cardMat = useRef(), holderMat = useRef(), holderEdgeMat = useRef();
  const cardGeom = useMemo(makeCard, []);
  const holder = useMemo(makeHolder, []);
  const bandMat = useRef();
  const settle = useRef(0); // frames the card has been nearly still
  const [tilt] = useState(() => ({ amt: 0, x: 0, y: 0 })); // [inward prototype] the hover tilt, eased
  const scene = useThree((s) => s.scene);
  const [dragged, drag] = useState(false);
  const [hovered, hover] = useState(false);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 1.5, 0]
  ]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => void (document.body.style.cursor = 'auto');
    }
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    // [inward prototype] the see-through: follows the pull, then eases back once the card is let go
    {
      let want = 0; // the NFC inlay no longer shows on a pull (Amma, December 2026)
      if (import.meta.env.DEV && rig.debugXray != null) want = rig.debugXray; // dev only: hold the reveal for close-ups
      const x = cardXray.uXray;
      x.value = REDUCED_MOTION?.matches ? want : x.value + (want - x.value) * Math.min(1, delta * (dragged ? 10 : 3));
      if (x.value < 0.001) x.value = 0;
    }
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach(ref => ref.current?.wakeUp());
      // [inward prototype] the pull: the card follows the hand, but only a short way (mostly downward), so the
      // strap is drawn taut rather than stretched; how far down it went decides, on release, whether it enters
      const s = dragged.start;
      const x = Math.max(s.x - PULL_SIDE, Math.min(s.x + PULL_SIDE, vec.x - dragged.x));
      const y = Math.max(s.y - PULL_MAX, Math.min(s.y + PULL_UP, vec.y - dragged.y));
      dragged.pull = s.y - y;
      card.current?.setNextKinematicTranslation({ x, y, z: s.z });
    }
    if (fixed.current) {
      [j1, j2].forEach(ref => {
        if (!ref.current.lerped) ref.current.lerped = new THREE.Vector3().copy(ref.current.translation());
        const clampedDistance = Math.max(0.1, Math.min(1, ref.current.lerped.distanceTo(ref.current.translation())));
        ref.current.lerped.lerp(
          ref.current.translation(),
          // [inward prototype] capped at 1: on a slow frame the original value can overshoot and break the strap
          Math.min(1, delta * (minSpeed + clampedDistance * (maxSpeed - minSpeed)))
        );
      });
      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.lerped);
      curve.points[2].copy(j1.current.lerped);
      curve.points[3].copy(fixed.current.translation());
      band.current.geometry.setPoints(curve.getPoints(isMobile ? 16 : 32));
      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
      // [inward prototype] at rest: a gentle pendulum sway, and a smooth tilt toward the pointer while it is
      // over the card (velocity nudges only: the joints and colliders are untouched). None with reduced motion.
      if (rig.progress <= 0.002 && !dragged && !REDUCED_MOTION?.matches) {
        const c = card.current;
        // the drop-in, once (asked for by the page when the opening shows)
        if (rig.dropIn) {
          rig.dropIn = false;
          rig.dropAt = state.clock.elapsedTime;
          [card, j1, j2, j3].forEach((ref) => ref.current?.wakeUp());
          c.setLinvel({ x: DROP_SIDE, y: DROP_LIFT, z: 0 }, true);
          j3.current?.setLinvel({ x: DROP_SIDE * 0.7, y: DROP_LIFT * 0.7, z: 0 }, true);
        }
        const t = rig.dropAt < 0 ? 0 : state.clock.elapsedTime - rig.dropAt;
        const ramp = Math.min(1, Math.max(0, (t - SWAY_DELAY) / 3)); // begins once the drop-in has settled
        if (ramp > 0) {
          c.wakeUp();
          const v = c.linvel();
          const target = SWAY_SPEED * ramp * Math.cos((t - SWAY_DELAY) * SWAY_W);
          c.setLinvel({ x: v.x + (target - v.x) * Math.min(1, delta * 1.5), y: v.y, z: v.z }, true);
        }
        tilt.amt += ((rig.hovered ? 1 : 0) - tilt.amt) * Math.min(1, delta * 4);
        const q = rig.cardQuad;
        if (tilt.amt > 0.002 && q) {
          const cx = (q[0] + q[4]) / 2, cy = (q[1] + q[5]) / 2;
          const hw = Math.max(1, Math.abs(q[2] - q[0]) / 2), hh = Math.max(1, Math.abs(q[7] - q[1]) / 2);
          const px = (state.pointer.x * 0.5 + 0.5) * state.size.width, py = (0.5 - state.pointer.y * 0.5) * state.size.height;
          const nx = Math.max(-1, Math.min(1, (px - cx) / hw)), ny = Math.max(-1, Math.min(1, (py - cy) / hh));
          tilt.x += (ny * TILT_PITCH * tilt.amt - tilt.x) * Math.min(1, delta * 5);
          tilt.y += (nx * TILT_YAW * tilt.amt - tilt.y) * Math.min(1, delta * 5);
          const r = c.rotation(), a = c.angvel(), k = Math.min(1, delta * 6);
          c.setAngvel({ x: a.x + ((tilt.x - r.x) * 9 - a.x) * k, y: a.y + ((tilt.y - r.y) * 9 - a.y) * k, z: a.z }, true);
        }
      }
      // dev server only (stripped from builds): a test can hold the card turned, for a three-quarter view
      if (import.meta.env.DEV) { window.__scene = state.scene; window.__holderLook = holderLook; window.__cardXray = cardXray; } // dev only: for inspecting the scene in tests
    if (import.meta.env.DEV && rig.debugTurn) {
        card.current.setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(rig.debugTurn[0], rig.debugTurn[1], 0)), true);
        card.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
      }
      // [inward prototype] as the visitor moves in, the card slows and comes to rest facing them
      if (rig.progress > 0.002) {
        const k = Math.min(1, rig.progress / 0.12);
        const a = card.current.angvel(), v = card.current.linvel();
        card.current.setAngvel({ x: a.x * (1 - 0.2 * k), y: (a.y - rot.y * 2 * k) * (1 - 0.2 * k), z: a.z * (1 - 0.2 * k) });
        card.current.setLinvel({ x: v.x * (1 - 0.12 * k), y: v.y * (1 - 0.12 * k), z: v.z * (1 - 0.12 * k) });
      }
    }
    // [inward prototype] where the strap fades out: just below the headline, in device pixels
    const fade = bandMat.current?.userData.fade;
    if (fade) {
      const dpr = state.viewport.dpr, clear = (rig.strapClear || 0) + STRAP_GAP;
      fade.uClear.value = clear * dpr;
      fade.uFull.value = (clear + STRAP_FADE) * dpr;
      fade.uHeight.value = state.size.height * dpr;
    }
    if (scene.environment) {
      for (const m of [cardMat.current, holderMat.current, holderEdgeMat.current]) {
        if (m && m.envMap !== scene.environment) { m.envMap = scene.environment; m.needsUpdate = true; }
      }
    }
    // [inward prototype] the pressed words: they come up once the lanyard has settled (slowly, or at once with reduced
    // motion), and give way as the card comes forward, where the recessed controls take their place
    {
      const want = rig.settled && cardText.uText.value ? 1 - THREE.MathUtils.smoothstep(rig.progress, 0.1, 0.27) : 0;
      const a = cardText.uTextAmt;
      a.value = REDUCED_MOTION?.matches ? want : a.value + (want - a.value) * Math.min(1, delta / 0.45);
      if (a.value < 0.002) a.value = 0;
    }
    // [inward prototype] the centre of the card's face, for the camera
    if (cardMesh.current) {
      const g = cardMesh.current.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      g.boundingBox.getCenter(rig.cardCenter);
      cardMesh.current.localToWorld(rig.cardCenter);
      rig.cardMesh = cardMesh.current; // for the camera rig, which places the page's layer on the face
      rig.cardReady = true;
    }
    // [inward prototype] the entrance's end: once the drop-in has been given (or left out) and the card has
    // come nearly to rest (slower than the sway ever moves it) for a moment, the lanyard counts as settled
    if (!rig.settled && (rig.dropAt >= 0 || rig.noDrop) && card.current) {
      const v = card.current.linvel(), w = card.current.angvel();
      const slow = Math.hypot(v.x, v.y, v.z) < 0.3 && Math.hypot(w.x, w.y, w.z) < 0.35;
      settle.current = slow ? settle.current + 1 : 0;
      if (settle.current >= 12) { rig.settled = true; window.dispatchEvent(new Event('lanyard:settled')); }
    }
  });

  curve.curveType = 'chordal';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

  return (
    <>
      <group position={[0, 4 - CARD_DROP * 2.25, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[2, 0, 0]} ref={card} {...segmentProps} type={dragged ? 'kinematicPosition' : 'dynamic'}>
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => (hover(true), (rig.hovered = true))}
            onPointerOut={() => (hover(false), (rig.hovered = false))}
            // [inward prototype] pull to enter: at the cover the card can be taken hold of and pulled down; let go
            // past the mark and it goes in (rig.onPull), short of it the card just swings back. A touch has no hover
            // before it, so the press itself marks the card as under the finger.
            onPointerDown={(e) => {
              rig.hovered = true;
              if (rig.progress > 0.002 || !rig.onPull || !card.current) return;
              e.stopPropagation();
              e.target.setPointerCapture(e.pointerId);
              const t = card.current.translation();
              rig.pulling = true;
              drag({ ...new THREE.Vector3().copy(e.point).sub(vec.set(t.x, t.y, t.z)), start: { x: t.x, y: t.y, z: t.z }, pull: 0 });
            }}
            onPointerUp={(e) => {
              e.target.releasePointerCapture?.(e.pointerId);
              if (!dragged) return;
              const pulled = dragged.pull >= PULL_ENTER;
              drag(false);
              rig.pulling = false;
              if (pulled) rig.onPull?.();
            }}
            onPointerCancel={() => { drag(false); rig.pulling = false; }}
          >
            {/* [inward prototype] the card sits lower in the holder: the clasp now hooks the holder's tab, not the card */}
            <group position={[0, CARD_DROP, 0]}>
            {/* [inward prototype] the card: blank matte off-white PVC (#f2f2f0), lit by the studio key with a soft environment reflection */}
            <mesh ref={cardMesh} geometry={cardGeom}>
              <meshPhysicalMaterial
                ref={cardMat}
                transparent
                // no texture: the rebuilt card's UVs don't follow the old model's atlas, and the card image is plain white
                color={CARD_COLOUR}
                clearcoat={0.18}
                clearcoatRoughness={0.4}
                roughness={0.52}
                sheen={0.35}
                sheenRoughness={0.6}
                sheenColor="#ffffff"
                envMapIntensity={0.32}
                metalness={0}
                onBeforeCompile={(sh) => { slotCut(sh, false, [1, 1, 1], false); faceDetail(sh); if (CARD_WORDS) cardTextIn(sh); }}
                customProgramCacheKey={() => 'card-inlay'}
              />
            </mesh>
            {/* [inward prototype] anything drawn on the card's face sits here, between the card and its holder */}
            {cardOverlay && cardOverlay(cardGeom)}
            </group>
            {/* [inward prototype] the clear holder round the card, its slot in the tab at the top */}
            <mesh geometry={holder} renderOrder={2}>
              {/* the faces: clear polycarbonate with a faint frost, so the plastic reads against the black, and a glossy
                  coat that takes the studio's light; it only adds light, as clear plastic does, so it never greys the card */}
              <meshPhysicalMaterial attach="material-0" ref={holderMat} color="#1d1f21" transparent blending={THREE.AdditiveBlending}
                roughness={0.38} metalness={0} ior={1.585} specularIntensity={0.6} clearcoat={1} clearcoatRoughness={0.38} envMapIntensity={0.3} depthWrite={false}
                onBeforeCompile={(sh) => holderGlass(sh, holderLook.face)} customProgramCacheKey={() => 'holder-face'} />
              {/* the edges and the slot's walls: the plastic's thickness, catching the side light as a fine edge */}
              <meshPhysicalMaterial attach="material-1" ref={holderEdgeMat} color="#e9edf1" transparent opacity={0.3}
                roughness={0.25} metalness={0} ior={1.585} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={0.8} depthWrite={false}
                onBeforeCompile={(sh) => holderGlass(sh, holderLook.edge)} customProgramCacheKey={() => 'holder-edge'} />
            </mesh>
            {/* [inward prototype] silver hardware (the model's metal, set to a bright brushed silver) */}
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-color="#d9dce2" material-metalness={1} material-roughness={0.22} />
            {/* the clasp's reverse side made legible: its lever, rivet heads and the slot in the spine (claspDetail.js) */}
            <mesh geometry={clasp.geometry} material={materials.metal} material-color="#d9dce2" material-metalness={1} material-roughness={0.22} />
            {clasp.extras.map(([kind, g], i) => kind === 'recess'
              ? <mesh key={i} geometry={g}><meshStandardMaterial color="#2b2d31" metalness={1} roughness={0.6} /></mesh>
              : <mesh key={i} geometry={g} material={materials.metal} />)}
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          ref={bandMat}
          transparent
          onBeforeCompile={fadeBelowHeadline}
          color="white"
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          useMap
          map={texture}
          repeat={[-4, 1]}
          lineWidth={lanyardWidth}
        />
      </mesh>
    </>
  );
}
