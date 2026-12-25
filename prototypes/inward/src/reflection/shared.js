import * as THREE from "three";

// what the camera rig, the card's window and the glass share
//   show     the window is drawn on the card's face (off until the visitor moves in)
//   over     0 to 1 as the card overfills the screen: the glass's own light fades, ready for the crossing
//   inside   the view has crossed: the room is drawn full screen
//   texture  the room, drawn from the current camera into an off-screen image; res is the screen in pixels
export const portal = { show: false, over: 0, inside: false, texture: null, res: new THREE.Vector2(1, 1) };

// the card no longer has a slot (the clear holder's tab carries it, December 2026), so nothing on the card's face is
// left open: 1 everywhere. Kept as a function so the glass and the window need no change.
export const slotOutside = /* glsl */ `
  float slotOutside(vec2 p) { return 1.0; }
`;

// the room image, converted for the screen exactly as three.js converts a normal render, so the room
// looks the same through the card and full screen
export const toDisplay = /* glsl */ `
  vec3 toDisplay(vec3 c) {
    #ifdef TONE_MAPPING
      c = toneMapping(c);
    #endif
    return linearToOutputTexel(vec4(c, 1.0)).rgb;
  }
`;
