import { useEffect, useRef } from "react";

/*
  Architecture diagrams for "Identity in practice." (redesign preview, December 2026), in the sparse layout Amma
  chose: a few plain boxes on dusty rose, fine dark lines, the identity provider lifted in a paler rose, a dashed
  frame for where things run, and a pale light travelling the connections in the order the sign-in happens.
  The details stay in each lab's documentation below. With reduced motion there is no light.
*/
const INK = "#0a0a0a";
const LIGHT = "#FFF0EB";
const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const W = 150, H = 62;

function Box({ x, y, label, lift }) {
  return (
    <g>
      <rect x={x} y={y} width={W} height={H} fill={lift ? "#D6BAC2" : "none"} stroke={INK} strokeOpacity="0.7" />
      <text x={x + W / 2} y={y + H / 2 + 6} textAnchor="middle" className="dia-label">{label}</text>
    </g>
  );
}
function Frame({ x, y, w, h, label }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeOpacity="0.55" strokeDasharray="4 5" />
      <text x={x + w / 2} y={y + h + 28} textAnchor="middle" className="dia-note">{label}</text>
    </g>
  );
}
function Line({ d, label, lx, ly, pulse }) {
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeOpacity="0.7" />
      {label && <text x={lx} y={ly} textAnchor="middle" className="dia-note">{label}</text>}
      {pulse && (
        <g className="dia-pulse" data-at={pulse[0]} data-dur={pulse[1]} fill="none" strokeLinecap="round">
          {[30, 7].map((len, i) => (
            <path key={len} d={d} pathLength="100" data-len={len} stroke={LIGHT} strokeWidth={i ? 3 : 2}
              strokeOpacity={i ? 1 : 0.45} strokeDasharray={`${len} 400`} strokeDashoffset="1000" />
          ))}
        </g>
      )}
    </g>
  );
}
const Dot = ({ x, y }) => <circle cx={x} cy={y} r="4" fill={LIGHT} />;

function usePulses(ref, cycle) {
  useEffect(() => {
    if (reduced()) return;
    const groups = [...ref.current.querySelectorAll(".dia-pulse")];
    let raf, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(ref.current);
    const t0 = performance.now();
    const ease = (x) => x * x * (3 - 2 * x);
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = ((now - t0) / 1000) % cycle;
      groups.forEach((g) => {
        const k = (t - +g.dataset.at) / +g.dataset.dur;
        const head = k < 0 || k > 1 ? -1e3 : ease(k) * 135;
        g.querySelectorAll("path").forEach((p) => p.setAttribute("stroke-dashoffset", (+p.dataset.len - head).toFixed(2)));
      });
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [ref, cycle]);
}

function Canvas({ title, children }) {
  const ref = useRef(null);
  usePulses(ref, 3.4);
  return (
    <figure className="ix-dia" data-rise>
      <svg ref={ref} viewBox="0 0 700 340" role="img" aria-label={title}>{children}</svg>
    </figure>
  );
}

/* Keycloak: jdoe signs in to Grafana through Keycloak (OIDC), a TOTP code as second factor; both in Docker on the Ubuntu VM. */
export function KeycloakDiagram() {
  return (
    <Canvas title="A user signs in to Grafana through Keycloak over OpenID Connect, with a one-time code as the second factor. Keycloak and Grafana run in Docker on an Ubuntu VM.">
      <Frame x={250} y={130} w={200} h={110} label="Docker · Ubuntu VM" />
      <Box x={275} y={30} label="MFA / OTP" />
      <Box x={30} y={154} label="User" />
      <Box x={275} y={154} label="Keycloak" lift />
      <Box x={520} y={154} label="Grafana" />
      <Line d="M180 185 H275" pulse={[0, 0.7]} />
      <Line d="M350 154 V92" pulse={[0.75, 0.45]} />
      <Line d="M425 185 H520" label="OIDC" lx={472} ly={174} pulse={[1.3, 0.7]} />
      <Dot x={250} y={185} />
      <Dot x={472} y={185} />
    </Canvas>
  );
}

/* Okta: John Doe signs in with a password; Okta Verify confirms with a push and number match; the Okta Dashboard opens. */
export function OktaDiagram() {
  return (
    <Canvas title="A user signs in to Okta with a password, Okta Verify on a phone confirms it with a push and a number match, and the Okta Dashboard opens. Everything is configured in one Okta org.">
      <Frame x={250} y={130} w={200} h={110} label="Okta org" />
      <Box x={275} y={30} label="Okta Verify" />
      <Box x={30} y={154} label="User" />
      <Box x={275} y={154} label="Okta" lift />
      <Box x={520} y={154} label="Dashboard" />
      <Line d="M180 185 H275" label="password" lx={215} ly={174} pulse={[0, 0.7]} />
      <Line d="M350 154 V92" label="push" lx={378} ly={126} pulse={[0.75, 0.45]} />
      <Line d="M425 185 H520" pulse={[1.3, 0.7]} />
      <Dot x={250} y={185} />
    </Canvas>
  );
}

/* Active Directory: DC01 (Windows Server 2022, AD DS + DNS for lab.ammakwarteng.com) in VMware behind NAT;
   Group Policy sets the password and lockout rules; users in department OUs with a security group each. */
export function AdDiagram() {
  return (
    <Canvas title="DC01, a Windows Server 2022 domain controller for lab.ammakwarteng.com in VMware, reached through the NAT gateway. Group Policy sets the password and lockout rules; users sit in department OUs, each with a security group.">
      <Frame x={250} y={130} w={200} h={110} label="VMware · lab.ammakwarteng.com" />
      <Box x={275} y={30} label="Group Policy" />
      <Box x={30} y={154} label="NAT gateway" />
      <Box x={275} y={154} label="DC01" lift />
      <Box x={520} y={154} label="OUs · Groups" />
      <Line d="M180 185 H275" pulse={[0, 0.7]} />
      <Line d="M350 92 V154" pulse={[0.75, 0.45]} />
      <Line d="M425 185 H520" pulse={[1.3, 0.7]} />
      <Dot x={250} y={185} />
    </Canvas>
  );
}
