import { useEffect, useLayoutEffect, useRef } from "react";

/*
  The Daylight signature: the trace crosshair locks onto one letter of a word (the first vowel
  after its first letter, or the letter chosen with `at`). The brackets snap in the first time the
  word comes into view. Screen readers get the plain word.
*/
export default function LockWord({ text, at, className = "", split = false, manual = false }) {
  const ref = useRef(null);
  const i = at ?? Math.max(1, [...text].findIndex((c, k) => k > 0 && /[aeiou]/i.test(c)));
  // the word's tight letter spacing trims the right side of the marked letter's box, which pulls
  // the marks off-centre; the letter keeps its full box and the spacing moves to just after it
  useLayoutEffect(() => {
    const lock = ref.current?.querySelector(".lock");
    if (!lock) return;
    const fix = () => {
      lock.style.letterSpacing = ""; lock.style.marginRight = "";
      const cs = getComputedStyle(lock), ls = parseFloat(cs.letterSpacing) || 0, fs = parseFloat(cs.fontSize) || 1;
      if (!ls) return;
      lock.style.letterSpacing = "0";
      lock.style.marginRight = `${ls / fs}em`;
    };
    fix();
    addEventListener("resize", fix);
    return () => removeEventListener("resize", fix);
  }, [text, i]);
  useEffect(() => {
    const el = ref.current; if (!el || manual) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { el.classList.add("is-in"); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={`lockword ${className}`} aria-label={text}>
      {split ? (
        // each letter in its own span, so the hero can move the letters one by one
        <span aria-hidden="true">
          {[...text].map((c, k) => k === i
            ? <span key={k} className="lock" style={{ "--i": k }}>{c}<i /></span>
            : <span key={k} className="lw__c" style={{ "--i": k }}>{c}</span>)}
        </span>
      ) : (
        <span aria-hidden="true">{text.slice(0, i)}<span className="lock">{text[i]}<i /></span>{text.slice(i + 1)}</span>
      )}
    </span>
  );
}
