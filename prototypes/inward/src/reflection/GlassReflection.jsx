import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { slotOutside } from "./shared.js";
import * as THREE from "three";

/*
  The credential's face as a mirror, adapted from React Bits' Reflective Card (its "Mirror" preset with
  the camera source, light theme): a pale metal plate that reflects the visitor's mirrored camera
  image, slightly frosted, with a faint ripple in the surface, a brushed grain, a soft studio key
  light and a fine bright bevel. Here it is drawn on the 3D card's own face, so the reflection and the
  highlights move with the card. Everything happens on the graphics card, frame by frame: nothing is
  copied, kept or sent anywhere.

  The page drives it through `glass`:
    video     a THREE.VideoTexture of the live camera, or null
    mirror    0 the white card, 1 the mirror (a smooth change of material)
    frost     how frosted the reflection is (0 clear, 1 very soft)
    sweep     -1 idle; 0 to 1, one pass of soft silver-white light through the material
    glint     -1 idle; 0 to 1, one soft glint across the white card (on the opening screen)
    approach  set by the camera rig: 1 at the usual distance, thinning to 0 as the card fills the
              screen, so the face gives way to the room inside the card
*/
export const glass = { video: null, mirror: 0, frost: 0.28, sweep: -1, glint: -1, approach: 1, presence: 1 };

