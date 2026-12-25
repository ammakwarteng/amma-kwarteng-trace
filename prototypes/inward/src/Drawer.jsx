import { useEffect, useRef } from "react";

/* A panel that slides in from the right over the dark canvas. Escape, Close or a click outside
   closes it; focus moves into it and returns to the link that opened it. */
export default function Drawer({ open, onClose, title, children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => { if (panelRef.current) panelRef.current.inert = !open; }, [open]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      if (e.key === "Tab" && panelRef.current) {
        const items = panelRef.current.querySelectorAll("a[href], button");
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => { document.removeEventListener("keydown", onKey, true); opener?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);

  return (
    <div className={`drawer${open ? " is-open" : ""}`} aria-hidden={!open}>
      <div className="drawer__scrim" onClick={onClose} />
      <div ref={panelRef} className="drawer__panel" role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer__head">
          <h2 className="font-editorial">{title}</h2>
          <button ref={closeRef} type="button" onClick={onClose}>Close</button>
        </div>
        <div className="drawer__body">{children}</div>
      </div>
    </div>
  );
}
