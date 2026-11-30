import { skills } from "../../data/content.js";
import "./sections.css";
import { projectId } from "../../projectLink.js";

// Skills grouped by area: the group name, where it is proven ("seen in", linking to the project),
// then its skills as one plain line (no bubbles).
export default function Skills() {
  return (
    <div className="skills">
      {skills.map((s, n) => (
        <section key={s.group} className="skills__group" aria-label={s.group}>
          <div className="skills__head">
            <h3 className="skills__name">{s.group}</h3>
            {s.seen?.length > 0 && (
              <p className="skills__seen mono">
                <span>seen in</span>{" "}
                {s.seen.map((x, i) => (
                  <span key={x.label}>
                    {i > 0 && <span aria-hidden="true"> · </span>}
                    {x.project || x.href ? <a href={x.href || `#${projectId(x.project)}`}>{x.label}</a> : x.label}
                  </span>
                ))}
              </p>
            )}
          </div>
          <ul className="skills__items mono">
            {s.items.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}
