import { ctfs } from "../data/content.js";
import LockWord from "../components/daylight/LockWord.jsx";

// The CTF log (/ctf): the capture the flag challenges Amma practises on, one line each, newest
// first. Kept off the homepage, which stays about IAM; the menu links here.
const fmt = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });

export default function CtfPage() {
  const list = [...ctfs].sort((a, b) => (a.date < b.date ? 1 : -1));
  return (
    <main className="rm" id="main">
      <header className="rm-head">
        <p className="rm-kicker mono">the practice</p>
        <h1 className="rm-title" style={{ "--long": 7 }}><LockWord text="CTF Log" at={5} /></h1>
        <p className="rm-goal">Capture the flag challenges I practise on: what each one was and what I learned.</p>
      </header>
      {list.length ? (
        <ol className="ctf">
          {list.map((c, k) => (
            <li key={k} className="ctf__row">
              <p className="ctf__meta mono"><time dateTime={c.date}>{fmt(c.date)}</time> · {c.platform} · {c.category}</p>
              <h2 className="ctf__name">{c.name}</h2>
              {c.lesson && <p className="ctf__lesson">{c.lesson}</p>}
            </li>
          ))}
        </ol>
      ) : (
        <p className="rm-empty mono">no challenges logged yet.</p>
      )}
    </main>
  );
}
