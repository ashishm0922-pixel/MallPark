/**
 * PublicNavbar
 * ---------------------------------------------------------------------------
 * Sticky top navigation bar for the public-facing marketing site (before
 * login). Shows anchor links to sections of the landing page, plus
 * "Log in" / "Explore Dashboard" buttons that smooth-scroll down to the
 * HeroLoginPanel further down this same page (id="hero-login") — there is
 * no separate "/login" route to navigate to anymore. Adds a
 * background/shadow style once the page is scrolled, and collapses into a
 * hamburger menu on mobile.
 *
 * Used by: src/pages/LandingPage.jsx — rendered at the very top, above the
 * Hero and other marketing sections.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiZap, FiMenu, FiX } from 'react-icons/fi';

// PublicNavbar only ever renders on LandingPage (see WHERE USED above), so
// it's safe to scroll straight to the login panel by id rather than
// navigating anywhere — there's no separate "/login" route to route to.
function scrollToLogin() {
  document.getElementById('hero-login')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Anchor links to in-page sections of the landing page (ids like #features
// are defined by the corresponding LandingPage section components).
const LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Why Us', href: '#why-us' },
  { label: 'FAQ', href: '#faq' },
  // No "Contact" link — ContactSection was removed from the landing page
  // (it was a "get in touch" form with no real backend), so #contact no
  // longer exists as an anchor target.
];

export default function PublicNavbar() {
  // Tracks whether the page has been scrolled past a small threshold, to
  // switch the navbar to its "scrolled" (opaque/shadowed) visual style.
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Listen to window scroll for the whole lifetime of this component, and
  // clean up the listener on unmount to avoid leaks.
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    // Framer Motion slides the whole bar down from off-screen (y: -80) into
    // place on mount, as a subtle entrance animation for the landing page.
    <motion.header
      className={`public-navbar navbar navbar-expand-lg${scrolled ? ' scrolled bg-body shadow-sm' : ''}`}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="container public-navbar-inner">
        <Link to="/" className="public-brand">
          <span className="sidebar-brand-mark" style={{ width: 34, height: 34 }}>
            <FiZap size={16} />
          </span>
          <strong>Smartpark</strong>
        </Link>

        {/* hide-sm: these desktop nav links/actions are hidden on small screens via CSS,
            replaced by the hamburger menu + slide-down panel below */}
        <nav className="public-nav-links hide-sm">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </nav>

        <div className="public-nav-actions hide-sm">
          {/* Both buttons scroll down to the same HeroLoginPanel — there's no
              separate signup flow in this demo, "Explore Dashboard" is just a
              more inviting CTA label for the exact same destination */}
          <button className="btn btn-ghost btn-sm" onClick={scrollToLogin}>Log in</button>
        </div>

        {/* mobile-only: hamburger toggle, hidden on desktop via CSS; icon swaps between menu/close */}
        <button className="btn btn-ghost btn-icon mobile-only" onClick={() => setMobileOpen((o) => !o)} aria-label="Toggle menu">
          {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown panel with the same links, only rendered when toggled open */}
      {mobileOpen && (
        <div className="public-nav-mobile container">
          {LINKS.map((l) => (
            // Close the menu after tapping a link so it doesn't stay open after navigating to a section
            <a key={l.href} href={l.href} onClick={() => setMobileOpen(false)}>{l.label}</a>
          ))}
          <button className="btn btn-primary btn-block" onClick={() => { setMobileOpen(false); scrollToLogin(); }}>Explore Dashboard</button>
        </div>
      )}
    </motion.header>
  );
}