const vertexShader = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vNormalLocal;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vLocal = position;
    vNormalLocal = normal;
    vNormalView = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uVideo;
  uniform float uLive;
  uniform float uVideoAspect;
  uniform vec3 uBBMin;
  uniform vec3 uBBSize;
  uniform float uMirror;
  uniform float uFrost;
  uniform float uSweep;
  uniform float uGlint;
  uniform float uApproach;
  varying vec3 vLocal;
  varying vec3 vNormalLocal;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  // Reflective Card settings (Mirror preset; roughness and warp a little up for a frosted finish)
  const float METAL = 1.0;
  const float ROUGH = 0.18;
  const float WARP = 0.3;
  const float SHINE = 1.0;
  const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
  const vec2 SWEEP = vec2(0.5, 0.86);

  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  vec2 hash2(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
  }
  // gradient noise with its slope (for the surface ripple)
  vec3 gradientNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    vec2 ga = hash2(i), gb = hash2(i + vec2(1.0, 0.0)), gc = hash2(i + vec2(0.0, 1.0)), gd = hash2(i + vec2(1.0, 1.0));
    float va = dot(ga, f), vb = dot(gb, f - vec2(1.0, 0.0)), vc = dot(gc, f - vec2(0.0, 1.0)), vd = dot(gd, f - vec2(1.0, 1.0));
    float k = va - vb - vc + vd;
    float value = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
    vec2 slope = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd) + du * (u.yx * k + vec2(vb, vc) - va);
    return vec3(value, slope);
  }
  float valueNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float erf(float x) {
    float x2 = x * x;
    return sign(x) * sqrt(1.0 - exp(-x2 * (1.2732395 + 0.147 * x2) / (1.0 + 0.147 * x2)));
  }
  float band(float x, float halfWidth, float sigma) {
    float s = 1.4142136 * max(sigma, 0.0001);
    return 0.5 * (erf((x + halfWidth) / s) - erf((x - halfWidth) / s));
  }
  float strip(vec2 q, vec2 center, vec2 dir, float halfWidth, vec2 sigma) {
    vec2 normal = vec2(-dir.y, dir.x);
    return band(dot(q - center, normal), halfWidth, length(sigma * normal));
  }
  // the studio the plate reflects where there is no camera image: a key strip, a top light, a side light
  float softbox(vec2 q, vec2 sigma) {
    float key = strip(q, vec2(-0.1, -0.16), normalize(SWEEP), 0.022, sigma + 0.018);
    float top = band(q.y + 0.6, 0.12, sigma.y + 0.05);
    float side = band(q.x - 0.46, 0.05, sigma.x + 0.05);
    return key + top * 0.8 + side * 0.35;
  }
  float room(vec2 q, vec2 sigma) {
    float fall = smoothstep(-0.55, 0.5, q.y);
    float flag = strip(q, vec2(0.24, -0.02), normalize(SWEEP), 0.09, sigma + 0.08);
    return mix(0.85, 0.12, fall) * (1.0 - 0.6 * flag);
  }

  // the camera image, mirrored and cropped to fill the card's portrait face
  vec3 sampleVideo(vec2 uv) {
    uv.x = 1.0 - uv.x;
    float cardAspect = uBBSize.x / uBBSize.y;
    if (uVideoAspect > cardAspect) uv.x = (uv.x - 0.5) * cardAspect / uVideoAspect + 0.5;
    else uv.y = (uv.y - 0.5) * uVideoAspect / cardAspect + 0.5;
    return texture2D(uVideo, clamp(uv, 0.001, 0.999)).rgb;
  }
  vec3 toLinear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }

  ${slotOutside}
  void main() {
    if (vNormalLocal.z < 0.5) discard; // only the face toward the visitor
    vec2 uv = (vLocal.xy - uBBMin.xy) / uBBSize.xy;
    vec2 c = uv - 0.5;
    float aspect = uBBSize.x / uBBSize.y;
    vec2 p = c * vec2(aspect, 1.0); // the face in units of its height, centred
    float open = slotOutside(vLocal.xy);

    // one soft glint across the white card (opening screen): light sliding over a satin surface
    float glintA = 0.0;
    if (uGlint >= 0.0) {
      float g = dot(c, normalize(vec2(0.62, -0.78))) - mix(-0.75, 0.75, uGlint);
      glintA = exp(-g * g * 160.0) * 0.16 + exp(-g * g * 18.0) * 0.035;
      glintA *= sin(3.14159 * clamp(uGlint, 0.0, 1.0));
    }

    float m = uMirror * uApproach;
    if (m < 0.002 && glintA < 0.002) discard;

    // the plate's bevel: a fine chamfer just inside the edge
    float edgeD = max(abs(c.x) * aspect / (0.5 * aspect), abs(c.y) / 0.5);
    float chamfer = smoothstep(0.972, 0.995, edgeD);
    vec2 outward = normalize(c + 1e-5) * chamfer;

    // surface ripple and brushed grain (Reflective Card)
    vec2 wp = p * 2.4;
    vec3 w1 = gradientNoise(wp);
    vec3 w2 = gradientNoise(wp * 2.07 + 13.7);
    vec2 ripple = (w1.yz + w2.yz * 0.5) * WARP;
    vec2 slope = outward + ripple * 0.008;
    vec2 px = p * 320.0;
    float grain = valueNoise(vec2(px.x * 0.008, px.y * 0.55)) * 0.45 + valueNoise(vec2(px.x * 0.019 + 3.7, px.y * 0.23)) * 0.35 + valueNoise(vec2(px.x * 0.004 + 9.2, px.y * 0.09)) * 0.2;
    float brush = ROUGH * ROUGH;
    slope.y += (grain - 0.5) * brush * 0.004;

    // where the plate reflects: the real view direction off the card's real normal, so the
    // reflection and the light slide as the card turns
    vec3 N = normalize(vNormalView + vec3(slope, 0.0) * 0.6);
    vec3 V = normalize(vViewPos);
    vec3 bounce = reflect(V, N);
    vec2 q = bounce.xy / max(bounce.z, 0.2) * 0.9 + p * 0.35;
    vec2 sigma = vec2(0.012, 0.012) + vec2(0.004, 0.05) * ROUGH;

    // the optical sweep: soft light passing through the material once, bending and diffusing what it
    // crosses, then leaving the surface a touch brighter for a moment
    float sweepCore = 0.0, sweepHalo = 0.0, passed = 0.0;
    vec2 bend = vec2(0.0);
    if (uSweep >= 0.0) {
      vec2 dir = normalize(vec2(0.34, -0.94));
      float front = mix(-0.72, 0.72, uSweep);
      float s = dot(c, dir) - front;
      sweepCore = exp(-s * s * 220.0);
      sweepHalo = exp(-s * s * 26.0);
      passed = smoothstep(0.02, -0.25, s) * (1.0 - uSweep);
      bend = dir * (-s * exp(-s * s * 60.0)) * 0.22; // refraction at the band's edges
    }

    // the reflected image: the mirrored camera, frosted (more softly inside the sweep)
    vec2 shift = clamp((q - p) * 0.06 + ripple * 0.03, -0.2, 0.2);
    vec2 suv = uv + shift + bend;
    float radius = 0.004 + uFrost * 0.03 + sweepHalo * 0.022;
    vec3 col = vec3(0.0);
    for (int i = 0; i < 24; i++) {
      float fi = float(i);
      float r = sqrt((fi + 0.5) / 24.0) * radius;
      float a = fi * 2.39996;
      vec2 o = vec2(cos(a), sin(a) * (1.0 + 2.5 * ROUGH)) * r * vec2(1.0, aspect);
      col += uLive > 0.5 ? sampleVideo(suv + o) : vec3(0.0);
    }
    col /= 24.0;
    // exposure from the image's own average (a coarse look across it), as the Reflective Card does
    float mean = 0.0;
    if (uLive > 0.5) {
      for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
        mean += dot(toLinear(sampleVideo(vec2(0.125 + float(x) * 0.25, 0.125 + float(y) * 0.25))), LUMA);
      }
      mean /= 16.0;
    }
    vec3 captured = toLinear(col) * (0.5 / max(mean, 0.02));
    captured = vec3(dot(captured, LUMA)); // monochrome
    captured = pow(max(captured * 1.2, 0.0), vec3(1.5));

    float capture = uLive;
    vec3 scene = mix(vec3(room(q, sigma)), captured, capture * (1.0 - chamfer) * 0.82);
    scene *= 1.0 + (grain - 0.5) * brush * 0.3;
    float highlight = softbox(q, sigma) * SHINE;
    // light theme: a pale plate that the reflection darkens
    vec3 color = vec3(0.83, 0.83, 0.85) * (1.0 - 0.62 * METAL * (1.0 - clamp(scene, 0.0, 1.0))) + highlight * 0.3;
    color = min(color, 0.7) + 0.3 * (1.0 - exp(-max(color - 0.7, 0.0) / 0.3));
    color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
    // the camera, clear and in its own colour (Amma, December 2026): the sharp image over the plate, with only
    // a faint sheen of the studio light left on it so it still reads as the card's glass
    if (uLive > 0.5) {
      vec3 clear = sampleVideo(uv + ripple * 0.0015);
      clear = clear + softbox(q, sigma) * 0.06;
      color = mix(color, clamp(clear, 0.0, 1.0), (1.0 - chamfer) * 0.94);
    }
    // the sweep's light: silver-white, diffuse around a brighter core
    color = mix(color, vec3(0.97, 0.97, 0.975), clamp(sweepCore * 0.6 + sweepHalo * 0.16, 0.0, 1.0));
    color += passed * 0.035;
    color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

    // premultiplied: the mirror covers the white card as it arrives; the glint only adds light
    float alpha = m * open;
    vec3 outCol = color * alpha + vec3(glintA) * open * (1.0 - m);
    if (alpha < 0.002 && glintA * open < 0.002) discard;
    gl_FragColor = vec4(outCol, alpha);
  }
