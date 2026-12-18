import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Smooth, continuous scrolling for the whole site (Amma's choice), kept in step with the GSAP
// scroll animations. Off for reduced motion. The menu and opened pictures (dialogs) scroll on their
// own, so the page behind them doesn't move.
export function startSmoothScroll() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({
    duration: 1.1,
    anchors: true,
    prevent: (node) => !!node.closest?.("dialog, .menu, [data-lenis-prevent]"),
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // while the menu or a picture is open, the page underneath stays put
  new MutationObserver(() => {
    const held = document.body.style.overflow === "hidden" || !!document.querySelector("dialog[open]");
    held ? lenis.stop() : lenis.start();
  }).observe(document.body, { attributes: true, attributeFilter: ["style", "open"], subtree: true });
  window.__lenis = lenis;
}
