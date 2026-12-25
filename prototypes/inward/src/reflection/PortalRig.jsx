import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFBO } from "@react-three/drei";
import * as THREE from "three";
import { rig } from "../react-bits/Lanyard.jsx";
import { glass } from "./GlassReflection.jsx";
import { portal, toDisplay } from "./shared.js";
import { makeRoom } from "./room.js";

/*
  The camera for the test page, and the frame itself. stage.p (0 to 1) is one continuous movement
  from the credential, through its face, into the space inside it.

  The approach is measured so the card grows at an even, steady pace (the distance shrinks by the same
  proportion every moment), then carries on at the same speed through the surface and slows to rest
  inside. Everything else follows the distance, not a clock:
    the reflection holds until the card is most of the screen, then thins (glass.approach), so the
    space shows through the face while the card's edges, sleeve and highlights are still there;
    once the card overfills the screen, the view crosses: in the same frame, the room that the face
    was showing is drawn full screen from the same image, so there is no seam and no blank frame.
*/
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const CARD_W = 1.6, CARD_H = 2.25;
const SPLIT = 0.55; // share of the movement spent approaching the surface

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

export default function PortalRig({ phone, stage }) {
  const { gl, size } = useThree();
  const fbo = useFBO();
  const { scene: roomScene, room } = useMemo(() => makeRoom(), []);
  const { scene: quadScene, mat: quadMat } = useScreenQuad();
  const card = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    portal.texture = fbo.texture;
    return () => { portal.texture = null; };
  }, [fbo]);

  // priority 1: after the physics has moved the card; draws the frame itself
  useFrame(({ camera, scene }) => {
    if (rig.cardReady) {
      card.lerp(rig.cardCenter, card.lengthSq() === 0 ? 1 : 0.08);
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const aspect = size.width / size.height;
      const prove = CARD_H / (2 * tan * (phone ? 0.44 : 0.5));
      // the distance at which the face covers the whole screen, with a margin past every edge
      const fill = Math.min(CARD_H / (2 * tan), CARD_W / (2 * tan * aspect)) * 0.8;
      const near = fill * 0.5; // where the even approach hands over to straight travel
      const e = clamp(stage.p);
      let dist;
      if (e <= SPLIT) {
        dist = prove * Math.pow(near / prove, e / SPLIT);
      } else {
        // same speed as the approach had at the hand-over, so the movement never jolts
        const speed = (near * Math.log(prove / near)) / SPLIT;
        dist = near - speed * (e - SPLIT);
      }
      const lift = 0.12 * (1 - clamp(e / SPLIT));
      camera.position.set(card.x, card.y + lift, card.z + dist);
      camera.lookAt(card.x, card.y + lift - 0.05 * clamp((e - SPLIT) / (1 - SPLIT)), card.z + dist - 1);
      camera.updateMatrixWorld();

      // how much of the screen the card covers along its narrower fit (width on a laptop, height on a
      // phone): 1 once its edges reach the screen's edges
      const d = Math.max(dist, 1e-3);
      const cover = Math.min(CARD_H / (2 * tan * d), CARD_W / (2 * tan * aspect * d));
      glass.approach = dist <= 0 ? 0 : 1 - smooth(clamp((cover - 0.5) / (1.0 - 0.5)));
      portal.over = smooth(clamp((fill - dist) / (fill - near * 1.2)));
      portal.inside = portal.show && dist < near * 1.2;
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
