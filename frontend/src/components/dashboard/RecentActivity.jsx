import { motion } from 'framer-motion';
import GlassCard from '../common/GlassCard';
import { NOTIFICATION_META } from '../../data/notificationsSeed';
import { useNotifications } from '../../context/NotificationContext';

/**
 * RecentActivity
 * ----------------
 * WHAT: Renders a "Recent Activity" glass card containing a scrollable,
 * timestamped feed of the 10 most recent notifications (vehicle entries,
 * exits, VIP arrivals, capacity warnings, etc.), each animating in with a
 * slight left-to-right stagger.
 *
 * WHY: Gives employees/managers a live-updating pulse of what's happening in
 * the parking lot right on the dashboard, without needing to open the full
 * Notifications page.
 *
 * WHERE USED: src/pages/DashboardPage.jsx, rendered as `<RecentActivity />`.
 */

/**
 * Converts an ISO timestamp string into a short relative "time ago" label
 * (e.g. "just now", "5m ago", "2h ago", "1d ago") for compact display.
 */
function timeAgo(iso) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function RecentActivity() {
  // Notifications list is kept globally in NotificationContext (fed by the
  // live simulation engine when Presentation Mode is running, plus manual
  // events like reservations).
  const { notifications } = useNotifications();

  return (
    // hover={false} disables GlassCard's default hover-lift animation since
    // this is a static dashboard panel, not a clickable card.
    <GlassCard className="recent-activity-card" hover={false}>
      <div className="card-header">
        <h3>Recent Activity</h3>
        <span className="badge badge-neutral">Live</span>
      </div>
      <div className="activity-list scrollbar-thin">
        {/* Only show the 10 most recent notifications to keep the feed compact */}
        {notifications.slice(0, 10).map((n, i) => {
          // Look up the icon/color metadata for this notification type,
          // falling back to the generic "system" style if type is unknown.
          const meta = NOTIFICATION_META[n.type] || NOTIFICATION_META.system;
          return (
            <motion.div
              key={n.id}
              className="activity-item"
              // Each row slides in from the left and fades in, with a small
              // per-row delay (i * 0.03s) so rows cascade in one after another.
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
            >
              {/* Colored dot matching this notification type's category color */}
              <span className="dot" style={{ background: meta.color }} />
              <div className="activity-item-body">
                <strong>{n.title}</strong>
                <p>{n.message}</p>
              </div>
              <time>{timeAgo(n.timestamp)}</time>
            </motion.div>
          );
        })}
        {/* Empty state when there's no activity to show yet */}
        {!notifications.length && <p className="popover-empty">No activity yet.</p>}
      </div>
    </GlassCard>
  );
}
