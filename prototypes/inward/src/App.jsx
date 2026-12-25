import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import CardChoice, { CardRest, quadTransform, choiceSize } from "./CardChoice.jsx";
import * as THREE from "three";
import Lanyard, { rig } from "./react-bits/Lanyard.jsx";
import Noise from "./react-bits/Noise.jsx";
import CameraRig from "./CameraRig.jsx";
import InwardRig, { PROVE } from "./InwardRig.jsx";
import GlassReflection, { glass } from "./reflection/GlassReflection.jsx";
import CardPortal from "./reflection/CardPortal.jsx";
import "./reflection/reflection.css";
// the entrance type: JetBrains Mono, the narrow monospace of Amma's original TRACE (Nov 2026, commit 944749c)
import "@fontsource/jetbrains-mono/200.css";
import "@fontsource/jetbrains-mono/300.css";
import "@fontsource/jetbrains-mono/500.css";
import Interior from "./interior/Interior.jsx";
import AboutIntro from "./AboutIntro.jsx";

/*
  One continuous value, progress, carries the visitor inward. Three places:
  0 the credential, 1 About, 2 Projects.
  At 0 the hero waits indefinitely: "Exploring cybersecurity through" stays put while the last word
  rotates. Pressing the lanyard, scrolling, swiping or a key enters: the rotation pauses, the camera
  comes forward under "Who are you?", and waits at "Prove your identity." with two plain indents on
  the credential's face. A tap on the card asks for the camera (once the checkpoint is reached): the live
  image shows in monochrome on the card for 2.2 seconds (symbolic only: nothing is recorded, stored,
  uploaded or analysed), then every track stops. "Continue without camera" under the card, scrolling on,
  or a refused camera, enters at once. Entering moves through the card in one unbroken
  movement into the space inside it ("Identity is only the beginning."), which hands over to About.
  Back reverses it all. The 3D movement itself is in InwardRig.
*/
const LEAD = "Exploring cybersecurity through";
const ROTATE = ["Identity.", "Authentication.", "Authorization.", "Governance."];
// each word holds for about 2.5 seconds, then a 0.45-second masked change: out upward, in from below
const HOLD = 2.5, CHANGE = 0.45;
// the narrative, in step with the zoom: [text, enters at, leaves at] in progress
const STORY = [
  ["Who are you?", 0.05, 0.2],
  ["Prove your identity.", 0.21, 0.42],
  ["Identity is only the beginning.", 0.74, 0.9],
];
const SLIDE = 0.04; // progress over which a narrative line slides in or out
// inside the card, the 3D space gives way to the page as About arrives
const SCENE_OUT = [0.88, 1.0];
const LAST = 2;
// the point the credential grows from and About emerges from: the centre of the card at rest
const FOCAL = "50% 60%";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function App() {
  const [phone, setPhone] = useState(() => window.innerWidth < 768);
  const [drawer, setDrawer] = useState(null);
  const drawerRef = useRef(null);
  drawerRef.current = drawer;
  const layerRefs = useRef([]);
  const sceneRef = useRef(null);
  const zoomRef = useRef(null);
  const heroRef = useRef(null);
  const wordRefs = useRef([]);
  const storyRefs = useRef([]);
  const liveRef = useRef(null);
  const stageRef = useRef(null);
  const goRef = useRef(null);
  const state = useRef({ p: 0, target: 0 }).current;
  const signatureRef = useRef(null);
  const cueRef = useRef(null);
  const torchRef = useRef(null);
  const choiceRef = useRef(null); // the choice on the card's face
  // keyboard: the words pressed into the card are also a real (visually hidden) button; while it has focus,
  // the card's rim glow shows in full, so focus is seen on the card itself
  const activateRef = useRef(null);
  const activateBtnRef = useRef(null);
  const cardFocus = useRef(false);
  // a tap on the card asks for the camera; from the cover it is asked once the checkpoint is reached
  const wantCam = useRef(false);
  const startCameraRef = useRef(null);
  const continueWithoutRef = useRef(null);
  const restRef = useRef(null); // the blank card's mark and hover glow
  const videoRef = useRef(null); // the camera's live image, never shown as such: it only feeds the mirror
  const textureRef = useRef(null);
  // the entrance choice: idle (offered) | asking (camera permission pending) | live (mirror and sweep)
  // | entering (a refused or missing camera enters straight away, as the tap does)
  const [choice, setChoice] = useState("idle");
  const choiceStateRef = useRef(choice);
  choiceStateRef.current = choice;
  const entry = useRef({ entered: false, request: 0, stream: null, tl: null }).current;
  const say = (t) => { if (liveRef.current) liveRef.current.textContent = t; };

  // the optional camera: its image goes straight to the graphics card and nowhere else, and every
  // track stops when the visitor enters, cancels or leaves (a pending request is cancelled too)
  const release = useCallback(() => {
    entry.request++; // a permission still pending is dropped the moment it answers
    entry.tl?.kill(); entry.tl = null;
    entry.stream?.getTracks().forEach((t) => t.stop());
    entry.stream = null;
    const video = videoRef.current;
    if (video) { video.pause(); video.srcObject = null; }
    textureRef.current?.dispose();
    textureRef.current = null;
    const wasLive = !!glass.video;
    glass.video = null;
    glass.sweep = -1;
    gsap.to(glass, { mirror: 0, duration: reducedMotion() ? 0 : 0.5, overwrite: true });
    if (wasLive) say("Your camera is off.");
    // the choice is offered again
    setChoice(entry.entered ? "entering" : "idle");
  }, []);
  const releaseRef = useRef(release);
  releaseRef.current = release;

  // both routes lead to the same place: the inward movement into the portfolio, once
  const enterNow = useCallback(() => {
    if (entry.entered) return;
    entry.entered = true;
    setChoice("entering");
    goRef.current?.(1);
  }, []);

  const continueWithout = useCallback(() => {
    if (entry.entered) return;
    release();
    say("Continuing without the camera.");
    enterNow();
  }, [release, enterNow]);

  const startCamera = useCallback(() => {
    if (entry.entered || choice === "asking") return;
    const media = navigator.mediaDevices;
    // no camera here: straight in, as with the tap
    if (!media?.getUserMedia) { say("A camera is not available. Entering without it."); enterNow(); return; }
    setChoice("asking");
    const id = ++entry.request;
    media.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false })
      .then((stream) => {
        const video = videoRef.current;
        if (id !== entry.request || entry.entered || !video) { stream.getTracks().forEach((t) => t.stop()); return; }
        entry.stream = stream;
        video.srcObject = stream;
        let started = false;
        const live = () => {
          if (started || id !== entry.request || !video.videoWidth) return;
          started = true; // the first frame arrives once, whichever event reports it
          video.removeEventListener("loadeddata", live);
          const tex = new THREE.VideoTexture(video);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          textureRef.current = tex;
          glass.video = tex;
          setChoice("live");
          say("Your camera is on. Its image is shown only on the card.");
          // the live image, clear and in colour, on the card’s face for 2.2 seconds; then every track stops
          // and the inward movement begins
          const still = reducedMotion();
          glass.sweep = -1;
          glass.frost = 0.06;
          entry.tl = gsap.timeline()
            .to(glass, { mirror: 1, duration: still ? 0 : 0.35, ease: "power2.out" })
            .add(() => { entry.tl = null; release(); enterNow(); }, 2.2);
        };
        video.addEventListener("loadeddata", live);
        video.play().then(live).catch(() => {});
        // a camera that never delivers an image is not left on: after 5 seconds it stops and the visitor goes in
        setTimeout(() => {
          if (started || id !== entry.request || entry.entered) return;
          video.removeEventListener("loadeddata", live);
          say("The camera did not start. Entering without it.");
          release(); enterNow();
        }, 5000);
      })
      .catch(() => {
        // permission refused or no camera: the same way in, without it
        if (id !== entry.request) return;
        say("Entering without the camera.");
        setChoice("idle");
        enterNow();
      });
  }, [choice, enterNow, release]);
  startCameraRef.current = startCamera;
  continueWithoutRef.current = continueWithout;

  useEffect(() => {
    glass.video = null; glass.mirror = 0; glass.sweep = -1; glass.glint = -1; glass.approach = 0; glass.presence = 0;
    const onHidden = () => { if (document.hidden) releaseRef.current(); };
    document.addEventListener("visibilitychange", onHidden);
    return () => { document.removeEventListener("visibilitychange", onHidden); releaseRef.current(); };
  }, []);

  useEffect(() => {
    const r = () => setPhone(window.innerWidth < 768);
    window.addEventListener("resize", r);
    return () => window.removeEventListener("resize", r);
  }, []);

  useEffect(() => {
    const go = (target, duration, ease = "power3.out") => {
      state.target = clamp(target, 0, LAST);
      // reduced motion: no camera travel, the page simply changes place
      gsap.to(state, { p: state.target, duration: reducedMotion() ? 0 : duration, ease, overwrite: true });
    };
    // the entrance is unhurried (Amma: slower, so each line can be read): about 4 seconds to "Prove your
    // identity.", about 7 more through the card; the way back is a little quicker
    const play = (target) => {
      const to = clamp(target, 0, LAST), from = state.p;
      const entrance = Math.abs(Math.min(to, 1) - Math.min(from, 1)) * (to < from ? 8 : 13);
      const interior = Math.abs(Math.max(to, 1) - Math.max(from, 1)) * 2.6;
      go(to, Math.max(0.6, entrance + interior), "power1.inOut");
    };
    goRef.current = play;
    // In the entrance, a scroll or swipe starts the movement; it does not steer it. Each gesture
    // moves one stage (the hero, "Prove your identity.", the space inside), always at the same unhurried
    // pace however hard the visitor scrolls, and going back works the same way.
    // The checkpoint at "Prove your identity." is firmer: inward movement stops there whatever its speed
    // or momentum, and only a new, clearly intentional gesture, begun after the camera has rested for a
    // moment, carries on. Nothing advances on its own, and going back is never held.
    const QUIET = 350; // ms without wheel input that ends a gesture (trackpad momentum included)
    const STEP_WHEEL = 30, STEP_TOUCH = 30; // px a gesture needs to move a stage
    const FIRM_WHEEL = 130, FIRM_TOUCH = 120; // px a gesture needs to go on from the checkpoint
    const FIRM_REST = 1500; // ms the camera rests at the checkpoint before a scroll or swipe may go on
    const DWELL = 500; // ms before a key press or a tap on the card may go on (also with reduced motion)
    const gate = { settledAt: 0 };
    const atGate = () => Math.abs(state.target - PROVE) < 0.001;
    const ready = () => gate.settledAt > 0 && performance.now() - gate.settledAt >= DWELL;
    // the places the movement comes to rest: the hero, "Prove your identity.", About, Projects
    const forward = () => {
      const t = state.target;
      if (atGate() && !ready()) return; // still arriving: the press is not yet a choice
      if (t < PROVE - 0.01) play(PROVE);
      else if (t < 0.99) play(1);
      else play(Math.min(LAST, Math.floor(t + 0.01) + 1));
    };
    const backward = () => {
      const t = state.target;
      if (t > 1.01) play(Math.ceil(t - 0.01) - 1);
      else if (t > PROVE + 0.01) play(PROVE);
      else play(0);
    };
    let dir = 1;
    // the card: from the cover it comes forward and the camera is asked for at the checkpoint; at the checkpoint, at once
    const activate = () => {
      if (entry.entered) return;
      if (nearProve()) { wantCam.current = false; continueWithoutRef.current?.(); return; }
      wantCam.current = true;
      forward();
    };
    activateRef.current = activate;
    // pull to enter: pulling the card down and letting go brings it forward to the checkpoint, where the visitor
    // chooses "Enter with camera" or "Enter without camera" (Amma, December 2026); a pull never asks for the camera
    const toCheckpoint = () => { if (!busy() && !entry.entered && !nearProve()) forward(); };
    rig.onPull = toCheckpoint;

    window.__inward = { go, play, rig, state };
    const busy = () => drawerRef.current !== null || !stageRef.current?.classList.contains("is-ready");

    // the rotating word: a loop that runs only while the visitor is at the hero
    const words = wordRefs.current;
    gsap.set(words, { yPercent: 140 });
    gsap.set(words[0], { yPercent: 0 });
    const rotor = gsap.timeline({ repeat: -1, paused: true });
    words.forEach((el, i) => {
      const next = words[(i + 1) % words.length];
      rotor.to(el, { yPercent: -140, duration: CHANGE, ease: "power3.inOut" }, `+=${HOLD}`);
      rotor.fromTo(next, { yPercent: 140 }, { yPercent: 0, duration: CHANGE, ease: "power3.inOut", immediateRender: false }, "<");
    });

    // one gesture moves at most one stage; inside the portfolio (About and on), scrolling stays free
    const entranceStep = (g, delta, firmAllowed) => {
      if (g.used) return;
      g.push += delta;
      const firm = g.push > 0 && atGate();
      const need = firm ? g.firm : g.step;
      if (Math.abs(g.push) < need) return;
      if (firm && !firmAllowed(g)) return;
      g.used = true;
      if (g.push > 0) forward(); else backward();
    };
    // a scroll or swipe may go on from the checkpoint only if it began after the camera had rested there
    const firmAllowed = (g) => gate.settledAt > 0 && g.start >= gate.settledAt + FIRM_REST;
    // inside the interior the page scrolls natively; only scrolling up from its very top goes back to About
    const scroller = () => document.querySelector(".interior");
    const inside = () => state.target > 1.999 && state.p > 1.98;
    const nativeScroll = (delta) => inside() && !(delta < 0 && (scroller()?.scrollTop ?? 0) <= 0);
    const inInterior = (delta) => !reducedMotion() && (state.target > 1.001 || (state.target >= 0.999 && delta > 0));
    const interiorNudge = (d) => { if (d) dir = Math.sign(d); go(Math.max(1, state.target + d), 1.1); };

    let wheel = { last: -1e9, start: 0, push: 0, used: false, step: STEP_WHEEL, firm: FIRM_WHEEL };
    const onWheel = (e) => {
      // inside the interior, the project gallery and a project's view scroll on their own
      if (inside() && e.target.closest?.(".ix-slide__frame, .ix-view")) return;
      // a gesture that began scrolling the interior stays a scroll, even when it reaches the top
      const now0 = performance.now();
      if (nativeScroll(e.deltaY) || (wheel.native && now0 - wheel.last <= QUIET)) { wheel.native = true; wheel.last = now0; return; }
      e.preventDefault();
      if (busy()) return;
      const now = performance.now();
      if (now - wheel.last > QUIET) wheel = { last: now, start: now, push: 0, used: false, step: STEP_WHEEL, firm: FIRM_WHEEL };
      wheel.last = now;
      if (inInterior(e.deltaY)) {
        if (wheel.used && (wheel.stepped || wheel.scrubbed)) return; // the gesture that brought the visitor in stays spent
        wheel.used = wheel.nudged = true;
        return interiorNudge(clamp(e.deltaY, -120, 120) * 0.0011);
      }
      if (wheel.used) return;
      entranceStep(wheel, e.deltaY, firmAllowed);
      if (wheel.used) wheel.stepped = true;
    };
    let touch = null, touchY = null;
    const onTouchStart = (e) => {
      touchY = e.touches[0].clientY;
      touch = { start: performance.now(), push: 0, used: false, step: STEP_TOUCH, firm: FIRM_TOUCH };
    };
    const onTouchMove = (e) => {
      if (touchY === null || !touch || busy()) return;
      if (rig.pulling) { touch.used = true; return; } // a finger pulling the card is not a swipe
      const y = e.touches[0].clientY, dy = touchY - y;
      if (inside() && e.target.closest?.(".ix-slide__frame, .ix-view")) { touch.native = true; touchY = y; return; }
      if (touch.native || (!touch.used && nativeScroll(dy))) { touch.native = true; touchY = y; return; }
      touchY = y;
      if (inInterior(dy)) {
        if (touch.used && (touch.stepped || touch.scrubbed)) return;
        touch.used = touch.nudged = true;
        return interiorNudge(dy * 0.0024);
      }
      if (touch.used) return;
      entranceStep(touch, dy, firmAllowed);
      if (touch.used) touch.stepped = true;
    };
    const onTouchEnd = () => { touchY = null; touch = null; };
    let down = null;
    const nearProve = () => Math.abs(state.p - PROVE) < 0.015 && atGate();
    const onDown = (e) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e) => {
      down = null;
    };
    const onKey = (e) => {
      if (e.target.closest?.(".ix-view")) return; // a project's view handles its own keys
      if (busy() || e.target.closest?.("button, a")) return;
      // inside the interior the keys scroll the page; Arrow Up or Page Up at its top goes back to About
      if (inside()) {
        if (["ArrowUp", "PageUp"].includes(e.key) && (scroller()?.scrollTop ?? 0) <= 0) { e.preventDefault(); backward(); }
        return;
      }
      // Enter does what pulling the card does (from the cover, straight in); the others step on as before
      if (e.key === "Enter" && state.target < 0.001) { e.preventDefault(); if (!e.repeat) toCheckpoint(); return; }
      if (["ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); if (!e.repeat) forward(); }
      if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); backward(); }
    };
    // when a scroll or swipe stops partway, the movement carries on in its direction:
    // into the interior, back out to the credential, or on to the next layer
    let idle;
    const settle = () => {
      clearTimeout(idle);
      idle = setTimeout(() => {
        if (reducedMotion()) return;
        const t = state.target;
        if (t <= 1.001 || Math.abs(t - Math.round(t)) < 0.01) return; // the entrance always comes to rest by itself
        play(dir > 0 ? Math.ceil(t) : Math.floor(t));
      }, 380);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("wheel", settle, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchend", settle);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKey);
    // the torch follows the pointer (and a finger on a phone); with reduced motion it stays on the card
    const onAim = (e) => { if (reducedMotion()) return; frame.userAimed = true; frame.tx = e.clientX; frame.ty = e.clientY; };
    window.addEventListener("pointermove", onAim, { passive: true });
    window.addEventListener("pointerdown", onAim, { passive: true });

    // the opening fades up as the lanyard arrives, so it swings in and settles in view
    const shown0 = performance.now();
    let revealed = false, revealedAt = 0, swept = false, choiceShown = 0, frameShown = 0, dropped = false;
    let raf = 0, lastLive = "", lastCovered = false;
    let lastFrame = performance.now();
    const frame = () => {
      const now = performance.now(), frameDt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;
      const p = state.p;
      rig.progress = Math.min(1, p);
      if (!revealed && rig.cardReady && performance.now() - shown0 > 250) { revealed = true; revealedAt = performance.now(); stageRef.current?.classList.add("is-ready"); }
      // the card drops in once the opening has faded up and the card has settled (not with reduced motion)
      if (revealed && !dropped && performance.now() - revealedAt > 1300) { dropped = true; if (!reducedMotion() && state.p < 0.01) rig.dropIn = true; else rig.noDrop = true; }
      // once the lanyard has swung in and settled, one soft glint crosses the card (never repeated)
      if (revealed && !swept && p < 0.001 && performance.now() - revealedAt > 2600) {
        swept = true;
        if (!reducedMotion()) gsap.fromTo(glass, { glint: 0 }, { glint: 1, duration: 1.8, ease: "sine.inOut", onComplete: () => { glass.glint = -1; } });
      }
      const still = reducedMotion();
      // the word rotates only at rest on the hero; any movement inward pauses it where it is
      const atRest = revealed && p < 0.001 && state.target === 0 && !still;
      if (atRest && rotor.paused()) rotor.play();
      if (!atRest && !rotor.paused()) rotor.pause();

      // inside the card, the 3D space gives way to the page as About arrives
      const enter = clamp(p);
      const sceneOut = clamp((enter - SCENE_OUT[0]) / (SCENE_OUT[1] - SCENE_OUT[0]));
      const zoom = zoomRef.current;
      if (zoom) zoom.style.opacity = (1 - sceneOut).toFixed(3);

      // the camera control is offered only while the visitor is at "Prove your identity."
      const atProve = Math.abs(p - PROVE) < 0.015 && Math.abs(state.target - PROVE) < 0.001;
      // the checkpoint counts as reached once the camera has come fully to rest there
      const rested = Math.abs(p - PROVE) < 0.0015 && Math.abs(state.target - PROVE) < 0.001;
      if (rested && !gate.settledAt) gate.settledAt = performance.now();
      if (!rested && gate.settledAt && Math.abs(state.target - PROVE) >= 0.001) gate.settledAt = 0;
      // the camera goes off once the mirror has given way inside, or when the visitor goes back or on
      const away = state.target < PROVE - 0.001 || (state.target > PROVE + 0.001 && !entry.entered);
      if ((glass.video || entry.stream) && ((enter > PROVE && glass.approach < 0.01) || enter > 0.95 || enter < PROVE - 0.08)) releaseRef.current();
      if (choiceStateRef.current === "asking" && away) { releaseRef.current(); setChoice("idle"); }
      // back at the credential after entering: the choice is offered again
      if (entry.entered && state.target < 0.999 && Math.abs(p - PROVE) < 0.02) { entry.entered = false; setChoice("idle"); }
      // the choice on the card's face: laid onto the card, shown only while it waits there
      const ch = choiceRef.current;
      if (ch) {
        const offered = atProve && !entry.entered && choiceStateRef.current !== "live";
        choiceShown += ((offered ? 1 : 0) - choiceShown) * (still ? 1 : 1 - Math.exp(-frameDt / 0.16));
        if (choiceStateRef.current === "live") choiceShown = 0; // the live image has the card to itself
        if (choiceShown < 0.005) choiceShown = 0;
        // the recesses themselves are part of the card (Amma's choice): there from its arrival, through the
        // cover and the checkpoint; only their icons wait for the pass to be activated
        const framed = revealed && choiceStateRef.current !== "live" && (p < PROVE + 0.02 || offered);
        const arrive = revealed ? clamp((performance.now() - revealedAt) / 1400) : 0;
        frameShown += ((framed ? 1 : 0) - frameShown) * (still ? 1 : 1 - Math.exp(-frameDt / 0.16));
        if (choiceStateRef.current === "live") frameShown = 0;
        if (frameShown < 0.005) frameShown = 0;
        const frameOp = frameShown * arrive;
        ch.style.opacity = frameOp.toFixed(3);
        ch.style.setProperty("--icons", frameOp > 0 ? Math.min(1, choiceShown / frameOp).toFixed(3) : "0");
        ch.style.visibility = frameOp > 0 ? "visible" : "hidden";
        ch.style.pointerEvents = "none"; // only the two choices take a tap; the rest reaches the card
        ch.inert = !offered;
        if (frameOp > 0 && rig.cardQuad) ch.style.transform = quadTransform(rig.cardQuad, choiceSize(window.innerWidth < 768));
      }

      // the blank card at rest: its pulsing Nfc mark and hover glow, on the card's face until the visitor engages
      const rest = restRef.current;
      if (rest) {
        const restShown = revealed ? clamp((performance.now() - revealedAt) / 1400) * (1 - clamp(p / 0.08)) : 0; // arrives with the opening
        rest.style.opacity = restShown.toFixed(3);
        rest.style.visibility = restShown > 0 ? "visible" : "hidden";
        rest.classList.toggle("is-hover", (rig.hovered || cardFocus.current) && p < 0.05);
        if (restShown > 0 && rig.cardQuad) rest.style.transform = quadTransform(rig.cardQuad, choiceSize(window.innerWidth < 768));
      }

      // the hero leaves upward behind its mask as the visitor engages
      const heroOut = clamp(enter / SLIDE);
      const hero = heroRef.current;
      if (hero) {
        hero.style.transform = still ? "none" : `translate3d(0, ${(-heroOut * 112).toFixed(2)}%, 0)`;
        hero.style.opacity = still ? (1 - heroOut).toFixed(3) : "1";
        hero.parentElement.style.visibility = heroOut >= 1 ? "hidden" : "visible";
      }
      // the card was tapped on the cover: once the camera has rested at the checkpoint, the camera is asked for
      if (wantCam.current && gate.settledAt && !entry.entered && choiceStateRef.current === "idle") {
        wantCam.current = false;
        continueWithoutRef.current?.();
      }
      if (state.target < PROVE - 0.001) wantCam.current = false; // going back cancels what was pending
      // the signature at the foot of the opening screen: there at rest, gone as the visitor moves inward
      const so = 1 - clamp(enter / 0.06);
      // ...and each gives way before the pulled card reaches it (on a phone the card comes down over them), coming
      // back as the card returns
      let cardFoot = -Infinity;
      if (rig.cardQuad) { const q = rig.cardQuad; cardFoot = Math.max(q[1], q[3], q[5], q[7]) + Math.abs(q[5] - q[3]) * 0.02; } // with the holder's rim
      for (const el of [signatureRef.current, cueRef.current]) {
        if (!el) continue;
        const room = el.getBoundingClientRect().top - cardFoot; // pixels left between the card's foot and the text
        const o = so * clamp((room - 6) / 28);
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
      }
      // the torch: full dark on the front page, gone once the card is pulled (the lights come on)
      const torch = torchRef.current;
      if (torch) {
        const dark = 1 - clamp(enter / 0.12);
        torch.style.opacity = dark.toFixed(3);
        torch.style.visibility = dark < 0.01 ? "hidden" : "visible";
        const t = frame.torch || (frame.torch = { x: window.innerWidth / 2, y: window.innerHeight * 0.6 });
        // until the visitor moves the pointer (and always with reduced motion), the light rests on the card
        if (!frame.userAimed && rig.cardQuad) { const q = rig.cardQuad; frame.tx = (q[0] + q[4]) / 2; frame.ty = (q[1] + q[5]) / 2; }
        const k = still ? 1 : 1 - Math.exp(-frameDt / 0.09);
        if (frame.tx != null) { t.x += (frame.tx - t.x) * k; t.y += (frame.ty - t.y) * k; }
        torch.style.setProperty("--tx", `${t.x.toFixed(1)}px`);
        torch.style.setProperty("--ty", `${t.y.toFixed(1)}px`);
      }
      // the narrative: each line rises in from below its mask, holds, and rises out
      let storyText = "";
      STORY.forEach(([text, a, b], i) => {
        const el = storyRefs.current[i];
        if (!el) return;
        const inT = clamp((enter - a) / SLIDE), outT = clamp((enter - (b - SLIDE)) / SLIDE);
        const on = inT > 0 && outT < 1;
        el.parentElement.style.visibility = on ? "visible" : "hidden";
        if (still) { el.style.opacity = (inT * (1 - outT)).toFixed(3); el.style.transform = "none"; }
        else el.style.transform = `translate3d(0, ${((1 - inT) * 112 - outT * 112).toFixed(2)}%, 0)`;
        if (inT > 0.5 && outT < 0.5) storyText = text;
      });
      // the composition is solved from where the words sit on the page (see InwardRig)
      const rect = (el) => el?.getBoundingClientRect();
      // the Back/Next row: the credential always ends above it
      // room kept clear under the credential, above the copyright, for the proposed "Pull to enter" cue (not built yet)
      const sigTop = rect(signatureRef.current)?.top;
      const cueRoom = window.innerWidth < 640 ? 44 : 52;
      rig.layout = {
        hero: rect(heroRef.current?.parentElement)?.bottom,
        story: rect(storyRefs.current[1]?.parentElement)?.bottom,
        sig: sigTop == null ? undefined : sigTop - cueRoom,
        cam: window.innerHeight - 8,
      };
      // the cue sits in the middle of that room
      if (cueRef.current && sigTop != null) cueRef.current.style.top = `${(sigTop - cueRoom / 2).toFixed(1)}px`;
      // the strap fades into the dark just below whichever headline is on screen, so it never crosses
      // the lettering (measured on the masks, which do not move as the words slide)
      let headBottom = 0;
      const masks = [heroRef.current?.parentElement, ...storyRefs.current.map((el) => el?.parentElement)];
      masks.forEach((m) => { if (m && m.style.visibility !== "hidden") headBottom = Math.max(headBottom, m.getBoundingClientRect().bottom); });
      if (headBottom > 0) rig.strapClear = rig.strapClear ? rig.strapClear + (headBottom - rig.strapClear) * 0.12 : headBottom;
      // once it has faded out, the credential stops drawing
      const covered = sceneOut >= 0.999;
      if (sceneRef.current) sceneRef.current.style.visibility = covered ? "hidden" : "visible";
      if (covered !== lastCovered && rig.setFrameloop) { lastCovered = covered; rig.setFrameloop(covered ? "never" : "always"); }

      // each layer arrives from further in and passes the viewer on the way to the next
      let liveText = enter < SLIDE ? `${LEAD} identity. Press Enter or scroll to enter.` : storyText;
      layerRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = p - (i + 1);
        // About emerges from the centre as the credential fades; Projects arrives from further in
        const o = d < 0 ? (i === 0 ? clamp((p - 0.9) / 0.1) : clamp(1 + d * 1.6)) : clamp(1 - d * 1.8);
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
        const current = Math.abs(d) < 0.35 && o > 0.5;
        el.style.pointerEvents = current ? "auto" : "none";
        el.inert = !current;
        if (!still) {
          const s = d < 0 ? 1 + d * (i === 0 ? 0.08 : 0.14) : 1 + d * 0.4;
          el.style.transform = `scale(${s.toFixed(4)})`;
          el.style.filter = d > 0 ? `blur(${(d * 10).toFixed(2)}px)` : i > 0 && d < -0.05 ? `blur(${(-d * 6).toFixed(2)}px)` : "none";
        }
        if (current) liveText = el.getAttribute("aria-label");
      });
      // About's transition begins only once the webcam stage is over: the visitor has fully arrived at About and
      // the camera has been released (or was never used). Back in the entrance it is made ready to play again;
      // moving on to the interior while it plays takes it straight to its end.
      const atAbout = p > 0.999 && Math.abs(state.target - 1) < 0.001 && !glass.video && !entry.stream;
      if (atAbout && !frame.atAbout) dispatchEvent(new Event("about:arrive"));
      frame.atAbout = atAbout;
      if (state.target > 1.001 && !frame.leftAbout) dispatchEvent(new Event("about:leave"));
      frame.leftAbout = state.target > 1.001;
      if (p < 0.9 && !frame.inEntrance) dispatchEvent(new Event("about:reset"));
      frame.inEntrance = p < 0.9;
      // the interior measures its scroll positions again each time it arrives (it is scaled on the way in)
      const arrived = p > 1.995;
      if (arrived && !frame.arrived) dispatchEvent(new Event("interior:arrive"));
      frame.arrived = arrived;
      if (liveText !== lastLive && liveRef.current) { lastLive = liveText; liveRef.current.textContent = liveText; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      rig.onPull = null;
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("wheel", settle);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchend", settle);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onAim);
      window.removeEventListener("pointerdown", onAim);
      rotor.kill();
    };
  }, [state]);

  // centred: the card hangs below the headline, clear of the ruler
  // wide: the lanyard small in the frame, with room around it, before the zoom
  const opening = phone ? [0, -0.4, 19] : [0, -0.5, 17];
  const scene = useMemo(() => (
    <Lanyard
      position={[opening[0], opening[1], opening[2]]}
      gravity={[0, -40, 0]}
      frontImage={`${import.meta.env.BASE_URL}card-blank.png`}
      backImage={`${import.meta.env.BASE_URL}card-blank.png`}
      imageFit="cover"
      lanyardImage={`${import.meta.env.BASE_URL}strap-b9939c.png`}
      cardOverlay={(geometry) => (<><CardPortal geometry={geometry} /><GlassReflection geometry={geometry} /></>)}
    >
      <CameraRig />
      <InwardRig phone={phone} state={state} opening={opening} />
    </Lanyard>
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [phone]);

  const goTo = (i) => goRef.current?.(i);

  return (
    <div ref={stageRef} className="stage">
      <a href="#about" className="skip" onClick={(e) => { e.preventDefault(); goTo(1); }}>Skip to the portfolio</a>

      <div ref={sceneRef} className="scene" aria-hidden="true">
        <div ref={zoomRef} className="scene__zoom" style={{ transformOrigin: FOCAL }}>{scene}</div>
      </div>

      <div className="words" aria-hidden="true">
        <div className="words__stack">
          {/* the hero: the lead stays put, the last word changes inside a fixed-size mask */}
          <div className="mask">
            <p ref={heroRef} className="line line--hero">
              <span className="hero__lead mono-meta">{LEAD}</span>
              <span className="rotor display-headline">
                {/* each word is centred on its own letters; its full stop hangs just after them, outside the centring */}
                {ROTATE.map((w, i) => (
                  <span key={w} ref={(el) => (wordRefs.current[i] = el)} className="rotor__word">
                    {w.replace(/\.$/, "")}<span className="rotor__stop">.</span>
                  </span>
                ))}
              </span>
            </p>
          </div>
          {STORY.map(([text], i) => (
            <div key={text} className="mask mask--story">
              <p ref={(el) => (storyRefs.current[i] = el)} className="line display-headline">{text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* About: the first interior screen (approved preview, December 2026); its transition plays on arrival */}
      <section id="about" ref={(el) => (layerRefs.current[0] = el)} className="layer layer--about" aria-label="About" style={{ transformOrigin: FOCAL }}>
        <AboutIntro />
      </section>

      {/* the interior (redesign preview): one continuous editorial scroll after About */}
      <section ref={(el) => (layerRefs.current[1] = el)} className="layer layer--interior" aria-label="Identity in practice">
        <Interior />
      </section>

      {/* the copyright at the foot of the opening screen */}
      <p ref={signatureRef} className="signature font-editorial">© Amma Kwarteng, 2026</p>
      {/* the instruction under the credential, in the room kept for it */}
      <p ref={cueRef} className="cue">Pull to enter</p>

      {/* the choice, on the credential's face at "Prove your identity." */}
      <CardRest ref={restRef} compact={phone} />

      {/* the camera image feeds the mirror only; it is never shown on the page as a picture */}

      <p className="visually-hidden" aria-live="polite" ref={liveRef} />
      <h1 className="visually-hidden">Amma Kwarteng</h1>

      {/* the dark room: the pointer is a torch on the front page; the lights come on as the visitor enters */}
      <div ref={torchRef} className="torch" aria-hidden="true" />

      <Noise fixed opacity={0.04} blendMode="normal" zIndex={70} />

    </div>
  );
}
