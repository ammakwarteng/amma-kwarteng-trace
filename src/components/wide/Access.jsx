import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import EmailLink from "../EmailLink.jsx";
import { unlock } from "../sections/Resume.jsx";
import { track } from "../../track.js";
import { leaveTrace } from "../../trace.js";

gsap.registerPlugin(ScrollTrigger);

/*
  The homepage ending (after reframed.online, Amma's pick): a short message types itself in,
  letter by letter, then two outlined choices appear. "Enter code" opens the field for the
  employer code; the right code decrypts the resume in the browser (see Resume.jsx) and the
  message turns green: ACCESS GRANTED.
*/
const LOCKED = ["Hello there.", "This is Amma's resume.", "Access is restricted."];
const GRANTED = ["Access granted."];

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// one message, each letter its own span so it can type in; read out whole to screen readers
function Typed({ lines, className = "" }) {
  return (
    <p className={`acc__say ${className}`}>
      <span className="visually-hidden">{lines.join(" ")}</span>
      <span aria-hidden="true">
        {lines.map((l, i) => (
          <span key={i} className="acc__line">
            {[...l].map((c, j) => <span key={j} className="acc__ch">{c}</span>)}
          </span>
        ))}
      </span>
    </p>
  );
}

export default function Access() {
  const root = useRef(null);
  const inputRef = useRef(null);
  const [seen, setSeen] = useState(false);       // typed in once the section scrolls into view
  const [open, setOpen] = useState(false);       // the code field instead of the two choices
  const [code, setCode] = useState("");
  const [state, setState] = useState("locked");  // locked | checking | denied | unavailable | granted
  const [tries, setTries] = useState(0);
  const [url, setUrl] = useState("");

  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  // type the message in, then bring in whatever sits below it
  const play = () => {
    const el = root.current;
    const chars = el.querySelectorAll(".acc__ch");
    const after = el.querySelectorAll(".acc__act");
    if (reduced()) { gsap.set([chars, after], { opacity: 1 }); return null; }
    return gsap.timeline()
      .fromTo(chars, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none", stagger: 0.028 })
      .fromTo(after, { opacity: 0, "--acc-line": "var(--line)" },
        { opacity: 1, duration: 0.5, ease: "power2.out", stagger: 0.12 }, "+=0.25")
      .to(after, { "--acc-line": "var(--white)", duration: 0.5, ease: "power2.out", stagger: 0.12 }, "-=0.2");
  };

  useLayoutEffect(() => {
    const el = root.current;
    gsap.set(el.querySelectorAll(".acc__ch, .acc__act"), { opacity: reduced() ? 1 : 0 });
    const st = ScrollTrigger.create({ trigger: el, start: "top 65%", once: true, onEnter: () => setSeen(true) });
    return () => st.kill();
  }, []);

  // first time in view, and again once access is granted (new message, new actions)
  useLayoutEffect(() => {
    if (!seen) return;
    const tl = play();
    return () => tl?.kill();
  }, [seen, state === "granted"]);

  // the field slides in where the choices were
  useLayoutEffect(() => {
    if (!open) return;
    const f = root.current.querySelector(".acc__form");
    if (!reduced()) gsap.fromTo(f, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
    inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    if (!code.trim() || state === "checking") return;
    setState("checking");
    try {
      setUrl(await unlock(code.trim()));
      setState("granted");
      setCode("");
      leaveTrace("authz.resume_unlock", "encrypted resume decrypted with an employer code", "granted");
      track("resume-unlocked", "Resume unlocked with the access code");
    } catch (err) {
      setState(err.message === "unavailable" ? "unavailable" : "denied");
      setTries((n) => n + 1);
      if (err.message !== "unavailable") {
        leaveTrace("authn.code_attempt", "resume access code rejected", "denied");
        track("resume-wrong-code", "Resume: wrong code entered");   // a count only; what was typed is never sent
      }
      inputRef.current?.select();
    }
  }

  const granted = state === "granted";
  const msg = { denied: "That code isn't valid.", unavailable: "The resume couldn't be loaded. Please try again later." }[state];

  return (
    <div className={`acc ${granted ? "is-granted" : ""}`} ref={root}>
      {granted ? (
        <>
          <Typed key="g" lines={GRANTED} className="is-granted" />
          <div className="acc__acts">
            <a className="acc__act mono" href={url} target="_blank" rel="noopener">View resume</a>
            <a className="acc__act mono" href={url} download="Amma-Kwarteng-Resume.pdf">Download PDF</a>
          </div>
        </>
      ) : (
        <>
          <Typed key="l" lines={LOCKED} />
          {!open ? (
            <div className="acc__acts">
              <button type="button" className="acc__act mono" onClick={() => setOpen(true)}>Enter code</button>
              <EmailLink variant="request" className="acc__act mono">Request access</EmailLink>
            </div>
          ) : (
            <form className="acc__form" onSubmit={submit}>
              <div className="acc__row">
                <label className="acc__field">
                  <span className="visually-hidden">Access code</span>
                  <input
                    key={state === "denied" ? `i${tries}` : "i"}
                    ref={inputRef}
                    className={state === "denied" ? "is-denied" : ""}
                    type="password"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck="false"
                    placeholder="ACCESS CODE"
                    value={code}
                    onChange={(e) => { setCode(e.target.value); if (state === "denied") setState("locked"); }}
                    aria-describedby="acc-msg"
                    aria-invalid={state === "denied"}
                  />
                </label>
                <button className="acc__act acc__act--on mono" type="submit" disabled={!code.trim() || state === "checking"}>Unlock</button>
              </div>
              <p id="acc-msg" key={state === "denied" ? `m${tries}` : "m"} className={`acc__msg mono ${state === "denied" ? "is-denied" : ""}`} role="status" aria-live="polite">
                {state === "checking" ? <span className="visually-hidden">Checking</span> : msg || ""}
              </p>
              <EmailLink variant="request" className="acc__req mono">Request access</EmailLink>
            </form>
          )}
        </>
      )}
    </div>
  );
}
