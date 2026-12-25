import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import Webcam from "react-webcam";
import Lanyard, { rig } from "../react-bits/Lanyard.jsx";
import Noise from "../react-bits/Noise.jsx";
import GlassReflection, { glass } from "./GlassReflection.jsx";
import PortalRig from "./PortalRig.jsx";
import CardPortal from "./CardPortal.jsx";
import { portal } from "./shared.js";

/*
  Test page: the authentication moment on its own.
  1. "Prove your identity." sits above the credential, which hangs still, facing the visitor.
     Optionally the visitor turns on their camera: their mirrored reflection appears in the card's
     face, frosted at first, then clearing like glass. Without a camera the same glass holds soft light.
  2. When the visitor continues (pressing the card, Enter, scrolling or swiping), the view moves into
     the card in one unbroken movement. The card's face is a window (drei's MeshPortalMaterial) onto
     the space inside the credential; the reflection holds on the glass while the card grows, thins as
     the card fills the screen so the space shows through, and the view passes through the surface.
     The camera is switched off as soon as the reflection is gone. Inside, "Identity is only the
     beginning." appears over the space (WebGL handing over to HTML).
  Back (or scrolling up, swiping down, the Up key) returns the same way.
  Symbolic only: nothing is recorded, stored, uploaded or analysed. The camera image goes straight
  from the camera to the graphics card and is gone when the camera is switched off.
*/
const stage = { p: 0 };
// test hook: with ?debug in the address, the movement can be stepped by hand to check single frames
if (typeof window !== "undefined" && window.location.search.includes("debug")) window.__refl = { stage, glass, portal, gsap };
rig.progress = 0.3; // keeps the credential still and turned toward the visitor
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export default function ReflectionTest() {
  const [phone] = useState(() => window.innerWidth < 768);
  const [cam, setCam] = useState("off"); // off | asking | on
  const [done, setDone] = useState(false); // the visitor has continued past the reflection
  const step = useRef("prove"); // prove | open | inside
  const webcamRef = useRef(null);
  const proveRef = useRef(null);
  const beginRef = useRef(null);
  const backRef = useRef(null);
  const liveRef = useRef(null);
  const busy = useRef(false);
  const textureRef = useRef(null);
  const stageRef = useRef(null);

  // the camera-free glass is there from the start: frosted, holding soft light
  useEffect(() => {
    glass.video = null; glass.reveal = 1; glass.frost = 1; glass.dissolve = 0;
    portal.show = false;
    stage.p = 0;
    gsap.set(beginRef.current, reducedMotion() ? { opacity: 0 } : { yPercent: 112 });
  }, []);

  // switches the camera off and lets go of everything that touched it
  const release = useCallback(() => {
    const wasOn = !!webcamRef.current?.stream;
    const stream = webcamRef.current?.stream;
    stream?.getTracks().forEach((t) => t.stop());
    textureRef.current?.dispose();
    textureRef.current = null;
    glass.video = null;
    setCam("off");
    if (wasOn && liveRef.current) liveRef.current.textContent = "Your camera is off.";
  }, []);

  const onUserMedia = useCallback(() => {
    const video = webcamRef.current?.video;
    if (!video) return;
    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    textureRef.current = tex;
    glass.video = tex;
    setCam("on");
    // the reflection gathers in the frosted glass, then the glass clears
    const still = reducedMotion();
    gsap.fromTo(glass, { reveal: 0.25 }, { reveal: 1, duration: still ? 0 : 0.9, ease: "sine.out" });
    gsap.fromTo(glass, { frost: 1 }, { frost: 0, duration: still ? 0 : 2.4, delay: still ? 0 : 0.4, ease: "power2.inOut" });
    if (liveRef.current) liveRef.current.textContent = "Your camera is on. Its image is shown only on the card.";
  }, []);

  const onUserMediaError = useCallback(() => {
    // declined or unavailable: carry on with the camera-free glass
    setCam("off");
    if (liveRef.current) liveRef.current.textContent = "Continuing without the camera.";
  }, []);

  const turnOff = useCallback(() => {
    release();
    gsap.to(glass, { frost: 1, duration: reducedMotion() ? 0 : 0.8 });
  }, [release]);

  // continue: one unbroken movement into the card. The reflection holds while the card grows, thins
  // as the card fills the screen (the room behind the face shows through), and the view passes through
  // the surface into the room; the camera switches off as soon as the reflection is gone (see the frame loop)
  const enter = useCallback(() => {
    busy.current = true;
    step.current = "inside";
    setDone(true);
    portal.show = true;
    const still = reducedMotion();
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; } });
    tl.to(proveRef.current, still ? { opacity: 0, duration: 0.3 } : { yPercent: -112, duration: 0.7, ease: "power3.inOut" }, still ? 0 : 0.2);
    tl.to(stage, { p: 1, duration: still ? 0 : 6.4, ease: "sine.inOut" }, still ? 0.3 : 0);
    tl.fromTo(beginRef.current, still ? { opacity: 0, yPercent: 0 } : { opacity: 1, yPercent: 112 },
      still ? { opacity: 1, duration: 0.5 } : { yPercent: 0, duration: 1.0, ease: "power3.out" }, still ? 0.4 : 5.4);
    tl.add(() => { if (liveRef.current) liveRef.current.textContent = "Identity is only the beginning."; }, still ? 0.4 : 5.4);
  }, []);

  const proceed = useCallback(() => {
    if (busy.current) return;
    if (step.current === "prove") enter();
  }, [enter]);

  // back out the same way: out of the room, back through the surface, to the credential
  const back = useCallback(() => {
    if (busy.current || step.current === "prove") return;
    busy.current = true;
    const still = reducedMotion();
    // the camera is already off: the glass returns frosted, and the visitor can turn the camera on again
    glass.reveal = 1; glass.frost = 1;
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; step.current = "prove"; portal.show = false; } });
    tl.to(beginRef.current, still ? { opacity: 0, duration: 0.3 } : { yPercent: 112, duration: 0.5, ease: "power3.in" }, 0);
    tl.to(stage, { p: 0, duration: still ? 0 : 5.4, ease: "sine.inOut" }, still ? 0.3 : 0.3);
    tl.add(() => setDone(false), still ? 0.3 : 4.6);
    tl.fromTo(proveRef.current, still ? { opacity: 0, yPercent: 0 } : { yPercent: 112 },
      still ? { opacity: 1, duration: 0.3 } : { yPercent: 0, duration: 0.6, ease: "power3.out" }, still ? 0.3 : 4.8);
  }, []);

  // input: press the card, Enter / Space / Down, scroll down or swipe up
  useEffect(() => {
    let down = null, touchY = null;
    const onDown = (e) => { down = { x: e.clientX, y: e.clientY, onCard: rig.hovered }; };
    const onUp = (e) => {
      if (down?.onCard && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) proceed();
      down = null;
    };
    const onKey = (e) => {
      if (e.target.closest?.("button, a")) return;
      if (["Enter", " ", "ArrowDown", "PageDown"].includes(e.key)) { e.preventDefault(); proceed(); }
      if (["ArrowUp", "PageUp", "Escape"].includes(e.key)) { e.preventDefault(); back(); }
    };
    const onWheel = (e) => { e.preventDefault(); if (e.deltaY > 12) proceed(); else if (e.deltaY < -12) back(); };
    const onTouchStart = (e) => { touchY = e.touches[0].clientY; };
    const onTouchMove = (e) => {
      if (touchY === null) return;
      const dy = touchY - e.touches[0].clientY;
      if (dy > 40) { touchY = null; proceed(); } else if (dy < -40) { touchY = null; back(); }
    };
    // never keep the camera on in a background tab
    const onHidden = () => { if (document.hidden) release(); };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("visibilitychange", onHidden);
      release();
    };
  }, [proceed, back, release]);

  // per frame: show the scene once the credential has settled; Back appears once inside
  useEffect(() => {
    let raf = 0, readyAt = 0;
    const frame = () => {
      if (rig.cardReady && !readyAt) readyAt = performance.now();
      if (readyAt && performance.now() - readyAt > 1200) stageRef.current?.classList.add("is-ready");
      // the reflection has thinned away on the approach: let go of the camera
      if (step.current === "inside" && glass.approach < 0.01 && webcamRef.current?.stream) release();
      if (backRef.current) {
        const b = step.current === "inside" ? clamp((stage.p - 0.9) / 0.1) : 0;
        backRef.current.style.opacity = b.toFixed(3);
        backRef.current.style.visibility = b < 0.01 ? "hidden" : "visible";
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [release]);

  const scene = useMemo(() => (
    <Lanyard
      position={[0, 0, 13]}
      gravity={[0, -40, 0]}
      frontImage={`${import.meta.env.BASE_URL}card-blank.png`}
      backImage={`${import.meta.env.BASE_URL}card-blank.png`}
      imageFit="cover"
      lanyardImage={`${import.meta.env.BASE_URL}strap-18191e.png`}
      cardOverlay={(geometry) => (<><CardPortal geometry={geometry} /><GlassReflection geometry={geometry} /></>)}
    >
      <PortalRig phone={phone} stage={stage} />
    </Lanyard>
  ), [phone]);

  return (
    <div ref={stageRef} className="stage">
      <div className="scene" aria-hidden="true">
        <div className="scene__dim">{scene}</div>
      </div>

      <div className="words">
        <div className="words__stack" aria-hidden="true">
          <div className="mask">
            <p ref={proveRef} className="line font-editorial">Prove your identity.</p>
          </div>
        </div>
      </div>

      <div className="inside" aria-hidden="true">
        <div className="mask">
          <p ref={beginRef} className="line font-editorial inside__line">Identity is only the beginning.</p>
        </div>
      </div>

      <div className={`cam${done ? " is-gone" : ""}`}>
        {cam === "on" ? (
          <button type="button" className="cam__btn" onClick={turnOff}>Turn off camera</button>
        ) : (
          <button type="button" className="cam__btn" onClick={() => setCam("asking")} disabled={cam === "asking"}>Use camera</button>
        )}
        <p className="cam__note">Optional. Never recorded or stored.</p>
      </div>

      {(cam === "asking" || cam === "on") && (
        <Webcam
          ref={webcamRef}
          className="cam__video"
          audio={false}
          mirrored={false}
          videoConstraints={{ facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }}
          onUserMedia={onUserMedia}
          onUserMediaError={onUserMediaError}
          aria-hidden="true"
          tabIndex={-1}
        />
      )}

      <button ref={backRef} type="button" className="back" onClick={back}>Back</button>
      <h1 className="visually-hidden">Prove your identity</h1>
      <p className="visually-hidden" aria-live="polite" ref={liveRef} />
      <Noise fixed opacity={0.04} blendMode="normal" zIndex={70} />
    </div>
  );
}
