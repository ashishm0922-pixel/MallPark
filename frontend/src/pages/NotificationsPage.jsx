/**
 * NotificationsPage — rendered at "/app/notifications" (see App.jsx). No extra role guard beyond the
 * outer `allowedRoles={['employee', 'manager']}` on "/app", so both employees and managers can view it.
 *
 * Purpose: a full, filterable history of all in-app notifications (vehicle entries/exits, VIP arrivals,
 * EV events, capacity warnings, system messages) — the same notification stream that also drives the
 * toast pop-ups and the header's notification bell/badge elsewhere in the app.
 *
 * Key dependencies:
 *   - useNotifications() from NotificationContext.jsx — `notifications` is the live list (newest first,
 *     capped at 60 entries) fed by that context's notify() calls from all over the app (e.g. whenever
 *     ParkingContext assigns/exits a vehicle); `markAllRead`, `markRead`, `clearAll` mutate that list.
 *   - NOTIFICATION_META (data/notificationsSeed.js) — maps a notification `type` to a display color/icon.
 *   - GlassCard (components/common/) for each notification row's styling.
 */
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiTrash2, FiCheckCircle, FiArrowDownCircle, FiArrowUpCircle, FiStar, FiZap, FiAlertTriangle, FiInfo,
} from 'react-icons/fi';
import { useNotifications } from '../context/NotificationContext';
import { NOTIFICATION_META } from '../data/notificationsSeed';
import GlassCard from '../components/common/GlassCard';
import { formatDate, formatTime } from '../utils/format';

// Same type -> icon mapping as components/common/Toast.jsx, so a notification
// looks the same (icon + color) whether it appears as a toast or in this
// full list — status communicated by icon+color together, not color alone.
const ICONS = {
  entry: FiArrowDownCircle,
  exit: FiArrowUpCircle,
  vip: FiStar,
  ev: FiZap,
  capacity: FiAlertTriangle,
  emergency: FiAlertTriangle,
  system: FiInfo,
};

// Tabs for filtering the notification list by type; 'all' shows everything.
const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'entry', label: 'Entries' },
  { id: 'exit', label: 'Exits' },
  { id: 'vip', label: 'VIP' },
  { id: 'ev', label: 'EV' },
  { id: 'capacity', label: 'Capacity' },
  { id: 'system', label: 'System' },
];

export default function NotificationsPage() {
  // notifications: full live list from NotificationContext. markAllRead/markRead/clearAll: mutators on that list.
  const { notifications, markAllRead, markRead, clearAll } = useNotifications();
  const [filter, setFilter] = useState('all'); // currently selected FILTERS tab id

  // Recompute the visible subset whenever the notification list or selected filter changes.
  const filtered = useMemo(
    () => (filter === 'all' ? notifications : notifications.filter((n) => n.type === filter)),
    [notifications, filter]
  );

  return (
    <div className="notifications-page">
      <div className="notifications-toolbar">
        <div className="notif-filters">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`notif-filter${filter === f.id ? ' active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="notif-actions">
          <button className="btn btn-secondary btn-sm" onClick={markAllRead}><FiCheckCircle size={14} /> Mark all read</button>
          <button className="btn btn-ghost btn-sm" onClick={clearAll}><FiTrash2 size={14} /> Clear all</button>
        </div>
      </div>

      <div className="notifications-list">
        <AnimatePresence>
          {filtered.map((n, i) => {
            // Look up color/icon styling for this notification's type; fall back to the generic "system" style
            // if the type isn't in the metadata map.
            const meta = NOTIFICATION_META[n.type] || NOTIFICATION_META.system;
            const Icon = ICONS[n.type] || FiInfo;
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, delay: i * 0.02 }}
              >
                <GlassCard
                  className={`notification-row${n.read ? ' read' : ''}`}
                  // Unlike most GlassCard uses, this row IS clickable (marks
                  // as read) — so it keeps the hover affordance rather than
                  // the new no-hover default (see UX_UI_AUDIT.md §1.2).
                  hover
                  onClick={() => markRead(n.id)}
                >
                  <span className="notification-row-icon" style={{ color: meta.color, background: `color-mix(in srgb, ${meta.color} 16%, transparent)` }}>
                    <Icon size={17} />
                  </span>
                  <div className="notification-row-body">
                    <div className="notification-row-title">
                      <strong>{n.title}</strong>
                      {!n.read && <span className="badge text-bg-success">New</span>}
                    </div>
                    <p>{n.message}</p>
                  </div>
                  <div className="notification-row-time">
                    <span>{formatTime(n.timestamp)}</span>
                    <span>{formatDate(n.timestamp)}</span>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {/* Empty state shown when the current filter has no matching notifications */}
        {!filtered.length && <p className="popover-empty" style={{ padding: 'var(--space-6) 0' }}>No notifications in this category.</p>}
      </div>
    </div>
  );
}
