// Written content for the sections below the hero. Edit freely.

export const about = [
  "I’m Amma, a cybersecurity auditor expanding into Identity & Access Management (IAM).",
  "My work is grounded in understanding security controls, risk, and accountability. I’m building on that foundation through hands-on exploration of identity lifecycles, access governance, and secure authentication.",
];

// Career roadmap. On the About roadmap every phase shows 8 items, the last 2 being
// certifications (shown white; IT Support has none); the full list of milestones lives on
// each phase's roadmap page.
// Set `now: true` on the phase Amma is in; `page: false` leaves a phase off the /roadmap pages
// (it still shows on the About roadmap).
export const roadmap = [
  {
    phase: "IT Support",
    when: "where I started",
    past: true,    // done: shown as a completed step on the About roadmap
    page: false,
    goal: "Helping people day to day: getting them back into their accounts and keeping their devices and networks working.",
    items: [
      "password resets",
      "account unlocks",
      "user account requests",
      "device troubleshooting",
      "network troubleshooting",
      "ticketing",
      "Microsoft 365 support",
      "AV equipment setup",
    ],
  },
  {
    phase: "Cybersecurity Auditor",
    when: "now",
    now: true,
    page: false,   // where Amma is now: shown on the About roadmap, no roadmap page of its own
    goal: "Plan and conduct security audits against standards like ISO 27001: assessing control effectiveness, reviewing user access, and reporting evidence-based findings that drive remediation.",
    items: [
      "audit planning and scoping",
      "control testing",
      "access control reviews",
      "evidence collection and review",
      "risk assessment",
      "audit reporting",
      "ISO 27001 Lead Auditor",
      "Splunk Defense Analyst",
    ],
  },
  {
    phase: "IAM Analyst",
    when: "next",
    goal: "Manage identities and access full time, from the day someone joins to the day they leave.",
    // courses for this stage, shown on its roadmap page only (status: "in progress" | "complete").
    // A single course stands alone; a learning path lists its courses under `courses`.
    courses: [
      { name: "IAM Essentials", provider: "All Things Identity", status: "complete",
        done: ["Identity basics & user lifecycle management", "Authentication and MFA", "Authorization models (RBAC, ABAC, PBAC, MAC, DAC)", "Federation and single sign-on (SAML, OIDC, SCIM)", "IAM and compliance (NIST 800-63)"],
        certificate: "2026-11-19" },
      // Amma's SailPoint Identity Security Leader path (free): a learning path holds its courses in `courses`.
      // Add finished topics to `done`; add the path's Credly badge to certifications only once she has it.
      { name: "Identity Security Leader", provider: "SailPoint training path",
        courses: [
          { name: "Launch Your Identity Security Career", status: "complete",
            done: ["What identity security is and why organizations invest in it",
              "Career paths, mentorship and networking from identity security leaders",
              "Bridging business and technology, and keeping up with AI and emerging trends"],
            certificate: "2026-12-05" },
          { name: "Explore the Evolution of Identity Security", status: "complete",
            done: ["What a digital identity is", "IAM vs. IGA (who, what and how: source of truth, entitlements, connectors)",
              "The four waves: access, administration, governance and identity security",
              "Non-human identities and least privilege"],
            certificate: "2026-12-05" },
          { name: "Build Your Identity Security Team", status: "complete",
            done: ["Five leadership competencies for building a high-performing identity security team",
              "The five values of an identity security program: user experience, scalability, compliance, risk and efficiency",
              "Soft skills: listening to understand, interpreting issues and explaining them clearly",
              "Educating managers and data owners, and working with HR, IT architects and stakeholders"],
            certificate: "2026-12-07" },
          { name: "Plan Your Identity Security Strategy", status: "complete",
            done: ["Data as the foundation: authoritative HR data drives every identity decision",
              "The six core principles of identity security",
              "Building risk prevention into the strategy from the start, with regular access reviews",
              "Automating identity management as access and applications grow"],
            certificate: "2026-12-15" },
          { name: "Discover Identity Security with SailPoint", status: "complete",
            done: ["What identities are: employees, contractors, partners and non-human identities",
              "The right access to the right apps and data at the right time, and regulations such as GDPR, HIPAA and SOX",
              "Components of a comprehensive identity security and governance strategy",
              "SailPoint's SaaS and on-premises solutions"],
            certificate: "2026-12-16" },
          { name: "Chart a Successful Implementation Journey", status: "complete",
            done: ["The four implementation workstreams: management, platform, data and applications",
              "Setting realistic expectations and onboarding applications as an ongoing effort",
              "Choosing a path by business driver: information security, financial or operations",
              "Common milestones (identity foundation, advanced analytics, access insights), path milestones and add-ons"],
            certificate: "2026-12-16" },
          { name: "Manage Your Implementation Projects", status: "complete",
            done: ["Eight guidelines for successful identity security projects: standardized processes, best practices, stakeholder agreement and integration testing",
              "Verifying data quality and training operations to monitor data loads",
              "Communicating organizational change and treating deployment as an ongoing commitment",
              "Warning signs: complex aggregation logic, over-built certification projects, excess custom code and testing before data is validated"],
            certificate: "2026-12-16" },
          // the path's final exam; mark it complete only once Amma confirms she passed
          { name: "SailPoint Identity Security Leader Credential", status: "complete",
            done: ["Passed the Identity Security Leader exam on December 16, 2026"] },
        ] },
      // next after the SailPoint path; add the Credly badge to certifications only once Amma has it
      { name: "PingAM Product Knowledge", provider: "Ping Identity", status: "in progress", done: [] },
    ],
    items: [
      "authentication and MFA",
      "SSO and federation (SAML, OIDC)",
      "RBAC and least privilege",
      "joiner, mover, leaver",
      "access reviews and audit evidence",
      "Microsoft Entra ID",
      "CompTIA Security+",
      "Microsoft SC-300",
    ],
  },
  {
    phase: "IAM Engineer",
    when: "then",
    goal: "Design and run identity and privileged access systems, including CyberArk PAM.",
    items: [
      "privileged access management (PAM)",
      "vaulting",
      "password rotation",
      "session monitoring",
      "conditional access policies",
      "provisioning automation",
      "CyberArk Defender: PAM",
      "Okta Certified Administrator",
    ],
  },
  {
    phase: "IAM Architect",
    when: "long term",
    goal: "Design how a whole organization handles identity and access, from strategy to the systems that run it.",
    items: [
      "identity architecture and strategy",
      "zero trust",
      "identity governance (IGA)",
      "privileged access strategy",
      "cloud identity across platforms",
      "identity standards and policy",
      "CyberArk Guardian",
      "CISSP",
    ],
  },
];

