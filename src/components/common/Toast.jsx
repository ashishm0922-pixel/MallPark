import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiArrowDownCircle, FiArrowUpCircle, FiStar, FiZap, FiAlertTriangle, FiInfo } from 'react-icons/fi';
import { useNotifications } from '../../context/NotificationContext';

const ICONS = {
  entry: FiArrowDownCircle,
  exit: FiArrowUpCircle,
  vip: FiStar,
  ev: FiZap,
  capacity: FiAlertTriangle,
  emergency: FiAlertTriangle,
  system: FiInfo,
};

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
  const { toasts, dismissToast } = useNotifications();

  return (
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
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = ICONS[t.type] || FiInfo;
          const color = COLORS[t.type] || 'var(--primary)';
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="glass surface-card"
              style={{ padding: 14, borderRadius: 'var(--radius-md)', display: 'flex', gap: 12, alignItems: 'flex-start' }}
              role="status"
            >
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
