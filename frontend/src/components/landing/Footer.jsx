import { FiZap } from 'react-icons/fi';

/**
 * Footer
 * --------
 * WHAT: Renders the landing page's site footer — brand mark, quick links
 * grouped by category (Product/Company/Get started), and a copyright line.
 *
 * WHY: Standard marketing page footer for navigation and legitimacy/branding.
 *
 * WHERE USED: src/pages/LandingPage.jsx, rendered as `<Footer />`.
 */
export default function Footer() {
  return (
    <footer className="public-footer">
      <div className="container footer-grid">
        <div>
          <div className="public-brand">
            <span className="sidebar-brand-mark" style={{ width: 32, height: 32 }}><FiZap size={15} /></span>
            <strong>SmartPark </strong>
          </div>
          <p>Intelligent digital twin for mall parking management.</p>
        </div>
        <div>
          <h4>Product</h4>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#faq">FAQ</a>
        </div>
        <div>
          <h4>Company</h4>
          {/* No "Contact" link here — ContactSection was removed from the
              landing page (a "get in touch" form with no real backend
              behind it), so #contact no longer exists as an anchor target. */}
          <a href="#why-us">Why SmartPark</a>
        </div>
        <div>
          <h4>Get started</h4>
          {/* All three link to the same HeroLoginPanel (id="hero-login") —
              there's no separate "/login" route anymore, signing in happens
              right on this page. Kept as three separate links since each
              one speaks to a different visitor persona, even though they
              land in the same place. */}
          <a href="#hero-login">Employee login</a>
          <a href="#hero-login">Manager login</a>
          <a href="#hero-login">Customer portal</a>
        </div>
      </div>
      <div className="container footer-bottom">
        {/* Copyright year computed dynamically so it never goes stale */}
        <span>© {new Date().getFullYear()} Smartpark. Built for demonstration purposes.</span>
      </div>
    </footer>
  );
}
