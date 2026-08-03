import { motion } from 'framer-motion';
import GlassCard from '../common/GlassCard';
import { NOTIFICATION_META } from '../../data/notificationsSeed';
import { useNotifications } from '../../context/NotificationContext';

function timeAgo(iso) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function RecentActivity() {
  const { notifications } = useNotifications();

  return (
    <GlassCard className="recent-activity-card" hover={false}>
      <div className="card-header">
        <h3>Recent Activity</h3>
        <span className="badge badge-neutral">Live</span>
      </div>
      <div className="activity-list scrollbar-thin">
        {notifications.slice(0, 10).map((n, i) => {
          const meta = NOTIFICATION_META[n.type] || NOTIFICATION_META.system;
          return (
            <motion.div
              key={n.id}
              className="activity-item"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
            >
              <span className="dot" style={{ background: meta.color }} />
              <div className="activity-item-body">
                <strong>{n.title}</strong>
                <p>{n.message}</p>
              </div>
              <time>{timeAgo(n.timestamp)}</time>
            </motion.div>
          );
        })}
        {!notifications.length && <p className="popover-empty">No activity yet.</p>}
      </div>
    </GlassCard>
  );
}
