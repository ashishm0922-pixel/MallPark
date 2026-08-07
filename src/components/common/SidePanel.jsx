import { AnimatePresence, motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';

/**
 * SidePanel
 * -----------
 * WHAT: A slide-in panel docked to the right edge of the screen (like a
 * drawer), with a dimmed backdrop behind it. Slides in from off-screen and
 * slides back out on close.
 *
 * WHY: Used for "detail view" style UI where showing a full modal would feel
 * too heavy but a plain dropdown wouldn't have room for detailed content
 * (e.g. viewing a parking slot's full details without leaving the layout page).
 *
 * WHERE USED: components/parking/SlotDetailsPanel.jsx wraps its slot detail
 * content in this SidePanel.
 *
 * PROPS:
 * - open: boolean, whether the panel is visible
 * - onClose: callback fired when the user clicks the backdrop or close (X) button
 * - title: text shown in the panel header
 * - children: panel body content
 * - width: panel width in px (default 420)
 */
export default function SidePanel({ open, onClose, title, children, width = 420 }) {
  return (
    // AnimatePresence lets the slide-out exit animation play before removal.
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="overlay-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            // Clicking the dimmed backdrop closes the panel.
            onClick={onClose}
          />
          <motion.aside
            className="side-panel glass"
            style={{ width }}
            // Starts fully off-screen to the right (x = panel width + a bit
            // of margin) and slides in to x=0; reverses on exit.
            initial={{ x: width + 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: width + 40, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="side-panel-header">
              <h3>{title}</h3>
              <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close panel">
                <FiX size={18} />
              </button>
            </div>
            {/* scrollbar-thin = custom thin scrollbar styling for overflowing content */}
            <div className="side-panel-body scrollbar-thin">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
