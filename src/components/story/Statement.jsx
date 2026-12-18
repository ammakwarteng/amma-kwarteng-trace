import { useEffect, useRef } from "react";
import "./story.css";

/*
  After TRACE: a key built from small white cubes (KeyBlocks.js, loaded only when needed).
  It builds as it scrolls into view and breaks back into cubes as you scroll past.
  Decorative. Reduced motion: the key is simply there.
*/
export default function Statement() {
  const ref = useRef(null);
  const canvasRef = useRef(null);

  // three.js is loaded only once the key is near the screen
  useEffect(() => {
    const canvas = canvasRef.current;
    let stop = null, cancelled = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || stop) return;
      io.disconnect();
      import("./KeyBlocks.js").then(({ default: start }) => {
        if (!cancelled) stop = start(canvas, ref.current);
      });
    }, { rootMargin: "400px 0px" });
    io.observe(canvas);
    return () => { cancelled = true; io.disconnect(); stop?.(); };
  }, []);

  return (
    <div className="story" ref={ref} aria-hidden="true">
      <canvas className="story__key" ref={canvasRef} />
    </div>
  );
}
