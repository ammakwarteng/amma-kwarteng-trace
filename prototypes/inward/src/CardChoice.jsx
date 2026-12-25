/*
  The choice printed on the credential's face at "Prove your identity.": black type on the white card.
  It is ordinary page text and buttons (readable, selectable by keyboard and screen readers), laid
  onto the card each frame with a perspective transform from the card's four corners on screen, so it
  sits on the surface and moves with it.
*/
import { forwardRef } from "react";
import "./CardChoice.css";

// the layer's own size: the card face's proportions (0.716 : 1), in CSS pixels before the transform;
// on a phone the layer is laid out smaller, so on the (smaller) card its type comes out larger
export const choiceSize = (compact) => { const w = compact ? 220 : 300; return [w, Math.round(w / 0.7164)]; };

// a perspective transform taking the layer's rectangle onto the quad (x0,y0 top-left … x3,y3 bottom-left)
function adj(m) {
  return [
    m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
    m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
    m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
  ];
}
function mul(a, b) {
  const c = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    let s = 0;
    for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j];
    c[3 * i + j] = s;
  }
  return c;
}
function mulV(m, v) {
  return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
}
function basis(x1, y1, x2, y2, x3, y3, x4, y4) {
  const m = [x1, x2, x3, y1, y2, y3, 1, 1, 1];
  const v = mulV(adj(m), [x4, y4, 1]);
  return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
}
export function quadTransform(q, [w, h]) {
  const s = basis(0, 0, w, 0, w, h, 0, h);
  const d = basis(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]);
  const t = mul(d, adj(s));
  for (let i = 0; i < 9; i++) t[i] /= t[8];
  return `matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;
}

/* the blank card at rest: nothing on it; only a soft white rim glow while the pointer is over the card
   (it follows the card's face; presses pass through to the card) */
export const CardRest = forwardRef(function CardRest({ compact }, ref) {
  const [w, h] = choiceSize(compact);
  return (
    <div ref={ref} className="card-rest" style={{ width: w, height: h }} aria-hidden="true">
      <span className="card-rest__glow" />
    </div>
  );
});

/* the checkpoint (Amma, December 2026): two plain underlined choices printed on the card at "Who are you?", and a
   short line on what the camera does. The camera is asked for only after "Enter with camera" is chosen. */
const CardChoice = forwardRef(function CardChoice({ compact, onCamera, onWithout }, ref) {
  const [w, h] = choiceSize(compact);
  return (
    <div ref={ref} className={`choice${compact ? " choice--compact" : ""}`} style={{ width: w, height: h }} role="group" aria-label="How to enter">
      <div className="choice__inner">
        <button type="button" className="choice__opt" onClick={onCamera}>Enter with camera</button>
        <button type="button" className="choice__opt" onClick={onWithout}>Enter without camera</button>
        <p className="choice__note">Nothing is recorded, stored or sent.</p>
      </div>
    </div>
  );
});
export default CardChoice;