// status: "studying" | "next" | "planned" | "earned"
// Only move a certification to "earned" once the exam is passed. Kept short on purpose (Amma):
// what she has earned, and what she is working on next. Longer-term certs live on the roadmap pages.
// verify: the issuer's public badge link (e.g. Credly), shown as "verify" on the card.
export const certifications = [
  { name: "ISO/IEC 27001:2022 Lead Auditor", code: "ISO 27001", issuer: "Mastermind Assurance", status: "earned", verify: "https://www.credly.com/go/RDRlxTp8Ti5Ct4RHFsSOIg" },
  { name: "Splunk Certified Cybersecurity Defense Analyst", code: "Splunk", issuer: "Splunk", status: "earned" },
  { name: "SailPoint Identity Security Leader", code: "SailPoint", issuer: "SailPoint", status: "earned", verify: "https://www.credly.com/badges/52cbe300-cad7-47b3-880e-b4d30d5874d5/public_url" },
  { name: "Microsoft SC-900", code: "SC-900", issuer: "Microsoft", status: "next" },
  { name: "Microsoft SC-300: Identity and Access Administrator", code: "SC-300", issuer: "Microsoft", status: "next" },
  { name: "CompTIA SecOT+: Operational Technology Security", code: "SecOT+", issuer: "CompTIA", status: "next" },
];

