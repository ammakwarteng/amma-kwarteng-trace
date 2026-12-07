import { useEffect, useRef } from "react";
import gsap from "gsap";

/*
  The resume's actions, as plain typographic commands: a small square, the label, and a thin
  underline. No container.
    primary  solid white square
    ghost    outlined square that fills on hover
  Hover or keyboard focus draws a white line across the underline from the left (and the ghost's
  square fills); leaving withdraws it to the right. A press dips the action by a pixel. Under
  reduced motion the same states are drawn at once, with nothing moving.
*/
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function CommandButton({ ghost = false, className = "", children, ...props }) {
  const root = useRef(null);
  const line = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    const el = root.current;
    gsap.set(line.current, { scaleX: 0, transformOrigin: "left center" });
    if (ghost) gsap.set(dot.current, { scale: 0 });
    let hovered = false, focused = false;
    const draw = () => {
      const on = hovered || focused, quick = reduced();
      gsap.to(line.current, { scaleX: on ? 1 : 0, transformOrigin: on ? "left center" : "right center",
        duration: quick ? 0 : on ? 0.5 : 0.35, ease: "power3.inOut", overwrite: true });
      if (ghost) gsap.to(dot.current, { scale: on ? 1 : 0, duration: quick ? 0 : 0.3, ease: on ? "power2.out" : "power2.in", overwrite: true });
    };
    const enter = (e) => { if (e.pointerType === "mouse") { hovered = true; draw(); } };   // a tap shouldn't leave it drawn
    const leave = (e) => { if (e.pointerType === "mouse") { hovered = false; draw(); } release(); };
    const focus = () => { focused = el.matches(":focus-visible"); draw(); };
    const blur = () => { focused = false; draw(); };
    const press = () => { if (!reduced()) gsap.to(el, { y: 1, scale: 0.98, duration: 0.08, ease: "power2.out", overwrite: true }); };
    const release = () => { if (!reduced()) gsap.to(el, { y: 0, scale: 1, duration: 0.3, ease: "power3.out", overwrite: true }); };
    const on = [["pointerenter", enter], ["pointerleave", leave], ["focus", focus], ["blur", blur],
      ["pointerdown", press], ["pointerup", release], ["pointercancel", release]];
    on.forEach(([t, f]) => el.addEventListener(t, f));
    return () => {
      on.forEach(([t, f]) => el.removeEventListener(t, f));
      gsap.killTweensOf([el, line.current, dot.current]);
    };
  }, [ghost]);

  return (
    <a ref={root} className={`ract ${ghost ? "ract--ghost" : ""} ${className}`} {...props}>
      <span className="ract__sq" aria-hidden="true"><b ref={dot} /></span>
      <span className="ract__text">
        {children}
        <span className="ract__rule" aria-hidden="true"><b ref={line} /></span>
      </span>
    </a>
  );
}
