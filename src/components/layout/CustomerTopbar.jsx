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
    <header className="app-topbar glass">
      <button className="btn btn-ghost btn-icon mobile-only" onClick={toggleMobileSidebar} aria-label="Open menu">
        <FiMenu size={20} />
      </button>
      {title && <h1 className="topbar-title">{title}</h1>}
      <div className="topbar-actions" style={{ marginLeft: 'auto' }}>
        <button className="btn btn-ghost btn-icon" onClick={toggleTheme} aria-label="Toggle dark mode">
          {settings.theme === 'dark' ? <FiSun size={19} /> : <FiMoon size={19} />}
        </button>
        <span className="avatar" style={{ background: user?.avatarColor }}>{initials(user?.name || 'G')}</span>
        <button className="btn btn-ghost btn-icon" onClick={logout} aria-label="Log out">
          <FiLogOut size={18} />
        </button>
      </div>
    </header>
  );
}
