/**
 * HeroLoginPanel
 * ---------------------------------------------------------------------------
 * WHAT: The actual sign-in UI (role tabs + username/password form + guest
 * shortcut), rendered directly inside the landing page's Hero section in
 * place of the old decorative ParkingIllustration graphic. This replaces the
 * previous approach of a separate "/login" route/page entirely — there is no
 * more dedicated login page in this app; signing in happens right here, on
 * the home page.
 *
 * WHY: The team wanted signing in to feel like part of the main page instead
 * of a separate destination you get sent to.
 *
 * Contains the exact same logic the old pages/LoginPage.jsx had (role
 * switching, AuthContext.login()/loginAsGuestCustomer(), redirect-after-login,
 * the guest-only Customer tab) — only the surrounding page chrome (the
 * full-viewport .auth-page background + blobs) was dropped, since this panel
 * now lives inside the Hero's own background/section instead of being a
 * standalone page.
 *
 * WHERE USED: components/landing/Hero.jsx, rendered as `<HeroLoginPanel />`
 * in the hero-grid's right-hand column (where ParkingIllustration used to be).
 *
 * WHO REDIRECTS HERE NOW: components/layout/ProtectedRoute.jsx sends any
 * unauthenticated visitor hitting a protected URL back to "/" (with
 * `state: { from: location }`) instead of "/login" — `redirectAfterLogin`
 * below reads that same `location.state.from` to send them back to where
 * they were headed once they actually sign in.
 */
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiLock, FiArrowRight, FiBriefcase, FiShield, FiShoppingBag } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

// Static config for the three role tabs: which icon to show, the label, and
// a demo-credentials hint string shown under the form for convenience.
const ROLE_TABS = [
  { id: 'employee', label: 'Employee', icon: FiBriefcase, hint: 'rahul / rahul1234 or priya / priya1234' },
  { id: 'manager', label: 'Manager', icon: FiShield, hint: 'manager / manager123' },
  // Customer has no credentials hint — the customer tab is guest-only, there's
  // no username/password to demo (see the role === 'customer' branch below).
  { id: 'customer', label: 'Customer', icon: FiShoppingBag },
];

export default function HeroLoginPanel() {
  // Which role tab is selected; determines which credentials are checked and
  // which hint text is shown. Defaults to 'customer' since most first-time
  // visitors on the home page are customers, not staff.
  const [role, setRole] = useState('customer');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); // holds a login failure message, shown as an alert under the form
  const [loading, setLoading] = useState(false); // true while the fake network delay (setTimeout) is running
  // login() validates credentials against the seeded users and stores the session in AuthContext (+ localStorage).
  // loginAsGuestCustomer() skips credentials entirely and logs in as the demo customer account.
  const { login, loginAsGuestCustomer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // used to read where ProtectedRoute redirected the user from, if any

  // Look up the full tab config (icon/label/hint) for whichever role is currently selected.
  const activeTab = ROLE_TABS.find((t) => t.id === role);

  // Decides where to send the user after a successful login: back to the page they originally
  // tried to visit (if ProtectedRoute bounced them here), otherwise to their role's default landing page.
  function redirectAfterLogin(loggedRole) {
    const from = location.state?.from?.pathname;
    if (from) return navigate(from, { replace: true });
    const destination =
      loggedRole === 'customer' ? '/customer/overview' : loggedRole === 'manager' ? '/app/analytics' : '/app/dashboard';
    navigate(destination, { replace: true });
  }

  // Form submit handler for the sign-in form. login() now tries the real
  // backend first and falls back to the local demo accounts (see
  // AuthContext.jsx) — either way it's async, so this awaits it instead of
  // the old setTimeout-only simulation. A short minimum delay is still kept
  // so the "Signing in..." loading state doesn't just flicker when the local
  // fallback resolves instantly.
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const [result] = await Promise.all([
      login(username, password, role),
      new Promise((resolve) => setTimeout(resolve, 400)),
    ]);
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    redirectAfterLogin(role);
  }

  // "Continue as guest customer" button handler — bypasses the form entirely and logs in as the
  // seeded demo customer account, then jumps straight to the customer overview page.
  function handleGuest() {
    loginAsGuestCustomer();
    navigate('/customer/overview', { replace: true });
  }

  return (
    // id="hero-login" is the scroll target for every "Log in" / "Explore
    // Dashboard" button across the app (PublicNavbar, Footer, this same
    // Hero's own CTA) now that there's no separate route to navigate to.
    <motion.div
      id="hero-login"
      className="auth-card glass"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="auth-card-title">Welcome back</h2>
      <p className="auth-subtitle">Sign in to manage mall parking, or explore as a customer.</p>

      {/* Role picker tabs — switching role also clears any previous error message */}
      <div className="auth-tabs" role="tablist">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={role === tab.id}
            className={`auth-tab${role === tab.id ? ' active' : ''}`}
            onClick={() => { setRole(tab.id); setError(''); }}
          >
            <tab.icon size={15} /> {tab.label}
          </button>
        ))}
      </div>

      {/* key={role} forces framer-motion to replay the enter/exit animation whenever the role tab changes.
          className="auth-role-content" gives this a fixed min-height (see auth.css) sized to match the
          taller Employee/Manager form, and vertically centers whatever's inside it — so the shorter
          guest-only Customer content doesn't leave the card shorter/jumping in size when you switch tabs. */}
      <AnimatePresence mode="wait">
        <motion.div
          key={role}
          className="auth-role-content"
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.2 }}
        >
          {/* CUSTOMER TAB: guest-only. Reuses the exact same .auth-form spacing
              as the sign-in form below so switching tabs feels like a
              continuation of the same card, not a different UI dropped in. */}
          {role === 'customer' ? (
            <div className="auth-form">
              <p className="auth-guest-copy">
                No account needed — jump straight into the customer view and explore live
                availability, pricing, and Find My Car.
              </p>
              <button type="button" className="btn btn-primary btn-block" onClick={handleGuest}>
                Continue as guest customer <FiArrowRight size={16} />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              <label className="auth-field">
                <FiUser size={16} />
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  autoComplete="username"
                  required
                />
              </label>
              <label className="auth-field">
                <FiLock size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete="current-password"
                  required
                />
              </label>

              {/* Only rendered when a login attempt failed (see handleSubmit) */}
              {error && <p className="auth-error" role="alert">{error}</p>}

              <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
                {loading ? 'Signing in…' : <>Sign in as {activeTab.label} <FiArrowRight size={16} /></>}
              </button>

              <p className="auth-demo-hint">Demo credentials: <code>{activeTab.hint}</code></p>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