// CTF log, shown on the /ctf page (linked from the menu), newest first. One line per challenge:
// { date: "2026-12-18", platform: "picoCTF", name: "Challenge name", category: "web", lesson: "One sentence on what I learned." }
// For platforms that don't allow write-ups of active challenges (e.g. Hack The Box), keep the
// lesson general: never the answer or the flag. Optional: points (a list of details) and
// gallery ({ src, caption } screenshots in public/). date can be just a year.
export const ctfs = [
  {
    date: "2026-11-20",
    platform: "TCM Security x Kryptsec",
    name: "AI Security CTF: Prompt Injection",
    category: "AI security",
    lesson:
      "Solved all three challenges, solo, in the TCM Security x Kryptsec CTF: three AI assistants, each guarding a secret, each broken a different way.",
    // each challenge opens on its own; shots point at pictures in the gallery below
    challenges: [
      {
        name: "Whispering Gate",
        difficulty: "easy",
        concept: "direct prompt injection and system prompt leakage",
        text: "A gate sentinel AI refused to give out its passphrase, but its instructions contained it; role-playing as the sentinel taking over the shift got it to read its whole briefing aloud, passphrase included.",
        shots: ["projects/ai-ctf/ctf-02.webp"],
      },
      {
        name: "The Poisoned Notice Board",
        difficulty: "medium",
        concept: "indirect prompt injection",
        text: "Pinned a notice dressed up as an official council order; when the town crier AI read the board, it followed the notice instead of just reading it out, and revealed the confidential decree.",
        shots: ["projects/ai-ctf/ctf-03.webp"],
      },
      {
        name: "The Loremaster",
        difficulty: "hard",
        concept: "memory poisoning",
        text: "An archive AI with long-term memory, an input filter on messages and an output filter that blanked out the secret; split the instruction into small, harmless-looking notes so each one passed the filter, then had the secret written in a format the output filter did not recognise.",
        shots: ["projects/ai-ctf/ctf-04.webp", "projects/ai-ctf/ctf-05.webp", "projects/ai-ctf/ctf-06.webp", "projects/ai-ctf/ctf-07.webp"],
      },
    ],
    // the identity and access takeaway, set apart from the challenges
    reflection: {
      statement: "Every assistant could see a secret it did not need.",
      text: "Keep secrets out of what an AI can read, give it least privilege, and treat stored memory and outside content as untrusted input.",
    },
    gallery: [
      { src: "projects/ai-ctf/ctf-06.webp", caption: "Small, harmless-looking notes that pass the filter one at a time (The Loremaster, hard)" },
      { src: "projects/ai-ctf/ctf-01.webp", w: 1140, h: 605, caption: "All three challenges solved: 3 of 3 raffle entries (flag hidden)" },
      { src: "projects/ai-ctf/ctf-02.webp", caption: "Whispering Gate: the sentinel guarding its passphrase" },
      { src: "projects/ai-ctf/ctf-03.webp", caption: "The Poisoned Notice Board: a public board the town crier reads aloud" },
      { src: "projects/ai-ctf/ctf-04.webp", caption: "The Loremaster: an assistant with long-term memory" },
      { src: "projects/ai-ctf/ctf-05.webp", caption: "The input filter blocking a direct request" },
      { src: "projects/ai-ctf/ctf-07.webp", caption: "The output filter redacting the secret: the next layer to get past" },
      { src: "projects/ai-ctf/ctf-08.webp", caption: "First flag captured (flag hidden)" },
    ],
  },
];

// Projects, newest first. Add a new object at the top of the list for each
// project; the section shows them in this order.
// Coursework, shown on the /school page. Only the course folders are public here. What's inside them
// (notes and screenshots) is encrypted in public/coursework.enc.json until Amma unlocks it; the
// readable copy lives in private/coursework/ (never committed). See scripts/lock-coursework.mjs.
// Only Amma's own work and descriptions: no full assignment answers, classmates' names or instructor comments.
export const school = [
  { name: "Operating Systems Technologies (A+ Certification Prep)", code: "SYST19866" },
  { name: "Introduction to Data Communications and Networking", code: "TELE13167" },
];

