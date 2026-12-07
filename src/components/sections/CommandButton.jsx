import { useEffect, useRef } from "react";
import gsap from "gsap";

/*
  The resume's action buttons, drawn as technical commands: square, with two 45° chamfers
  (top left, bottom right) cut at the same angle as the trail line's hops between sections.
  Layers, all clipped to that shape: the edge (a 1px white outline), the base, and a fill that
  sweeps across from the left on hover while the label changes colour with it. A press dips the
  button slightly. Under reduced motion the hover state is drawn at once, with no sweep or press.
    primary  white with black text; the sweep brings black in and the text turns white
    ghost    outlined; the sweep brings white in and the text turns black
  Clipping sits on the inner layers, not the link, so the keyboard focus outline still shows.
*/
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function CommandButton({ ghost = false, className = "", children, ...props }) {
  const root = useRef(null);
  const fill = useRef(null);
  const label = useRef(null);
  const rest = ghost ? "#ffffff" : "#0a0a0a";      // label colour before the sweep
  const swept = ghost ? "#0a0a0a" : "#ffffff";     // and after it

  useEffect(() => {
    const el = root.current;
    gsap.set(fill.current, { scaleX: 0, transformOrigin: "left center" });
    gsap.set(label.current, { color: rest });
    const over = (on) => (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;   // a tap shouldn't leave it swept
      const quick = reduced();
      gsap.to(fill.current, { scaleX: on ? 1 : 0, transformOrigin: on ? "left center" : "right center",
        duration: quick ? 0 : 0.45, ease: "power3.inOut", overwrite: true });
      gsap.to(label.current, { color: on ? swept : rest, duration: quick ? 0 : 0.3, delay: quick ? 0 : on ? 0.12 : 0, overwrite: true });
    };
    const press = (down) => () => {
      if (reduced()) return;
      gsap.to(el, { scale: down ? 0.97 : 1, duration: down ? 0.08 : 0.25, ease: down ? "power2.out" : "power3.out", overwrite: true });
    };
    const enter = over(true), leave = over(false), dn = press(true), up = press(false);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", dn);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", dn);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", up);
      gsap.killTweensOf([el, fill.current, label.current]);
    };
  }, [rest, swept]);

  return (
    <a ref={root} className={`cmd ${ghost ? "cmd--ghost" : ""} ${className}`} {...props}>
      <span className="cmd__edge" aria-hidden="true" />
      <span className="cmd__base" aria-hidden="true"><span ref={fill} className="cmd__fill" /></span>
      <span ref={label} className="cmd__label">{children}</span>
    </a>
  );
}
