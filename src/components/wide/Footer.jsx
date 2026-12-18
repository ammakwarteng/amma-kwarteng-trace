import { owner, links, navItems } from "../../data/site.js";
import EmailLink from "../EmailLink.jsx";

/*
  The front page footer (after the LED site Amma liked): one big line across the width, her own
  words with a fine rule running between them, then the email on the left and the links in
  columns on the right, then the copyright.
*/
const [lineA, lineB] = owner.headline.replace(/:$/, "").split(/ (?=through)/i);
const pages = navItems.filter((i) => i.page);

export default function Footer() {
  return (
    <footer id="contact" className="foot" aria-labelledby="h-contact">
      <h2 id="h-contact" className="visually-hidden">Contact</h2>
      <p className="foot__big" aria-hidden="true"><span>{lineA}</span><i className="foot__rule" /><span>{lineB}</span></p>
      <div className="foot__grid">
        <div className="foot__mail">
          <p className="foot__label mono">Get in touch</p>
          <EmailLink variant="full" />
        </div>
        <nav className="foot__col" aria-label="Pages">
          <p className="foot__label mono">Pages</p>
          <ul>{[{ id: "projects", label: "Projects" }, ...pages].map((p) => <li key={p.id}><a href={`/${p.id}`}>{p.label}</a></li>)}</ul>
        </nav>
        <nav className="foot__col" aria-label="Follow">
          <p className="foot__label mono">Follow</p>
          <ul>{links.map((l) => <li key={l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}</ul>
        </nav>
      </div>
      <p className="foot__copy mono">© {new Date().getFullYear()} Amma Kwarteng</p>
    </footer>
  );
}