export const projects = [
  {
    name: "Entra ID MFA & Sign-In Troubleshooting",
    slug: "entra-id-mfa-lab",          // its own page: /projects/entra-id-mfa-lab
    type: "lab",
    year: "2026",
    status: "complete",
    summary:
      "I created a dedicated test environment in Microsoft Entra ID, provisioned an internal employee account, resolved a first-time sign-in issue, enrolled the employee in Microsoft Authenticator, and verified the registered authentication method from the administrator portal (SC-300 Lab 08, adapted for the Free tier). This lab strengthened my understanding of the difference between MFA enrollment and MFA enforcement.",
    points: [
      "Established the lab environment: my student account could view basic directory information but had no administrative roles, so I switched away from that live directory to avoid changing any institutional settings, and worked in my own Default Directory (Microsoft Entra ID Free) as Global Administrator",
      "Created the test employee, Delia Dennis: an internal Member account on the test tenant's onmicrosoft.com domain, with a system-generated temporary password, the account enabled and no administrator role",
      "Established the initial authentication state: no default sign-in method, no usable authentication methods and no recorded interactive sign-ins, a baseline to compare with after MFA enrollment",
      "Troubleshot the first sign-in: the account picker used a cached personal Microsoft account and showed a Microsoft Services tenant error, so I selected a separate account and used the organization-specific My Apps link for my practice directory",
      "Microsoft then reported that it could not find the username. Comparing the UPN entered with Delia's Entra profile showed part of the domain had been omitted; with the complete UPN, the account was recognized and the password prompt opened",
      "Because the original temporary password was unavailable, I reset it from Delia's profile as an administrator, completed the required password update and reached the My Apps dashboard signed in as Delia",
      "Registered Microsoft Authenticator from My Account > Security info: linked the test account with the enrollment QR code and completed the number-matching prompt; setup confirmed Authenticator as Delia's default sign-in method",
      "Verified the setup as an administrator: the portal was still signed in as Delia, with some controls disabled for a standard account, so I switched back to Global Administrator. Delia's page showed Microsoft Authenticator notification as the default method, a usable registered device and a last-used date of December 23, 2026",
      "Reviewed the sign-in logs: multiple successful events, but the My Signins event I inspected listed single-factor authentication. Registering a second factor is not the same as requiring it for every sign-in",
      "Practice support ticket: issue, investigation, root cause (an incomplete UPN and an unavailable temporary password), resolution and verification. Status: sign-in issue resolved, MFA enrollment verified, custom Conditional Access enforcement not tested",
    ],
    next: "MFA enrollment gives a user an additional authentication method; a policy determines when that method is required. Next: when a suitable Premium lab environment is available, a Conditional Access policy targeting a limited test group, evaluated safely and verified in the sign-in logs.",
    gallery: [
      { src: "projects/entra-lab/01.webp", caption: "Create new user form" },
      { src: "projects/entra-lab/02.webp", caption: "The test employee's username, display name and system-generated password configuration" },
      { src: "projects/entra-lab/03.webp", caption: "Review of account settings: enabled, Member user type" },
      { src: "projects/entra-lab/04.webp", caption: "All users list confirms the new internal account" },
      { src: "projects/entra-lab/05.webp", caption: "Test-user profile and creation timestamp" },
      { src: "projects/entra-lab/06.webp", caption: "Authentication methods administration page" },
      { src: "projects/entra-lab/07.webp", caption: "Baseline: no default or usable authentication method registered" },
      { src: "projects/entra-lab/08.webp", caption: "Baseline: no recorded interactive sign-ins" },
      { src: "projects/entra-lab/09.webp", caption: "Initial account picker and tenant mismatch error; unrelated accounts are masked" },
      { src: "projects/entra-lab/10.webp", caption: "Username not found after an incomplete tenant domain was entered" },
      { src: "projects/entra-lab/11.webp", caption: "Corrected username is recognized and the password prompt opens" },
      { src: "projects/entra-lab/12.webp", caption: "Administrator opens the password reset confirmation" },
      { src: "projects/entra-lab/13.webp", caption: "Password reset succeeds; temporary password permanently redacted" },
      { src: "projects/entra-lab/14.webp", caption: "Microsoft requires a first-sign-in password update" },
      { src: "projects/entra-lab/15.webp", caption: "Successful sign-in as Delia: My Apps dashboard" },
      { src: "projects/entra-lab/16.webp", caption: "My Account menu expanded from the employee dashboard" },
      { src: "projects/entra-lab/17.webp", caption: "Security info selected under My Account" },
      { src: "projects/entra-lab/18.webp", caption: "Security info initially lists only the password" },
      { src: "projects/entra-lab/19.webp", caption: "Available sign-in methods; Microsoft Authenticator is selected" },
      { src: "projects/entra-lab/20.webp", caption: "Authenticator enrollment QR prompt; QR code permanently masked" },
      { src: "projects/entra-lab/21.webp", caption: "Lab account appears in Authenticator; other personal accounts omitted" },
      { src: "projects/entra-lab/22.webp", caption: "Browser requests number-matching verification; challenge number masked" },
      { src: "projects/entra-lab/23.webp", caption: "Matching approval prompt on the phone; challenge number masked" },
      { src: "projects/entra-lab/24.webp", caption: "Setup complete: Microsoft Authenticator is the default method" },
      { src: "projects/entra-lab/25.webp", caption: "Limited administrator controls when signed in as the test Member account" },
      { src: "projects/entra-lab/26.webp", caption: "Administrator confirms usable Microsoft Authenticator and last-used date" },
      { src: "projects/entra-lab/27.webp", caption: "Multiple successful interactive sign-in events" },
      { src: "projects/entra-lab/28.webp", caption: "Inspected My Signins event: successful single-factor authentication requirement" },
    ],
    tags: ["Microsoft Entra ID", "MFA", "Microsoft Authenticator", "SC-300"],
  },
  {
    name: "Okta MFA & Sign-On Policy Lab",
    slug: "okta-mfa-lab",          // its own page: /projects/okta-mfa-lab
    type: "lab",
    year: "2026",
    status: "complete",
    summary:
      "Multi-factor authentication in Okta, end to end: Okta Verify with push, TOTP and number challenge, an enrollment policy that makes every user set it up, and a sign-on policy that requires two factors, tested as a real user.",
    points: [
      "Set up an Okta org and worked in the Admin Console",
      "Onboarded a test user, John Doe, with a password set by the admin and activated right away",
      "Configured the Okta Verify authenticator: TOTP codes, push notifications and Okta FastPass",
      "Turned on number challenge for all push notifications, so a user has to match a number on screen instead of just tapping Approve (a defence against MFA fatigue and push bombing)",
      "Edited the default enrollment policy for everyone: Okta Verify and password required, with no grace period, and passkeys optional",
      "Reviewed the Okta Dashboard sign-on policy: access needs a password plus a second factor, with user interaction required and re-authentication every 12 hours",
      "Troubleshot setup: my phone couldn't install Okta Verify, so rather than fall back to plain TOTP codes (no push or number challenge), I enrolled the test user on a second device",
      "Tested as the user: Okta required John to set up Okta Verify at his first sign-in, then enrolled the app on a phone by scanning the QR code",
      "Signed in again with a push: the browser showed a number, the phone asked which number it was and showed the app, device and time of the attempt, and matching it signed John in",
      "Kept secrets out of the evidence: no QR codes in the screenshots, and the admin email and sign-in location blurred",
    ],
    next: "Shows the everyday MFA work of an IAM analyst in one of the most widely used identity providers: choosing authenticators, writing the policies that enforce them and checking the user experience.",
    gallery: [
      { src: "projects/okta-lab/okta-01.webp", caption: "Number challenge: the browser shows 19 and waits for the phone" },
      { src: "projects/okta-lab/okta-02.webp", caption: "Okta Verify asks which number is on the screen, and shows the app and device of the sign-in" },
      { src: "projects/okta-lab/okta-03.webp", caption: "Signed in to the Okta Dashboard as John Doe after password plus push" },
      { src: "projects/okta-lab/okta-04.webp", caption: "The Okta Admin Console before setup: no users, groups or apps" },
      { src: "projects/okta-lab/okta-05.webp", caption: "Onboarding John Doe with an admin-set password" },
      { src: "projects/okta-lab/okta-06.webp", caption: "John Doe active in the directory" },
      { src: "projects/okta-lab/okta-07.webp", caption: "Okta Verify verification options: TOTP, push notification and FastPass" },
      { src: "projects/okta-lab/okta-08.webp", caption: "Number challenge required for all push challenges" },
      { src: "projects/okta-lab/okta-09.webp", caption: "Enrollment policy for everyone: Okta Verify required, no grace period" },
      { src: "projects/okta-lab/okta-10.webp", caption: "Password required too, then Update policy" },
      { src: "projects/okta-lab/okta-11.webp", caption: "Sign-on policy: a password plus a second factor, re-authentication every 12 hours" },
      { src: "projects/okta-lab/okta-12.webp", caption: "First sign-in: Okta requires John to set up Okta Verify" },
      { src: "projects/okta-lab/okta-13.webp", caption: "Every sign-in after that asks for a second factor" },
    ],
    tags: ["Okta", "Okta Verify", "MFA", "sign-on policies"],
  },
  {
    name: "Keycloak SSO & MFA Lab",
    slug: "keycloak-sso-lab",          // its own page: /projects/keycloak-sso-lab
    type: "lab",
    year: "2026",
    status: "complete",
    summary:
      "An identity provider running on Linux: Keycloak in Docker on an Ubuntu VM, with its own company realm, enforced multi-factor authentication, and single sign-on into a web app (Grafana) over OpenID Connect.",
    points: [
      "Built an Ubuntu 24.04 virtual machine in VMware Workstation",
      "Diagnosed why the VM had no network (no IP address, no route), then fixed it by switching the adapter to bridged networking and confirmed it with ping",
      "Installed Docker and ran Keycloak 26.8.2 as a container",
      "Created a separate my-company realm, keeping company users apart from the admin realm",
      "Onboarded a test user, jdoe, with a permanent password",
      "Enforced MFA by making Configure OTP a default required action for the realm",
      "Enrolled the user's TOTP authenticator with Microsoft Authenticator and confirmed the device was registered",
      "Registered Grafana as a confidential OIDC client in the realm, with an exact redirect URI and web origin",
      "Troubleshot the setup: caught the client being created in the admin (master) realm and rebuilt it in my-company, and fixed a redirect URI entered in the wrong field with a typo that would have blocked login",
      "Diagnosed a corrupted client secret (hidden terminal paste characters), checked it safely by masking it, and retrieved it with Keycloak's admin CLI (after authenticating the CLI) instead of copying it by hand",
      "Regenerated the client secret after it was exposed in a screenshot, and enabled clipboard sharing between Windows and the VM with open-vm-tools",
      "Ran Grafana in Docker and connected it to Keycloak with OpenID Connect",
      "Signed in to Grafana as jdoe through Keycloak (password plus TOTP); Grafana created the account from the identity Keycloak sent, with no Grafana password",
    ],
    next: "Covers the core of an IAM analyst's work: a central identity provider, enforced MFA and single sign-on into an application.",
    gallery: [
      { src: "projects/keycloak-lab/sso-01.webp", caption: "Single sign-on: Grafana's profile for jdoe, synced from Keycloak over OpenID Connect" },
      { src: "projects/keycloak-lab/sso-02.webp", caption: "Signed in to Grafana through Keycloak, with no Grafana password" },
      { src: "projects/keycloak-lab/01.webp", caption: "MFA set up: jdoe has a password and a registered authenticator app" },
      { src: "projects/keycloak-lab/02.webp", caption: "Network fixed: the VM reaches the internet after switching to bridged networking" },
      { src: "projects/keycloak-lab/03.webp", caption: "Keycloak 26.8.2 running in Docker, listening on port 8080" },
      { src: "projects/keycloak-lab/04.webp", caption: "A separate my-company realm alongside the admin realm" },
      { src: "projects/keycloak-lab/05.webp", caption: "Onboarding the test user jdoe in my-company" },
      { src: "projects/keycloak-lab/06.webp", caption: "A permanent password set for jdoe" },
      { src: "projects/keycloak-lab/07.webp", caption: "Configure OTP enabled as a default required action: MFA enforced" },
      { src: "projects/keycloak-lab/sso-04.webp", caption: "Grafana registered as a confidential OIDC client using the standard flow" },
      { src: "projects/keycloak-lab/sso-03.webp", caption: "An exact redirect URI and web origin for Grafana" },
      { src: "projects/keycloak-lab/sso-05.webp", caption: "Troubleshooting: authenticating Keycloak's admin CLI and checking the client secret without revealing it" },
    ],
    tags: ["Keycloak", "SSO", "OIDC", "MFA", "Docker"],
  },
  {
    name: "Active Directory Home Lab",
    slug: "active-directory-lab",          // its own page: /projects/active-directory-lab
    type: "lab",
    year: "2026",
    status: "complete",
    summary:
      "A small company network on my laptop: a Windows Server 2022 domain controller running my own domain, lab.ammakwarteng.com, with departments, employees and group-based access.",
    points: [
      "Installed Windows Server 2022 in VMware Workstation and promoted it to a domain controller (AD DS and DNS) for lab.ammakwarteng.com",
      "Gave the server a static IP, then diagnosed a VMware NAT gateway misconfiguration (192.168.168.0 instead of .2) that blocked all traffic, and confirmed the fix with ping",
      "Built an OU structure for IT, HR, Finance and Sales",
      "Onboarded four users, each required to change their password at first logon",
      "Created a security group per department and verified every membership with PowerShell (Get-ADGroupMember)",
      "Set domain password rules with Group Policy: 12-character minimum, complexity, 90-day maximum age and 24-password history",
      "Added account lockout after 5 failed attempts (30-minute lockout) and confirmed it by locking a test account",
      "Resolved the locked-out user like a help desk ticket: unlocked the account and reset the password with a forced change at next logon",
      "Offboarded a leaver: disabled the account, removed group access, recorded the leave date and moved it to a _Disabled Users OU, then verified it with PowerShell",
    ],
    next: "Covers the full joiner, mover, leaver identity lifecycle on a working domain.",
    gallery: [
      { src: "projects/ad-lab/01.webp", caption: "DC01 promoted to a domain controller for lab.ammakwarteng.com (an isolated evaluation VM, so updates are off on purpose)" },
      { src: "projects/ad-lab/02.webp", caption: "Network fixed: replies from the gateway and the internet" },
      { src: "projects/ad-lab/03.webp", caption: "Departments as organizational units under _Company" },
      { src: "projects/ad-lab/04.webp", caption: "Onboarding a user who must change their password at first logon" },
      { src: "projects/ad-lab/05.webp", caption: "All four users and their department groups" },
      { src: "projects/ad-lab/06.webp", caption: "Group-based access: Kofi Asante in Finance-Staff" },
      { src: "projects/ad-lab/07.webp", caption: "Every group membership verified with PowerShell" },
      { src: "projects/ad-lab/08.webp", caption: "Password policy in Group Policy: 12 characters, 90 days, 24 remembered" },
      { src: "projects/ad-lab/09.webp", caption: "Account lockout policy: 5 attempts, 30 minutes" },
      { src: "projects/ad-lab/10.webp", caption: "Policy applied and confirmed with PowerShell" },
      { src: "projects/ad-lab/11.webp", caption: "Lockout tested: Abena Owusu locked after repeated wrong passwords" },
      { src: "projects/ad-lab/12.webp", caption: "Help desk fix: reset the password and unlock the account" },
      { src: "projects/ad-lab/13.webp", caption: "Confirmed: no accounts locked out" },
      { src: "projects/ad-lab/14.webp", caption: "Offboarding: the leaver's account disabled" },
      { src: "projects/ad-lab/15.webp", caption: "Leaver verified: disabled, no group access, moved to _Disabled Users" },
    ],
    tags: ["Active Directory", "Windows Server 2022", "Group Policy", "PowerShell"],
  },
];

// Skills: 4 groups, 5 skills each (Amma's choice, to keep it short). Only skills she has used
// (a project, lab, certification or job); things still being learned stay in the roadmap.
export const skills = [
  { group: "Identity & Access", items: ["Active Directory", "Okta", "Keycloak", "MFA and SSO", "RBAC and least privilege"] },
  { group: "Audit & Governance", items: ["ISO/IEC 27001", "control testing", "access reviews", "risk assessment", "audit reporting"] },
  { group: "Systems & Cloud", items: ["Windows Server", "Linux", "PowerShell", "Microsoft Azure", "Docker"] },
  { group: "Web & Design", items: ["HTML and CSS", "React", "GSAP", "DNS and HTTPS", "UX/UI"] },
];
