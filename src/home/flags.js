// The homepage experiment (December 2026): set to false to bring back the previous homepage
// hero and menu exactly as they were (Header.jsx + HeroDaylight.jsx are untouched).
export const HOME_V2 = true;

// "Being redesigned" holding page (Amma, December 2026): while true, every page shows the
// notice instead of the site (only /owner still opens, so she can sign in). Set to false to bring
// the site back. A local preview shows the portfolio behind it (npm run dev, or
// npm run preview:portfolio); the public build never sets VITE_PREVIEW, so ammakwarteng.com keeps the notice.
export const REDESIGN_NOTICE = false;   // off (Amma, December 2026); was: !import.meta.env.DEV && import.meta.env.VITE_PREVIEW !== "1"
