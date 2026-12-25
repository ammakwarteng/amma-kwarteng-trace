import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { portal, toDisplay, slotOutside } from "./shared.js";
import { glass } from "./GlassReflection.jsx";

/*
  The card's face as a window onto the inside of the credential (the technique of drei's
  MeshPortalMaterial: the room is drawn from the same camera into an off-screen image, and the face
  shows that image at the matching place on screen, so it behaves like a real opening with depth).
  Only the card's front face is used, taken from the card's own geometry so the rounded corners match.
  It sits under the glass, so the reflection, the sheen and the edge stay on top of it.
*/
function frontFace(geometry) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  const pos = g.attributes.position, nor = g.attributes.normal;
  const keep = [];
  for (let i = 0; i < pos.count; i += 3) {
    if (nor.getZ(i) + nor.getZ(i + 1) + nor.getZ(i + 2) > 1.5) {
      for (let k = 0; k < 3; k++) keep.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(keep, 3));
  return out;
}

export default function CardPortal({ geometry }) {
  const face = useMemo(() => frontFace(geometry), [geometry]);
  const mesh = useRef(null);
  const blank = useMemo(() => new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), []);
  const uniforms = useMemo(() => ({ uRoom: { value: blank }, uRes: { value: new THREE.Vector2(1, 1) }, uOpen: { value: 0 } }), [blank]);
  useFrame(() => {
    // the card stays white at "Prove your identity."; the window opens as the camera goes through
    const openness = portal.show ? 1 - glass.approach : 0;
    uniforms.uOpen.value = openness;
    if (mesh.current) mesh.current.visible = openness > 0.002;
    uniforms.uRoom.value = portal.texture || blank;
    uniforms.uRes.value.copy(portal.res);
  });
  return (
    <mesh ref={mesh} geometry={face} position={[0, 0, 0.0015]} renderOrder={1} visible={false}>
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={/* glsl */ `varying vec2 vLocal; void main() { vLocal = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
        fragmentShader={/* glsl */ `
          uniform sampler2D uRoom;
          uniform vec2 uRes;
          uniform float uOpen;
          varying vec2 vLocal;
          ${toDisplay}
          ${slotOutside}
          void main() { if (slotOutside(vLocal) < 0.5) discard; gl_FragColor = vec4(toDisplay(texture2D(uRoom, gl_FragCoord.xy / uRes).rgb), uOpen); }
        `}
      />
    </mesh>
  );
}
