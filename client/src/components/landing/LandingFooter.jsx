import { Link } from 'react-router-dom';
import LinqoraLogo from './LinqoraLogo';

export default function LandingFooter() {
  const scrollTo = (event, selector) => {
    event.preventDefault();
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="lq-footer">
      <div className="lq-container">
        <div className="lq-footer-inner">
          <div>
            <LinqoraLogo />
            <p className="lq-mock-sub" style={{ marginTop: 10 }}>
              Everything you save. Connected.
            </p>
          </div>

          <nav className="lq-footer-links" aria-label="Footer navigation">
            <a href="#features" onClick={(e) => scrollTo(e, '#features')}>
              Features
            </a>
            <a href="#how-it-works" onClick={(e) => scrollTo(e, '#how-it-works')}>
              How It Works
            </a>
            <Link to="/login">Sign In</Link>
            <Link to="/login">Get Started</Link>
          </nav>
        </div>

        <div className="lq-footer-copy">
          <span>&copy; {new Date().getFullYear()} Linqora. Personal Knowledge Library.</span>
          <span>Save Anything. Connect Ideas. Remember Everything.</span>
        </div>
      </div>
    </footer>
  );
}
