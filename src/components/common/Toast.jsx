import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiArrowDownCircle, FiArrowUpCircle, FiStar, FiZap, FiAlertTriangle, FiInfo } from 'react-icons/fi';
import { useNotifications } from '../../context/NotificationContext';

/**
 * Toast.jsx (exports ToastContainer)
 * -------------------------------------
 * WHAT: Renders the stack of transient "toast" popup notifications fixed to
 * the top-right corner of the screen (e.g. "Vehicle entered", "Capacity
 * warning"), each with an icon/color matched to its notification type and a
 * dismiss (X) button.
 *
 * WHY: Gives the user real-time, non-blocking feedback about events
 * happening in the app (mostly driven by the live simulation engine) without
 * interrupting their current screen.
 *
 * WHERE USED: components/layout/AppLayout.jsx renders a single
 * `<ToastContainer />` near the root of the authenticated app so toasts can
 * appear above any page.
 */

// Maps each notification `type` to the react-icons component used to
// represent it visually in the toast.
const ICONS = {
  entry: FiArrowDownCircle,
  exit: FiArrowUpCircle,
  vip: FiStar,
  ev: FiZap,
  capacity: FiAlertTriangle,
  emergency: FiAlertTriangle,
  system: FiInfo,
};

// Maps each notification `type` to the CSS color variable used for its icon
// background/foreground, so e.g. emergencies are red and VIP events are gold.
const COLORS = {
  entry: 'var(--accent)',
  exit: 'var(--primary)',
  vip: 'var(--warning)',
  ev: 'var(--purple)',
  capacity: 'var(--danger)',
  emergency: 'var(--danger)',
  system: 'var(--text-secondary)',
};

export default function ToastContainer() {
  // toasts: array of currently visible toast objects (id, type, title, message);
  // dismissToast: removes a toast by id when the user clicks its close button.
  const { toasts, dismissToast } = useNotifications();

  return (
    // Fixed-position container pinned below the topbar, top-right of the
    // screen, stacked with a small gap; high z-index keeps it above page content.
    <div
      className="toast-container"
      style={{
        position: 'fixed',
        top: 'calc(var(--topbar-height) + 16px)',
        right: 20,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        width: 340,
        maxWidth: 'calc(100vw - 32px)',
      }}
      role="region"
      aria-label="Notifications"
    >
      {/* AnimatePresence lets each toast animate out (slide + fade) before
          being removed from the DOM when dismissed or auto-expired. */}
      <AnimatePresence>
        {toasts.map((t) => {
          // Pick the icon/color for this toast's type, defaulting to a
          // generic "info" look for unrecognized types.
          const Icon = ICONS[t.type] || FiInfo;
          const color = COLORS[t.type] || 'var(--primary)';
          return (
            <motion.div
              key={t.id}
              // layout: animates position smoothly when other toasts above/below
              // this one are added/removed, so the stack doesn't jump abruptly.
              layout
              // Slides in from the right + fades/scales in; reverses on exit.
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="glass surface-card"
              style={{ padding: 14, borderRadius: 'var(--radius-md)', display: 'flex', gap: 12, alignItems: 'flex-start' }}
              role="status"
            >
              {/* Icon badge: tinted background derived from the type's color
                  (18% opacity mix) with the full-strength color for the icon itself */}
              <div
                style={{
                  width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                  background: `color-mix(in srgb, ${color} 18%, transparent)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color,
                }}
              >
                <Icon size={17} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.88rem', marginBottom: 2 }}>{t.title}</p>
                <p style={{ fontSize: '0.8rem', lineHeight: 1.4 }}>{t.message}</p>
              </div>
              <button
                className="btn btn-ghost btn-icon"
                style={{ padding: 4 }}
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
              >
                <FiX size={15} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
