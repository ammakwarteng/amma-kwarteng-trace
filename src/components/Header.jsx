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

// LinkedIn and GitHub logos (Simple Icons), drawn in white
const LOGOS = {
  LinkedIn: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  GitHub: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
};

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
          <ul className="menu__socials">
            {links.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.label}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={LOGOS[l.label]} /></svg>
                </a>
              </li>
            ))}
          </ul>
          {/* when the site last changed: tucked at the foot of the menu, out of the way */}
          <p className="menu__updated mono">last updated {__UPDATED__.toLowerCase()}</p>
        </div>
      </div>
    </header>
  );
}
