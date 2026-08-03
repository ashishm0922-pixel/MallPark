import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiCheckCircle } from 'react-icons/fi';
import { useNotifications } from '../context/NotificationContext';
import { NOTIFICATION_META } from '../data/notificationsSeed';
import GlassCard from '../components/common/GlassCard';
import { formatDate, formatTime } from '../utils/format';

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
  const { notifications, markAllRead, markRead, clearAll } = useNotifications();
  const [filter, setFilter] = useState('all');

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
            const meta = NOTIFICATION_META[n.type] || NOTIFICATION_META.system;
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
                  hover={false}
                  onClick={() => markRead(n.id)}
                >
                  <span className="notification-row-icon" style={{ color: meta.color, background: `color-mix(in srgb, ${meta.color} 16%, transparent)` }}>
                    <span className="dot" style={{ background: meta.color }} />
                  </span>
                  <div className="notification-row-body">
                    <div className="notification-row-title">
                      <strong>{n.title}</strong>
                      {!n.read && <span className="badge badge-available">New</span>}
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
        {!filtered.length && <p className="popover-empty" style={{ padding: 'var(--space-6) 0' }}>No notifications in this category.</p>}
      </div>
    </div>
  );
}
