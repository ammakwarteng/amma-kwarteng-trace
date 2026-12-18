import { useEffect, useRef, useState } from "react";
import { track } from "../../track.js";
import { leaveTrace } from "../../trace.js";
import "./sections.css";
import "./resume-box.css";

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

/*
  What the visitor sees: the word Resume as a plain text link. It opens a small box with the
  title, the access code field, Unlock and Close. Once the code is right, the same box offers
  View resume and Download PDF. No artwork or icons (Amma's choice).
*/
export default function Resume() {
  const [code, setCode] = useState("");
  const [state, setState] = useState("locked"); // locked | checking | denied | unavailable | granted
  const [url, setUrl] = useState("");
  const [tries, setTries] = useState(0);   // a new key per failed attempt, so the red flash replays each time
  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  const open = () => {
    const d = dialogRef.current;
    if (!d.open) d.showModal();
    if (state !== "granted") requestAnimationFrame(() => inputRef.current?.focus());
  };
  const close = () => dialogRef.current?.close();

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

  return (
    <div className="resume resume--plain">
      <button type="button" className="resume__link" onClick={open} aria-haspopup="dialog">Resume</button>
      {/* clicking the dimmed area around the box closes it too */}
      <dialog className="rbox" ref={dialogRef} aria-labelledby="rbox-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="rbox__in">
          <h2 className="rbox__title" id="rbox-title">Resume</h2>
          {granted ? (
            <div className="rbox__row">
              <a className="rbox__btn" href={url} target="_blank" rel="noopener">View resume</a>
              <a className="rbox__btn" href={url} download="Amma-Kwarteng-Resume.pdf">Download PDF</a>
            </div>
          ) : (
            <form className="rbox__form" onSubmit={submit}>
              <label className="rbox__label" htmlFor="resume-code">Password</label>
              <input
                key={state === "denied" ? `i${tries}` : "i"}
                ref={inputRef}
                id="resume-code"
                className={`rbox__input ${state === "denied" ? "is-denied" : ""}`}
                type="password"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck="false"
                value={code}
                onChange={(e) => { setCode(e.target.value); if (state === "denied") setState("locked"); }}
                aria-describedby="resume-msg"
                aria-invalid={state === "denied"}
              />
              <button className="rbox__btn" type="submit" disabled={!code.trim() || state === "checking"}>Unlock</button>
              <p id="resume-msg" key={state === "denied" ? `m${tries}` : "m"} className={`rbox__msg ${state === "denied" ? "is-denied" : ""}`} role="status" aria-live="polite">
                {state === "checking" ? <span className="visually-hidden">Checking</span> : msg || ""}
              </p>
            </form>
          )}
          <button type="button" className="rbox__close" onClick={close}>Close</button>
        </div>
      </dialog>
    </div>
  );
}
