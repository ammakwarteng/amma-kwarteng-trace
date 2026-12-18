import { projects } from "../../data/content.js";
import "./project-cards.css";

const url = (src) => `${import.meta.env.BASE_URL}${src}`;

// The labs as picture cards: the lead screenshot, the name and the tools. Each card opens the
// lab's own page. On the front page (more) a link leads on to the projects page.
export default function ProjectCards({ more = false, limit = 3 }) {
  const list = more ? projects.slice(0, limit) : projects;
  return (
    <div className="pcards-wrap">
      <ul className="pcards">
        {list.map((p) => (
          <li key={p.slug} className="pcard">
            <a href={`/projects/${p.slug}`} className="pcard__link">
              <span className="pcard__pic">
                <img src={url(p.gallery[0].src)} alt="" loading="lazy" width="1120" height="700" />
                <i className="pcard__mark" aria-hidden="true" />
              </span>
              <span className="pcard__name">{p.name}</span>
              <span className="pcard__tags mono">{p.tags.join(" · ")}</span>
            </a>
          </li>
        ))}
      </ul>
      {more && <a className="pcards__all mono" href="/projects">View all projects →</a>}
    </div>
  );
}
