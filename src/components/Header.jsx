import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { navItems, owner, links } from "../data/site.js";
import "./Header.css";

// Small reticle mark used as the logo.
function Mark() {
  return (
    <svg className="header__mark" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="9" />
      <path d="M16 3v7M16 22v7M3 16h7M22 16h7" />
      <path d="M4 9V4h5M23 4h5v5M28 23v5h-5M9 28H4v-5" />
    </svg>
  );
}

// the menu: the homepage sections, with the CTF log (its own page, so the homepage stays about
// IAM) just above Contact
const sectionLinks = navItems.map((item) => ({ href: `#${item.id}`, label: item.label }));
const contactAt = sectionLinks.findIndex((l) => l.href === "#contact");
const menuItems = [...sectionLinks];
menuItems.splice(contactAt === -1 ? menuItems.length : contactAt, 0, { href: "/ctf", label: "CTF Log" });

export default function Header() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const panel = panelRef.current;
    panel?.querySelector("a")?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    // the links rise in through their own line masks, one after another; then the socials
    let tl = null;
    if (panel && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tl = gsap.timeline({ defaults: { ease: "power3.out" } })
        .fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, 0)
        .fromTo(panel.querySelectorAll(".menu__line"), { yPercent: 105 }, { yPercent: 0, duration: 0.55, stagger: 0.045 }, 0.04)
        .fromTo(panel.querySelectorAll(".menu__foot > *"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05 }, 0.3);
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      if (tl) { tl.kill(); gsap.set([panel, ...panel.querySelectorAll(".menu__line, .menu__foot > *")], { clearProps: "opacity,transform" }); }
    };
  }, [open]);

  return (
    <header className="header">
      <a className="header__brand" href="#top" aria-label={`${owner.name}, home`}>
        <Mark />
        <span className="visually-hidden">{owner.brand}</span>{/* just the mark at the top; the name stays for screen readers */}
      </a>


      <button
        ref={toggleRef}
        className="header__toggle"
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>

      {/* the menu: a full-screen black page of oversized links, with the socials beneath */}
      <div id="site-menu" ref={panelRef} className="menu" hidden={!open}>
        <nav aria-label="Main">
          <ul className="menu__links">
            {menuItems.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setOpen(false)}><span className="menu__line">{item.label}</span></a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu__foot">
          <div className="menu__socials">
            <p className="menu__label mono">socials</p>
            <ul>
              {links.map((l) => (
                <li key={l.url}><a className="mono" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
              ))}
            </ul>
          </div>
          {/* when the site last changed: tucked at the foot of the menu, out of the way */}
          <p className="menu__updated mono">last updated {__UPDATED__.toLowerCase()}</p>
        </div>
      </div>
    </header>
  );
}
