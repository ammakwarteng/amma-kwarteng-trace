import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
  The morphing IAM interface (prototype). One access request moves through its lifecycle as the
  page scrolls: request, approval, provisioning, review. Built like a real identity governance
  console (navigation, breadcrumb, record, actions, activity log) at real console density.
  Green only for granted or verified. Fictional user and tenant.
*/

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const NAV = ["Users", "Groups", "Access packages", "Access reviews", "Audit logs"];

const STAGES = [
  { key: "request", step: "Request", nav: 2, crumb: ["Access packages", "Finance Reporting", "Requests"],
    title: "Request for Finance Reporting", status: "Pending approval",
    rows: [["Access package", "Finance Reporting"], ["Role", "Reader"], ["Requested for", "Jordan Lee"],
      ["Justification", "Quarterly reporting for the finance team."]],
    actions: ["Approve", "Deny"], picked: null },
  { key: "approve", step: "Approve", nav: 2, crumb: ["Access packages", "Finance Reporting", "Approvals"],
    title: "Request for Finance Reporting", status: "Approved", ok: true,
    rows: [["Approver", "A. Patel, Finance Manager"], ["Policy", "Manager approval, single stage"],
      ["Comment", "Needed for the Q1 close."]],
    actions: ["Approve", "Deny"], picked: 0 },
  { key: "provision", step: "Provision", nav: 4, crumb: ["Audit logs", "Finance Reporting"],
    title: "Assignment delivered", status: "Delivered", ok: true,
    table: [["Microsoft Entra ID", "Added to group"], ["SharePoint", "Finance site, read"], ["Power BI", "Workspace, viewer"]],
    rows: [["Expires", "Apr 12, after 90 days"]] },
  { key: "review", step: "Review", nav: 3, crumb: ["Access reviews", "Q1 group access review"],
    title: "Review Jordan Lee's access", status: "Reviewed", ok: true,
    rows: [["Resource", "Finance Reporting"], ["Last sign-in", "3 days ago"], ["Recommendation", "Approve"]],
    actions: ["Approve", "Deny"], picked: 0 },
];

const LOG = [
  ["Jan 12, 09:14", "Request submitted", "Jordan Lee"],
  ["Jan 12, 10:02", "Request approved", "A. Patel"],
  ["Jan 12, 10:03", "Assignment delivered", "System"],
  ["Apr 02, 14:40", "Access review completed", "A. Patel"],
];

export default function Console() {
  const secRef = useRef(null);
  const panelRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const cur = useRef(0);
  const first = useRef(true);

  const go = (i) => { if (i !== cur.current) { cur.current = i; setIdx(i); } };

  // each change: the record's content rises in, the status rolls, the newest log entry slides in
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const p = panelRef.current;
    if (!p || still()) return;
    gsap.from(p.querySelectorAll(".px-iam__body > *"), { y: 14, opacity: 0, duration: 0.55, ease: "power3.out", stagger: 0.04 });
    gsap.from(p.querySelector(".px-iam__pill span"), { yPercent: 110, duration: 0.6, ease: "power3.inOut" });
    gsap.from(p.querySelectorAll(".px-iam__crumb > span"), { opacity: 0, x: -6, duration: 0.4, stagger: 0.05 });
    const last = p.querySelector(".px-iam__log li.is-new");
    if (last) gsap.from(last, { height: 0, opacity: 0, duration: 0.6, ease: "power3.out" });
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
    scrollTo({ top: top + (sec.offsetHeight - innerHeight) * ((i + 0.5) / STAGES.length), behavior: "smooth" });
  };

  const s = STAGES[idx];
  return (
    <section className="px-console" ref={secRef} aria-label="Access request, interactive example">
      <div className="px-console__pin">
        <div className="px-iam" ref={panelRef} style={{ "--nav": s.nav }}>
          <div className="px-iam__top">
            <span className="px-iam__tenant">Identity Governance</span>
            <span className="px-iam__crumb" key={s.key}>
              {s.crumb.map((c, i) => <span key={c}>{i > 0 && <i aria-hidden="true">/</i>}{c}</span>)}
            </span>
            <span className="px-iam__me" aria-hidden="true">AK</span>
          </div>

          <div className="px-iam__frame">
            <nav className="px-iam__nav" aria-hidden="true">
              {NAV.map((n, i) => <span key={n} className={i === s.nav ? "is-on" : ""}>{n}</span>)}
            </nav>

            <div className="px-iam__main">
              <ol className="px-iam__steps">
                {STAGES.map((t, i) => (
                  <li key={t.key}>
                    <button type="button" className={`${i === idx ? "is-on" : ""}${i < idx ? " is-done" : ""}`}
                      aria-current={i === idx ? "step" : undefined} onClick={() => pick(i)}>
                      <span className="px-iam__dot" aria-hidden="true" />{t.step}
                    </button>
                  </li>
                ))}
              </ol>

              <div className="px-iam__record">
                <div className="px-iam__avatar" aria-hidden="true">JL</div>
                <div className="px-iam__who">
                  <p className="px-iam__title">{s.title}</p>
                  <p className="px-iam__sub">Jordan Lee · jlee@tracelab.onmicrosoft.com</p>
                </div>
                <p className={`px-iam__pill${s.ok ? " is-ok" : ""}`} aria-live="polite"><span key={s.key}>{s.status}</span></p>
              </div>

              <div className="px-iam__body" key={s.key}>
                {s.table && (
                  <table className="px-iam__table">
                    <thead><tr><th>System</th><th>Change</th><th>Status</th></tr></thead>
                    <tbody>{s.table.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td><td className="is-ok">Succeeded</td></tr>)}</tbody>
                  </table>
                )}
                <dl className="px-iam__rows">
                  {s.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
                {s.actions && (
                  <div className="px-iam__actions" aria-hidden="true">
                    {s.actions.map((a, i) => (
                      <span key={a} className={`px-iam__btn${i === 0 ? " is-primary" : ""}${s.picked === i ? " is-picked" : ""}${s.picked !== null && s.picked !== i ? " is-off" : ""}`}>{a}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <aside className="px-iam__side">
              <p className="px-iam__side-h">Activity</p>
              <ol className="px-iam__log">
                {LOG.slice(0, idx + 1).map(([t, e, by], i) => (
                  <li key={e} className={i === idx ? "is-new" : ""}>
                    <span className="px-iam__time">{t}</span>
                    <span className="px-iam__event">{e}</span>
                    <span className="px-iam__by">{by}</span>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
