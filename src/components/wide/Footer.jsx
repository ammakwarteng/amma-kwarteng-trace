import { links } from "../../data/site.js";

// The front page footer: LinkedIn, GitHub and the copyright (Amma's choice: no big TRACE here).
export default function Footer() {
  return (
    <footer id="contact" className="foot">
      <ul className="foot__links">
        {links.map((l) => (
          <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
        ))}
      </ul>
      <p className="foot__copy mono">© {new Date().getFullYear()} Amma Kwarteng</p>
    </footer>
  );
}
