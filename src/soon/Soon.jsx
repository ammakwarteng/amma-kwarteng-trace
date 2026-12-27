import { useLayoutEffect } from "react";

// The temporary coming-soon page (flags.js: REDESIGN_NOTICE): Amma's own design (December 2026),
// "The_Identity_Archive_Coming_Soon.html", served unchanged from public/coming-soon/ (its fonts and paper
// texture moved out of the file into the same folder). It is shown full screen in a frame so the site's
// own styles can't touch it. The earlier coming-soon versions are in the git history.
export default function Soon() {
  useLayoutEffect(() => {
    document.title = "The Identity Archive — Coming Soon";
    document.documentElement.style.background = "#100f10";
  }, []);
  return (
    <iframe
      src={`${import.meta.env.BASE_URL}coming-soon/index.html`}
      title="The Identity Archive — Coming Soon"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, display: "block", background: "#100f10" }}
    />
  );
}
