/**
 * Topbar
 * ---------------------------------------------------------------------------
 * Header bar for the employee/manager app shell. Combines several pieces:
 *   - mobile hamburger toggle + page title
 *   - a search bar that actually opens the global CommandPalette (Ctrl+K)
 *     rather than searching inline
 *   - a "Start/Stop Demo" button that toggles SimulationContext's
 *     presentation mode (used for live hackathon demos)
 *   - dark mode toggle
 *   - a notifications bell with a dropdown popover of recent notifications
 *   - a profile menu popover with Settings/Logout
 * Both popovers are closed automatically when the user clicks outside them.
 *
 * Used by: src/components/layout/AppLayout.jsx — rendered at the top of
 * every employee/manager page.
 */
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

// Formats an ISO timestamp as a short relative string ("just now", "5m ago",
// "2h ago", "3d ago") for display next to each notification.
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

  // Independent open/closed state for the two dropdown popovers (notifications bell, profile menu)
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  // Refs to each popover's wrapper element, used below to detect "click outside" to auto-close them
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Global click listener that closes either popover if the click landed
  // outside its wrapper element — the standard "click outside to dismiss" pattern.
  useEffect(() => {
    function onClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className="app-topbar navbar bg-body-tertiary border-bottom">
      <button className="btn btn-ghost btn-icon mobile-only" onClick={toggleMobileSidebar} aria-label="Open menu">
        <FiMenu size={20} />
      </button>

      {title && <h1 className="topbar-title">{title}</h1>}

      {/* This isn't a real text input — clicking it opens the global CommandPalette
          modal (Ctrl+K), which handles the actual searching */}
      <button className="topbar-search" onClick={openCommandPalette} aria-label="Search (Ctrl+K)">
        <FiSearch size={16} />
        <span>Search vehicles, slots, owners…</span>
        <kbd><FiCommand size={11} /> K</kbd>
      </button>

      <div className="topbar-actions">
        {/* Presentation/demo mode toggle: button color and icon/label both flip
            based on whether SimulationContext's presentationMode is currently on */}
        <button
          className={`btn btn-sm ${presentationMode ? 'btn-danger' : 'btn-secondary'}`}
          onClick={togglePresentation}
          title="Toggle presentation / demo mode"
        >
          {presentationMode ? <FiSquare size={14} /> : <FiPlay size={14} />}
          <span className="hide-sm">{presentationMode ? 'Stop Demo' : 'Start Demo'}</span>
        </button>

        {/* Icon swaps based on the active theme: sun icon offers to switch to light, moon to dark */}
        <button className="btn btn-ghost btn-icon" onClick={toggleTheme} aria-label="Toggle dark mode">
          {settings.theme === 'dark' ? <FiSun size={19} /> : <FiMoon size={19} />}
        </button>

        {/* ref used by the outside-click handler above to know this popover's bounds */}
        <div className="topbar-popover-anchor" ref={notifRef}>
          <button className="btn btn-ghost btn-icon" onClick={() => setNotifOpen((o) => !o)} aria-label="Notifications">
            <FiBell size={19} />
            {/* Badge only shows when there are unread notifications; caps the displayed count at "9+" */}
            {unreadCount > 0 && (
              <span className="notif-dot badge rounded-pill text-bg-danger position-absolute">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          {/* AnimatePresence lets the popover play its exit animation (fade/slide/scale out)
              before actually unmounting, instead of disappearing abruptly when notifOpen flips to false */}
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                className="topbar-popover dropdown-menu show shadow-lg border-0"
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
                  {/* Only show the 8 most recent notifications in this dropdown; "View all" below links to the full list */}
                  {notifications.slice(0, 8).map((n) => {
                    // Look up icon color/style config for this notification's type,
                    // falling back to the generic "system" style if type is unrecognized
                    const meta = NOTIFICATION_META[n.type] || NOTIFICATION_META.system;
                    return (
                      <button
                        key={n.id}
                        className="popover-item dropdown-item"
                        onClick={() => markRead(n.id)}
                        // Dim already-read notifications so unread ones stand out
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

        {/* ref used by the outside-click handler above to know this popover's bounds */}
        <div className="topbar-popover-anchor" ref={profileRef}>
          <button className="topbar-profile-btn" onClick={() => setProfileOpen((o) => !o)}>
            {/* Avatar background falls back to a default blue if the user has no assigned color */}
            <span className="avatar" style={{ background: user?.avatarColor || '#3B82F6' }}>{initials(user?.name || 'U')}</span>
            <span className="hide-sm profile-meta">
              <strong>{user?.name}</strong>
              <small style={{ textTransform: 'capitalize' }}>{user?.role}</small>
            </span>
            <FiChevronDown size={14} className="hide-sm" />
          </button>
          {/* Same enter/exit animation pattern as the notifications popover above */}
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                className="topbar-popover dropdown-menu show shadow-lg border-0"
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
