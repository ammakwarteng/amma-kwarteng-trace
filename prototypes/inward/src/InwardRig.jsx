import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFBO } from "@react-three/drei";
import * as THREE from "three";
import { rig } from "./react-bits/Lanyard.jsx";
import { glass } from "./reflection/GlassReflection.jsx";
import { portal, toDisplay } from "./reflection/shared.js";
import { makeRoom } from "./reflection/room.js";

/*
  The homepage camera, and the frame itself. The entrance is one value, e (0 to 1):
    0      the opening composition: the lanyard small in a wide frame, under the rotating headline
    0 to P the camera comes forward until the credential is large and facing the visitor, and its
           face turns to glass ("Who are you?", then "Prove your identity.", where it waits)
    P to 1 one continuous move into the card: the card grows at an even pace, the reflection holds
           and then thins as the card fills the screen (the space inside shows through the face while
           its edges, sleeve and highlights are still there), the view passes through the surface,
           and carries on into the space inside, where the page hands over to About.
  The room is drawn from the same camera into an off-screen image, shown through the card's face
  (the technique of drei's MeshPortalMaterial); at the crossing the same image is drawn full screen
  in the same frame, so there is no seam and no blank frame.
*/
export const PROVE = 0.3;
const corner = new THREE.Vector3(); // where the entrance waits, at "Prove your identity."
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const CARD_W = 1.6, CARD_H = 2.25;
const SPLIT = 0.55; // share of the move through spent approaching the surface
// The composition is solved from the page: each headline keeps its own clear space, and the strap
// comes in beneath it (a soft fade, then a visible length) before the clip and the card, whose foot
// stays clear of the signature (opening) or the camera link (at the glass). Sizes never exceed the
// original framing; on a short screen the credential simply sits a little smaller.
const HW_TOP = 1.59, CARD_FOOT = -1.125; // hardware top and card foot, from the card's centre (world units)
const REST = new THREE.Vector3(0, -0.562, -0.042); // where the card hangs at rest
export const STRAP_GAP = 10, STRAP_FADE = 56; // px under the lettering: fully faded, then fully there
const STRAP_SHOW = 44; // px of strap fully visible above the clip
const ROOM_BELOW = 28; // px between the card's foot and the signature or the camera link

