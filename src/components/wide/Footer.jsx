import EmailLink from "../EmailLink.jsx";

// The front page footer: the email and the copyright (LinkedIn and GitHub are in the menu).
// Anything more waits until she says what she wants in it.
export default function Footer() {
  return (
    <footer id="contact" className="foot" aria-labelledby="h-contact">
      <h2 id="h-contact" className="visually-hidden">Contact</h2>
      <div className="foot__mail"><EmailLink variant="full" /></div>
      <p className="foot__copy mono">© {new Date().getFullYear()} Amma Kwarteng</p>
    </footer>
  );
}
