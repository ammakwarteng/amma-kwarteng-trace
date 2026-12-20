import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(ScrollTrigger, Flip);

/*
  The morphing IAM interface (prototype). One access request, laid out like an enterprise identity
  governance console, moves through its lifecycle as the page scrolls: request, approval,
  provisioning, review. The panel slides up over the hero; the layout rearranges at each step.
  Green only for granted or verified. Fictional user and organization.
*/

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const USER = { initials: "JL", name: "Jordan Lee", mail: "jlee@example.org", rows: [["Department", "Finance"], ["Manager", "A. Patel"], ["Account", "Active"]] };

const STAGES = [
  { key: "request", step: "Request", status: "Pending", title: "Access requested",
    rows: [["Resource", "Finance Reporting"], ["Type", "Security group"], ["Role", "Reader"],
      ["Justification", "Quarterly reporting for the finance team."], ["Submitted", "Jan 12, 09:14"]] },
  { key: "approve", step: "Approve", status: "Approved", ok: true, title: "Approved by manager",
    rows: [["Approver", "A. Patel, Finance Manager"], ["Policy", "Manager approval, single stage"],
      ["Comment", "Needed for the Q1 close."], ["Decided", "Jan 12, 10:02"]] },
  { key: "provision", step: "Provision", status: "Provisioned", ok: true, title: "Access provisioned",
    table: [["Microsoft Entra ID", "Group membership added"], ["SharePoint", "Finance site, read"], ["Power BI", "Reporting workspace, viewer"]],
    rows: [["Expires", "Apr 12, after 90 days"]] },
  { key: "review", step: "Review", status: "Certified", ok: true, title: "Access review",
    rows: [["Campaign", "Q1 group access review"], ["Reviewer", "A. Patel"], ["Last sign-in", "3 days ago"],
      ["Recommendation", "Keep access"], ["Decision", "Approved, access kept"]] },
];

export default function Console() {
  const secRef = useRef(null);
  const panelRef = useRef(null);
  const flip = useRef(null);
  const [idx, setIdx] = useState(0);
  const cur = useRef(0);

  // remember where everything is, then change the step; the layout effect animates the difference
  const go = (i) => {
    if (i === cur.current) return;
    cur.current = i;
    if (!still() && panelRef.current) flip.current = Flip.getState(panelRef.current.querySelectorAll("[data-flip]"));
    setIdx(i);
  };

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const state = flip.current;
    flip.current = null;
    if (!state) return;
    Flip.from(state, { duration: 0.8, ease: "power3.inOut", absolute: false, nested: true });
    gsap.from(panel.querySelectorAll(".px-iam__detail > *"), { y: 18, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, delay: 0.25 });
    gsap.from(panel.querySelector(".px-iam__status span"), { yPercent: 110, duration: 0.7, ease: "power3.inOut" });
  }, [idx]);

  // scrolling through the section moves the request from one step to the next
  useEffect(() => {
    if (still()) return;
    const st = ScrollTrigger.create({
      trigger: secRef.current, start: "top top", end: "bottom bottom",
      onUpdate: (s) => go(Math.min(STAGES.length - 1, Math.floor(s.progress * STAGES.length))),
    });
    return () => st.kill();
  }, []);

  // choosing a step scrolls to it (or, with reduced motion, simply shows it)
  const pick = (i) => {
    const sec = secRef.current;
    if (still() || !sec) { go(i); return; }
    const top = sec.getBoundingClientRect().top + scrollY;
    const room = sec.offsetHeight - innerHeight;
    scrollTo({ top: top + room * ((i + 0.5) / STAGES.length), behavior: "smooth" });
  };

  const s = STAGES[idx];
  return (
    <section className="px-console" ref={secRef} aria-label="Access request, interactive example">
      <div className="px-console__pin">
        <div className={`px-iam is-${s.key}`} ref={panelRef}>
          <div className="px-iam__bar mono">
            <span>Identity governance</span>
            <span>Request REQ-20418</span>
          </div>

          <ol className="px-iam__steps">
            {STAGES.map((t, i) => (
              <li key={t.key}>
                <button type="button" className={`mono${i === idx ? " is-on" : ""}${i < idx ? " is-done" : ""}`}
                  aria-current={i === idx ? "step" : undefined} onClick={() => pick(i)}>
                  <span>{String(i + 1).padStart(2, "0")}</span> {t.step}
                </button>
              </li>
            ))}
          </ol>

          <div className="px-iam__grid">
            <div className="px-iam__who" data-flip="who">
              <div className="px-iam__avatar" data-flip="avatar" aria-hidden="true">{USER.initials}</div>
              <div className="px-iam__id" data-flip="id">
                <p className="px-iam__name">{USER.name}</p>
                <p className="px-iam__mail">{USER.mail}</p>
              </div>
              <dl className="px-iam__facts" data-flip="facts">
                {USER.rows.map(([k, v]) => <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </div>

            <div className="px-iam__main" data-flip="main">
              <div className="px-iam__head">
                <h3 className="px-iam__title">{s.title}</h3>
                <p className={`px-iam__status mono${s.ok ? " is-ok" : ""}`} aria-live="polite"><span key={s.key}>{s.status}</span></p>
              </div>
              <div className="px-iam__detail" key={s.key}>
                {s.table && (
                  <table className="px-iam__table">
                    <thead><tr><th className="mono">System</th><th className="mono">Change</th><th className="mono">Result</th></tr></thead>
                    <tbody>{s.table.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td><td className="is-ok">Complete</td></tr>)}</tbody>
                  </table>
                )}
                <dl className="px-iam__rows">
                  {s.rows.map(([k, v]) => <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>)}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
