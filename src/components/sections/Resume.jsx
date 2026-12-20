import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import EmailLink from "../EmailLink.jsx";
import { track } from "../../track.js";
import { leaveTrace } from "../../trace.js";
import "./sections.css";

/*
  Employer-only resume.
  The published file (resume.enc.json) is the PDF encrypted with AES-256-GCM;
  the key comes from the access code via PBKDF2-SHA-256. Decryption happens
  here in the browser, so the code and the readable PDF never leave the
  visitor's device. See scripts/lock-resume.mjs.
*/
const FILE = `${import.meta.env.BASE_URL}resume.enc.json`;
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function unlock(code) {
  const res = await fetch(FILE, { cache: "no-store" });
  if (!res.ok) throw new Error("unavailable");
  const box = await res.json();
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: box.kdf.hash, salt: fromB64(box.kdf.salt), iterations: box.kdf.iterations },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  try {
    const pdf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(box.cipher.iv) }, key, fromB64(box.data));
    return URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  } catch {
    throw new Error("denied");
  }
}

// the document: a page with a folded corner over a second sheet, and a small padlock on its corner
function ResumeDoc({ shackle }) {
  return (
    <svg className="rdoc" viewBox="0 0 76 92" aria-hidden="true">
      <path className="rdoc__back" d="M10 8h40l14 14v62H10z" />
      <path className="rdoc__page" d="M4 2h40l14 14v66H4z" />
      <path className="rdoc__fold" d="M44 2v14h14z" />
      <g className="rdoc__lines">
        <path d="M12 30h26M12 37h34M12 44h30M12 51h34M12 58h20" />
      </g>
      <text className="rdoc__tag" x="12" y="73">PDF</text>
      <g className="rdoc__lock">
        <path ref={shackle} className="rdoc__shackle" d="M56.5 79V66.5a5.5 5.5 0 0 1 11 0V72" />
        <rect className="rdoc__body" x="53" y="71" width="18" height="14" rx="1.5" />
        <path className="rdoc__hole" d="M62 76v4" />
      </g>
    </svg>
  );
}

export default function Resume() {
  const [code, setCode] = useState("");
  const [state, setState] = useState("locked"); // locked | checking | denied | unavailable | granted
  const [url, setUrl] = useState("");
  const [tries, setTries] = useState(0);   // a new key per failed attempt, so the red flash replays each time
  const [open, setOpen] = useState(false);   // the code field, shown once the document is selected
  const inputRef = useRef(null);
  const accessRef = useRef(null);
  const actionsRef = useRef(null);
  const shackleRef = useRef(null);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  // the code field unfolds beneath the document
  useLayoutEffect(() => {
    const el = accessRef.current;
    if (!el || !open) return;
    if (!reduced()) {
      const tw = gsap.fromTo(el, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: 0.45, ease: "power2.out", clearProps: "height,opacity" });
      gsap.fromTo(el.children, { y: -6 }, { y: 0, duration: 0.45, ease: "power2.out", stagger: 0.05, clearProps: "transform" });
      inputRef.current?.focus({ preventScroll: true });
      return () => tw.kill();
    }
    inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  // granted: the padlock opens, then the two actions come in
  useLayoutEffect(() => {
    if (state !== "granted") return;
    const sh = shackleRef.current, acts = actionsRef.current?.children;
    if (reduced()) { gsap.set(sh, { y: -5 }); return; }
    // the shackle springs up out of the body: the left leg stays in, the right comes free
    const tl = gsap.timeline().to(sh, { y: -5, duration: 0.45, ease: "back.out(2.2)" }, 0.12);
    if (acts) tl.from(acts, { opacity: 0, y: 6, duration: 0.45, ease: "power2.out", stagger: 0.08, clearProps: "opacity,transform" }, 0.45);
    return () => tl.kill();
  }, [state]);

  async function submit(e) {
    e.preventDefault();
    if (!code.trim() || state === "checking") return;
    setState("checking");
    try {
      setUrl(await unlock(code.trim()));
      setState("granted");
      leaveTrace("authz.resume_unlock", "encrypted resume decrypted with an employer code", "granted");
      track("resume-unlocked", "Resume unlocked with the access code");
      setCode("");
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
  const toggle = () => setOpen((v) => !v);

  return (
    <div className={`resume ${granted ? "is-granted" : ""}`}>
      {granted ? (
        <a className="resume__doc" href={url} target="_blank" rel="noopener" aria-label="View resume"><ResumeDoc shackle={shackleRef} /></a>
      ) : (
        <button type="button" className="resume__doc" onClick={toggle} aria-expanded={open} aria-controls="resume-access" aria-label="Unlock resume">
          <ResumeDoc shackle={shackleRef} />
        </button>
      )}

      {granted ? (
        <div className="resume__actions" ref={actionsRef}>
          <a className="rx mono" href={url} target="_blank" rel="noopener">view resume</a>
          <a className="rx mono" href={url} download="Amma-Kwarteng-Resume.pdf">download pdf</a>
        </div>
      ) : (
        <>
          <button type="button" className="rx mono resume__toggle" onClick={toggle} aria-expanded={open} aria-controls="resume-access">unlock resume</button>
          <div id="resume-access" className="resume__access" ref={accessRef} hidden={!open}>
            <form className="resume__form" onSubmit={submit}>
              <label className="resume__field">
                <span className="visually-hidden">Access code</span>
                <input
                  key={state === "denied" ? `i${tries}` : "i"}
                  ref={inputRef}
                  id="resume-code"
                  className={state === "denied" ? "is-denied" : ""}
                  type="password"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck="false"
                  value={code}
                  onChange={(e) => { setCode(e.target.value); if (state === "denied") setState("locked"); }}
                  aria-describedby="resume-msg"
                  aria-invalid={state === "denied"}
                />
              </label>
              <button className="rx mono resume__btn" type="submit" disabled={!code.trim() || state === "checking"}>unlock</button>
            </form>
            <p id="resume-msg" key={state === "denied" ? `m${tries}` : "m"} className={`resume__msg ${state === "denied" ? "is-denied" : ""}`} role="status" aria-live="polite">
              {state === "checking" ? <span className="visually-hidden">Checking</span> : msg || ""}
            </p>
            <EmailLink variant="request" className="rx mono resume__request">request access</EmailLink>
          </div>
        </>
      )}
    </div>
  );
}