function useScreenQuad() {
  return useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uRoom: { value: null } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uRoom;
        varying vec2 vUv;
        ${toDisplay}
        void main() { gl_FragColor = vec4(toDisplay(texture2D(uRoom, vUv).rgb), 1.0); }
      `,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    quad.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(quad);
    return { scene, mat };
  }, []);
}

export default function InwardRig({ phone, state, opening }) {
  const { gl, size } = useThree();
  const fbo = useFBO();
  const { scene: roomScene, room } = useMemo(() => makeRoom(), []);
  const { scene: quadScene, mat: quadMat } = useScreenQuad();
  const card = useMemo(() => new THREE.Vector3(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  // the opening view looks toward the scene's centre (as the canvas's own camera does); the glass and
  // everything after look straight ahead
  const look = useMemo(() => new THREE.Vector3(), []);
  const openPos = useMemo(() => new THREE.Vector3(), []);
  // a face-on framing: camera distance and height above the card that put the hardware's top at yTop
  // and the card's foot at yBot (px from the top), with the card no taller than maxShare of the screen
  const frameFor = (yTop, yBot, maxShare, tan, H) => {
    const span = HW_TOP - CARD_FOOT;
    const minD = 2.25 / (2 * tan * maxShare);
    const d = Math.max(minD, (H * span) / (2 * tan * Math.max(40, yBot - yTop)));
    return { d, lift: HW_TOP - (1 - (2 * yTop) / H) * tan * d };
  };

  useEffect(() => {
    portal.texture = fbo.texture;
    return () => { portal.texture = null; };
  }, [fbo]);

  // priority 1: after the physics has moved the card; draws the frame itself
  useFrame(({ camera, scene }) => {
    const e = clamp(state.p);
    if (rig.cardReady) {
      card.lerp(rig.cardCenter, card.lengthSq() === 0 ? 1 : 0.08);
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const aspect = size.width / size.height;
      const H = size.height, L = rig.layout;
      const clear = STRAP_GAP + STRAP_FADE + STRAP_SHOW;
      const open = frameFor((L?.hero ?? H * 0.26) + clear, (L?.sig ?? H * 0.88) - ROOM_BELOW, phone ? 0.335 : 0.375, tan, H);
      const glassFrame = frameFor((L?.story ?? H * 0.21) + clear, (L?.cam ?? H - 8) - ROOM_BELOW, phone ? 0.64 : 0.62, tan, H); // large enough to read the choice on its face
      const prove = glassFrame.d, LIFT = glassFrame.lift;
      openPos.set(REST.x, REST.y + open.lift, REST.z + open.d);
      // the distance at which the face covers the whole screen, with a margin past every edge
      const fill = Math.min(CARD_H / (2 * tan), CARD_W / (2 * tan * aspect)) * 0.8;
      const near = fill * 0.5; // where the even approach hands over to straight travel
      let dist = prove, lift = LIFT, tilt = 0;
      look.set(0, 0, -1);
      if (e <= PROVE) {
        const t = smooth(e / PROVE);
        pos.set(card.x, card.y + LIFT, card.z + prove).sub(openPos).multiplyScalar(t).add(openPos);
      } else {
        const f = (e - PROVE) / (1 - PROVE);
        if (f <= SPLIT) dist = prove * Math.pow(near / prove, f / SPLIT);
        else dist = near - ((near * Math.log(prove / near)) / SPLIT) * (f - SPLIT); // same speed, no jolt
        lift = LIFT * (1 - clamp(f / SPLIT));
        tilt = 0.05 * clamp((f - SPLIT) / (1 - SPLIT));
        pos.set(card.x, card.y + lift, card.z + dist);
      }
      camera.position.copy(pos);
      camera.lookAt(pos.x + look.x, pos.y + look.y - tilt, pos.z + look.z);
      camera.updateMatrixWorld();
      // the card's face on screen (its four corners, in CSS pixels), for the layer the page draws on it
      if (rig.cardMesh) {
        const bb = rig.cardMesh.geometry.boundingBox;
        const q = rig.cardQuad || (rig.cardQuad = new Float32Array(8));
        [[bb.min.x, bb.max.y], [bb.max.x, bb.max.y], [bb.max.x, bb.min.y], [bb.min.x, bb.min.y]].forEach(([x, y], i) => {
          corner.set(x, y, bb.max.z);
          rig.cardMesh.localToWorld(corner).project(camera);
          q[i * 2] = (corner.x * 0.5 + 0.5) * size.width;
          q[i * 2 + 1] = (0.5 - corner.y * 0.5) * size.height;
        });
      }

      // the glass comes onto the card's face on the way to "Prove your identity.", and thins away
      // once the card's edges near the screen's edges (its narrower fit: width on a laptop, height on a phone)
      const d = Math.max(dist, 1e-3);
      const cover = Math.min(CARD_H / (2 * tan * d), CARD_W / (2 * tan * aspect * d));
      const fadeIn = smooth(clamp((e - 0.08) / (PROVE - 0.08)));
      const fadeOut = e <= PROVE ? 1 : dist <= 0 ? 0 : 1 - smooth(clamp((cover - 0.5) / (1.0 - 0.5)));
      glass.approach = fadeIn * fadeOut;
      glass.presence = fadeIn;
      portal.show = e > PROVE - 0.02;
      portal.over = e <= PROVE ? 0 : smooth(clamp((fill - dist) / (fill - near * 1.2)));
      portal.inside = e > PROVE && dist < near * 1.2;
      room.position.copy(card);
    }

    gl.getDrawingBufferSize(portal.res);
    if (portal.show) {
      gl.setRenderTarget(fbo);
      gl.render(roomScene, camera);
      gl.setRenderTarget(null);
    }
    if (portal.inside) {
      quadMat.uniforms.uRoom.value = fbo.texture;
      gl.render(quadScene, camera);
    } else {
      gl.render(scene, camera);
    }
  }, 1);

  return null;
}
