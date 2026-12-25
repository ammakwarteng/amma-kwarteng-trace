import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import EmailLink from "../EmailLink.jsx";
import CommandButton from "./CommandButton.jsx";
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

async function unlock(code) {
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

export default function Resume() {
  const [code, setCode] = useState("");
  const [state, setState] = useState("locked"); // locked | checking | denied | unavailable | granted
  const [url, setUrl] = useState("");
  const [tries, setTries] = useState(0);   // a new key per failed attempt, so the red flash replays each time
  const inputRef = useRef(null);
  const actionsRef = useRef(null);

  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  // when access is granted, the two actions come in one after the other, just after the status flashes
  useLayoutEffect(() => {
    if (state !== "granted" || !actionsRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tw = gsap.from(actionsRef.current.children, { opacity: 0, y: 6, duration: 0.5, ease: "power2.out", stagger: 0.12, delay: 0.5, clearProps: "opacity" });
    return () => tw.kill();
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

  if (state === "granted") {
    return (
      <div className="resume is-granted">
        <p className="resume__label idl"><i className="resume__dot is-open" aria-hidden="true" />private access · <span className="st is-secure">access granted</span></p>
        <div className="resume__actions" ref={actionsRef}>
          <CommandButton href={url} target="_blank" rel="noopener">view resume</CommandButton>
          <CommandButton ghost href={url} download="Amma-Kwarteng-Resume.pdf">download pdf</CommandButton>
        </div>
      </div>
    );
  }

  const msg = {
    checking: "Verifying…",
    denied: "That code isn't valid. Need one? Request it below.",
    unavailable: "The resume couldn't be loaded right now. Please try again later.",
  }[state];

  return (
    <div className="resume">
      <p className="resume__label idl">
        <i key={state === "denied" ? `q${tries}` : "q"} className={`resume__dot ${state === "denied" ? "is-threat" : ""}`} aria-hidden="true" />private access ·{" "}
        <span key={state === "denied" ? `d${tries}` : "s"} className={`st ${state === "denied" ? "is-threat" : ""}`}>
          {{ checking: "checking code", denied: "access denied", unavailable: "unavailable" }[state] || "access locked"}
        </span>
      </p>
      <form className="resume__form" onSubmit={submit}>
        <label className="resume__field">
          <span className="visually-hidden">access code</span>{/* the label stays for screen readers only */}
          <span key={state === "denied" ? `b${tries}` : "b"} className={`resume__box tf tf-scan ${state === "checking" ? "is-scanning" : ""} ${state === "denied" ? "tf--threat" : ""}`}>
          <input
            ref={inputRef}
            id="resume-code"
            type="password"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck="false"
            value={code}
            onChange={(e) => { setCode(e.target.value); if (state === "denied") setState("locked"); }}
            aria-describedby="resume-msg"
          />
          </span>
        </label>
        <button className="resume__btn" type="submit" disabled={!code.trim() || state === "checking"}>unlock</button>
      </form>
      <p id="resume-msg" key={state === "denied" ? `m${tries}` : "m"} className={`resume__msg ${state === "denied" ? "is-denied" : ""}`} role="status" aria-live="polite">
        {msg || " "}
      </p>
      <p className="resume__request">No code? Request one: <EmailLink variant="full" /></p>
    </div>
  );
}
