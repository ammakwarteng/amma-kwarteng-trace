import { links } from "../../data/site.js";
import EmailLink from "../EmailLink.jsx";

// The front page footer: only what Amma had before (the email, her links, the copyright).
// Anything more waits until she says what she wants in it.
export default function Footer() {
  return (
    <footer id="contact" className="foot" aria-labelledby="h-contact">
      <h2 id="h-contact" className="visually-hidden">Contact</h2>
      <div className="foot__mail"><EmailLink variant="full" /></div>
      <ul className="foot__links">
        {links.map((l) => <li key={l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
      </ul>
      <p className="foot__copy mono">© {new Date().getFullYear()} Amma Kwarteng</p>
    </footer>
  );
}
