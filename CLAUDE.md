# TRACE: notes for working on this site

Amma's standing preferences. Follow them for every change, including new pages and features.

## Look
- **All text is full white (#fff).** No grey, dimmed or faded writing anywhere: labels, hints,
  captions, notes, buttons, dates, everything. `--white-dim` and `--white-faint` resolve to white
  (see the end of `src/components/daylight/daylight.css`). Use `var(--white)` for text. Only fine
  lines and borders may stay subtle (`var(--line)`).
- Exception (December 2026, Amma's choice): on the homepage interior, the second, lighter line of each section
  heading ("in practice.", "Always learning.", "access?", "together.", "becoming.") is dusty rose #D3A4B0, with a
  soft dusty rose ambient light behind the headings.
- Black-and-white editorial style: fine lines, mono labels, crosshair/targeting marks, restrained
  transitions. Green (`--secure`) is only for granted/verified and the roadmap's "you are here"
  marker (a slow green flash once the scroll line reaches it); red (`--threat`) is only for denied.
  No glow, neon, colourful cards, dashboards or game-like UI.
- Proper sentence case for sentences and messages; lowercase is fine for short labels.
- Canadian spelling (colour, centre, organization).
- Support phone and laptop layouts and `prefers-reduced-motion`.

## Process
- Show a preview (screenshots or a video) before anything goes live. Deploy only when Amma says
  "deploy". Deploying = fast-forward `main` (GitHub Actions publishes to ammakwarteng.com).
- Don't add scenes, text, features or decorative elements she hasn't asked for; ask first.
- Don't mark a certification as earned unless she confirms she passed it.
- Never commit the resume PDF or its access code. The email stays obfuscated.

- Coming soon page: `REDESIGN_NOTICE` in `src/flags.js` (true = every page shows the notice; /owner still
  opens). Set it to false to bring the portfolio back.
- Homepage (December 2026, Amma's choice): ammakwarteng.com/ shows the inward redesign prototype
  (source: `prototypes/inward` on the `inward-prototype` branch, built into `public/preview/inward/`; `vite.config.js` copies it over the homepage).
  The other pages still follow `REDESIGN_NOTICE`.

## Career roadmap
- Removed from the site (December 2026, Amma's choice): no homepage section or menu link, and `/roadmap/<stage>`
  and `/owner` show "not found". The code stays in `src/roadmap/` and the data in Supabase, to bring back if asked.
- Pages were: `/roadmap/<stage>` and the owner sign-in at `/owner` (`src/roadmap/`).
- Data lives in Supabase (`supabase/schema.sql`): public read; owner-only, MFA-required writes,
  and only while a stage is unlocked, all enforced by row level security. Only the publishable
  key belongs in the code; never the secret/service_role key or any password.

## Letter case (one rule everywhere)
- Big titles (TRACE, section titles, roadmap page titles): UPPERCASE.
- Headings and names (projects, skill groups, roadmap stages, milestones, communities, menu): Title Case,
  with small joining words lowercase and acronyms kept (Help Desk, IAM Analyst, Systems & Tools,
  Access Requests and Approvals, Active Directory Home Lab).
- Sentences: Sentence case.
- Everything in the label style (`.mono` / `--font-mono`: labels, tags, buttons, hints, statuses, captions,
  notes, footer, intro storyline): UPPERCASE. Fonts (December 2026, Amma's choice): Space Grotesk for headings, Build. Break. Learn.
  and text; Space Mono for labels; the TRACE wordmark keeps Inter Tight (`--font-trace`). The Moniqa/Geist
  type change is saved at commit `ff03b2a`.
- Your name is written "Amma Kwarteng" everywhere it appears (footer). The top of each page shows only
  the crosshair mark, no name (Amma's choice). Only email addresses stay lowercase.

## Original design (saved)
- Amma's original full design is commit `944749c` (live until December 2026): About with the identity
  drawing and intro, Projects, Skills, Certifications, Community, Resume and Contact, in the original fonts.
- Restored onto the working branch in December 2026 (Amma's choice); the redesigns after it stay in
  the git history (last one: `ff03b2a`).
- Checkpoint before the narrative redesign (December 2026): commit `ab26f86` (hero, typographic
  PROJECTS/RESUME scroll, /projects page).
- The narrative/cubes homepage experiments are saved at commit `334c66b` (not in use).
