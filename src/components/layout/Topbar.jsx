import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiSearch, FiBell, FiSun, FiMoon, FiMenu, FiCommand, FiLogOut, FiChevronDown, FiPlay, FiSquare,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useUI } from '../../context/UIContext';
import { useNotifications } from '../../context/NotificationContext';
import { useSimulation } from '../../context/SimulationContext';
import { NOTIFICATION_META } from '../../data/notificationsSeed';
import { initials } from '../../utils/format';

function timeAgo(iso) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function Topbar({ title }) {
  const { user, logout } = useAuth();
  const { settings, toggleTheme } = useTheme();
  const { toggleMobileSidebar, openCommandPalette } = useUI();
  const { notifications, unreadCount, markAllRead, markRead } = useNotifications();
  const { presentationMode, togglePresentation } = useSimulation();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className="app-topbar glass">
      <button className="btn btn-ghost btn-icon mobile-only" onClick={toggleMobileSidebar} aria-label="Open menu">
        <FiMenu size={20} />
      </button>

      {title && <h1 className="topbar-title">{title}</h1>}

      <button className="topbar-search" onClick={openCommandPalette} aria-label="Search (Ctrl+K)">
        <FiSearch size={16} />
        <span>Search vehicles, slots, owners…</span>
        <kbd><FiCommand size={11} /> K</kbd>
      </button>

      <div className="topbar-actions">
        <button
          className={`btn btn-sm ${presentationMode ? 'btn-danger' : 'btn-secondary'}`}
          onClick={togglePresentation}
          title="Toggle presentation / demo mode"
        >
          {presentationMode ? <FiSquare size={14} /> : <FiPlay size={14} />}
          <span className="hide-sm">{presentationMode ? 'Stop Demo' : 'Start Demo'}</span>
        </button>

        <button className="btn btn-ghost btn-icon" onClick={toggleTheme} aria-label="Toggle dark mode">
          {settings.theme === 'dark' ? <FiSun size={19} /> : <FiMoon size={19} />}
        </button>

        <div className="topbar-popover-anchor" ref={notifRef}>
          <button className="btn btn-ghost btn-icon" onClick={() => setNotifOpen((o) => !o)} aria-label="Notifications">
            <FiBell size={19} />
            {unreadCount > 0 && <span className="notif-dot">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                className="topbar-popover glass surface-card"
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18 }}
              >
                <div className="popover-header">
                  <strong>Notifications</strong>
                  <button className="btn btn-ghost btn-sm" onClick={markAllRead}>Mark all read</button>
                </div>
                <div className="popover-list scrollbar-thin">
                  {notifications.slice(0, 8).map((n) => {
                    const meta = NOTIFICATION_META[n.type] || NOTIFICATION_META.system;
                    return (
                      <button
                        key={n.id}
                        className="popover-item"
                        onClick={() => markRead(n.id)}
                        style={{ opacity: n.read ? 0.6 : 1 }}
                      >
                        <span className="dot" style={{ background: meta.color }} />
                        <span className="popover-item-body">
                          <strong>{n.title}</strong>
                          <p>{n.message}</p>
                          <time>{timeAgo(n.timestamp)}</time>
                        </span>
                      </button>
                    );
                  })}
                  {!notifications.length && <p className="popover-empty">You're all caught up.</p>}
                </div>
                <button
                  className="btn btn-ghost btn-sm btn-block"
                  onClick={() => { setNotifOpen(false); navigate('/app/notifications'); }}
                >
                  View all notifications
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="topbar-popover-anchor" ref={profileRef}>
          <button className="topbar-profile-btn" onClick={() => setProfileOpen((o) => !o)}>
            <span className="avatar" style={{ background: user?.avatarColor || '#3B82F6' }}>{initials(user?.name || 'U')}</span>
            <span className="hide-sm profile-meta">
              <strong>{user?.name}</strong>
              <small style={{ textTransform: 'capitalize' }}>{user?.role}</small>
            </span>
            <FiChevronDown size={14} className="hide-sm" />
          </button>
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                className="topbar-popover glass surface-card"
                style={{ width: 220 }}
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18 }}
              >
                <button className="popover-item" onClick={() => { setProfileOpen(false); navigate('/app/settings'); }}>
                  <span className="popover-item-body"><strong>Settings</strong></span>
                </button>
                <button className="popover-item" onClick={logout}>
                  <FiLogOut size={16} />
                  <span className="popover-item-body"><strong>Log out</strong></span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