`;

export default function GlassReflection({ geometry }) {
  const blank = useMemo(() => new THREE.DataTexture(new Uint8Array([200, 200, 200, 255]), 1, 1), []);
  const uniforms = useMemo(() => {
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const bb = geometry.boundingBox;
    return {
      uVideo: { value: blank },
      uLive: { value: 0 },
      uVideoAspect: { value: 4 / 3 },
      uBBMin: { value: bb.min.clone() },
      uBBSize: { value: bb.getSize(new THREE.Vector3()) },
      uMirror: { value: 0 },
      uFrost: { value: 0.28 },
      uSweep: { value: -1 },
      uGlint: { value: -1 },
      uApproach: { value: 1 },
    };
  }, [geometry, blank]);

  useFrame(() => {
    const u = uniforms;
    const v = glass.video;
    const img = v?.image;
    const ready = v && img && img.videoWidth > 0;
    u.uVideo.value = ready ? v : blank;
    u.uLive.value = ready ? 1 : 0;
    if (ready) u.uVideoAspect.value = img.videoWidth / img.videoHeight;
    u.uMirror.value = glass.mirror;
    u.uFrost.value = glass.frost;
    u.uSweep.value = glass.sweep;
    u.uGlint.value = glass.glint;
    u.uApproach.value = glass.approach;
  });

  return (
    // a hair larger than the card, so it sits on the face but under the sleeve
    <mesh geometry={geometry} scale={[1.004, 1.004, 1.6]} renderOrder={1.5}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        premultipliedAlpha
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  );
}
