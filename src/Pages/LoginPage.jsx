import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiZap, FiUser, FiLock, FiArrowRight, FiBriefcase, FiShield, FiShoppingBag } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const ROLE_TABS = [
  { id: 'employee', label: 'Employee', icon: FiBriefcase, hint: 'rahul / rahul1234 or priya / priya1234' },
  { id: 'manager', label: 'Manager', icon: FiShield, hint: 'manager / manager123' },
  { id: 'customer', label: 'Customer', icon: FiShoppingBag, hint: 'customer / customer123' },
];

export default function LoginPage() {
  const [role, setRole] = useState('employee');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginAsGuestCustomer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const activeTab = ROLE_TABS.find((t) => t.id === role);

  function redirectAfterLogin(loggedRole) {
    const from = location.state?.from?.pathname;
    if (from) return navigate(from, { replace: true });
    const destination =
      loggedRole === 'customer' ? '/customer/overview' : loggedRole === 'manager' ? '/app/analytics' : '/app/dashboard';
    navigate(destination, { replace: true });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const result = login(username, password, role);
      setLoading(false);
      if (!result.success) {
        setError(result.message);
        return;
      }
      redirectAfterLogin(role);
    }, 500);
  }

  function handleGuest() {
    loginAsGuestCustomer();
    navigate('/customer/overview', { replace: true });
  }

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <span className="auth-blob auth-blob-1" />
        <span className="auth-blob auth-blob-2" />
        <span className="auth-blob auth-blob-3" />
      </div>

      <motion.div
        className="auth-card glass"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <a href="/" className="auth-brand">
          <span className="sidebar-brand-mark"><FiZap size={18} /></span>
          <strong>SmartPark AI</strong>
        </a>
        <h1>Welcome back</h1>
        <p className="auth-subtitle">Sign in to manage mall parking, or explore as a customer.</p>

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

        <AnimatePresence mode="wait">
          <motion.div
            key={role}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
          >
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

              {error && <p className="auth-error" role="alert">{error}</p>}

              <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
                {loading ? 'Signing in…' : <>Sign in as {activeTab.label} <FiArrowRight size={16} /></>}
              </button>

              {role === 'customer' && (
                <button type="button" className="btn btn-ghost btn-block" onClick={handleGuest}>
                  Continue as guest customer
                </button>
              )}

              <p className="auth-demo-hint">Demo credentials: <code>{activeTab.hint}</code></p>
            </form>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
