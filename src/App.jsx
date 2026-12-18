import Header from "./components/Header.jsx";
import Loader from "./components/loader/Loader.jsx";
import HeroDaylight from "./components/daylight/HeroDaylight.jsx";
import Wide from "./components/wide/Wide.jsx";

// The front page: TRACE, then About, Projects and Contact, each running the full width of the
// screen (Wide.jsx). Skills, certifications, community and resume have their own pages.
// The collapsible big-title layout (Trail) is kept in the code and the git history.
export default function App() {
  return (
    <>
      <Loader />
      <a className="skip-link" href="#about">Skip to content</a>
      <main>
        <div style={{ position: "relative" }}>
          <Header />
          <HeroDaylight />
        </div>
        <Wide />
      </main>
      <footer className="site-footer mono">
        <span>© {new Date().getFullYear()} Amma Kwarteng</span>
      </footer>
    </>
  );
}
