/**
 * CustomerTopbar
 * ---------------------------------------------------------------------------
 * Slim header bar for the customer portal: mobile menu toggle, page title,
 * dark-mode toggle, user avatar, and logout. A stripped-down version of the
 * employee Topbar — no search/command palette, no notifications bell, no
 * presentation-mode toggle, since those are employee/manager tools.
 *
 * Used by: src/components/layout/CustomerLayout.jsx — rendered at the top of
 * every customer-portal page.
 */
import { FiSun, FiMoon, FiMenu, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useUI } from '../../context/UIContext';
import { initials } from '../../utils/format';

export default function CustomerTopbar({ title }) {
  const { user, logout } = useAuth();
  const { settings, toggleTheme } = useTheme();
  const { toggleMobileSidebar } = useUI();

  return (
    <header className="app-topbar navbar bg-body-tertiary border-bottom">
      {/* Hamburger menu button, only visible on small screens (mobile-only class) */}
      <button className="btn btn-ghost btn-icon mobile-only" onClick={toggleMobileSidebar} aria-label="Open menu">
        <FiMenu size={20} />
      </button>
      {title && <h1 className="topbar-title">{title}</h1>}
      {/* marginLeft: auto pushes these actions to the far right of the bar */}
      <div className="topbar-actions" style={{ marginLeft: 'auto' }}>
        {/* Icon swaps based on current theme: show sun (switch to light) when dark, moon otherwise */}
        <button className="btn btn-ghost btn-icon" onClick={toggleTheme} aria-label="Toggle dark mode">
          {settings.theme === 'dark' ? <FiSun size={19} /> : <FiMoon size={19} />}
        </button>
        {/* Avatar background uses the user's assigned color; initials() derives e.g. "AS" from their name, falls back to 'G' for Guest */}
        <span className="avatar" style={{ background: user?.avatarColor }}>{initials(user?.name || 'G')}</span>
        <button className="btn btn-ghost btn-icon" onClick={logout} aria-label="Log out">
          <FiLogOut size={18} />
        </button>
      </div>
    </header>
  );
}
