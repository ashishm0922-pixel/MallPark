import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowDownCircle, FiArrowUpCircle, FiStar, FiZap, FiAlertTriangle, FiInfo } from 'react-icons/fi';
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

// Maps each notification `type` to a Bootstrap "text-bg-*" variant for the toast's icon badge
// (`.toast`/`.btn-close` below are Bootstrap's real toast markup/classes).
const BOOTSTRAP_VARIANT = {
  entry: 'success',
  exit: 'primary',
  vip: 'warning',
  ev: 'info',
  capacity: 'danger',
  emergency: 'danger',
  system: 'secondary',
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
          const variant = BOOTSTRAP_VARIANT[t.type] || 'primary';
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
              // Bootstrap's real .toast markup — `show` makes it visible without needing
              // Bootstrap's own JS trigger, since Framer Motion + NotificationContext already
              // drive when a toast exists at all.
              className="toast show shadow-lg border-0"
              role="status"
            >
              <div className="d-flex align-items-start p-2">
                {/* Icon badge: Bootstrap "text-bg-*" gives a solid tinted background with the
                    correctly-contrasting icon color for this toast's type. */}
                <div className={`text-bg-${variant} rounded-2 d-flex align-items-center justify-content-center flex-shrink-0 me-2`} style={{ width: 34, height: 34 }}>
                  <Icon size={17} />
                </div>
                <div className="toast-body flex-grow-1 p-0" style={{ minWidth: 0 }}>
                  <p className="fw-semibold mb-1" style={{ fontSize: '0.88rem' }}>{t.title}</p>
                  <p className="mb-0 text-body-secondary" style={{ fontSize: '0.8rem', lineHeight: 1.4 }}>{t.message}</p>
                </div>
                <button
                  type="button"
                  className="btn-close ms-2"
                  onClick={() => dismissToast(t.id)}
                  aria-label="Dismiss notification"
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
