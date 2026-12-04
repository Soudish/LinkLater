import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import LinqoraLogo from './LinqoraLogo';
import ThemeToggle from '../ThemeToggle';
import { LINQORA_EASE } from './motionPresets';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#why-linqora', label: 'Why Linqora' },
];

export default function LandingNavbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const isPast = latest > 24;
    if (isPast !== scrolled) {
      setScrolled(isPast);
    }
  });

  const handleAnchorClick = (event, href) => {
    event.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <motion.header
        className={`lq-navbar ${scrolled ? 'scrolled' : ''}`}
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: LINQORA_EASE }}
      >
        <div className="lq-container lq-navbar-inner">
          <a
            href="#top"
            onClick={(e) => handleAnchorClick(e, '#top')}
            aria-label="Linqora Home"
          >
            <LinqoraLogo />
          </a>

          <nav className="lq-nav-links" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="lq-nav-link"
                onClick={(e) => handleAnchorClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="lq-nav-actions">
            <ThemeToggle />
            <Link to="/login" className="lq-btn lq-btn-ghost">
              Sign In
            </Link>
            <motion.div
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: LINQORA_EASE }}
            >
              <Link to="/login" className="lq-btn lq-btn-primary">
                Get Started
              </Link>
            </motion.div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ThemeToggle className="mobile-only" />
            <button
              type="button"
              className="lq-mobile-toggle"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </motion.header>

      {mobileOpen && (
        <motion.div
          className="lq-mobile-drawer"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: LINQORA_EASE }}
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="lq-nav-link"
              onClick={(e) => handleAnchorClick(e, link.href)}
            >
              {link.label}
            </a>
          ))}
          <div className="lq-mobile-drawer-actions">
            <Link
              to="/login"
              className="lq-btn lq-btn-secondary"
              onClick={() => setMobileOpen(false)}
            >
              Sign In
            </Link>
            <Link
              to="/login"
              className="lq-btn lq-btn-primary"
              onClick={() => setMobileOpen(false)}
            >
              Get Started
            </Link>
          </div>
        </motion.div>
      )}
    </>
  );
}
