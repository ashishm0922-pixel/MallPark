import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * SidePanel
 * -----------
 * WHAT: A slide-in panel docked to the right edge of the screen, built on
 * Bootstrap's `.offcanvas` markup (`.offcanvas-header` / `.offcanvas-title` /
 * real `.btn-close` / `.offcanvas-body`) with a dimmed backdrop behind it.
 * Slides in from off-screen and slides back out on close, animated with
 * Framer Motion (not Bootstrap's own offcanvas JS, since `open` is already
 * React state here).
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
  // Portaled to <body> for the same reason as Modal.jsx (see its comment):
  // Framer Motion leaves an inline `transform` on this element even once the
  // slide-in animation finishes, and this component would otherwise sit deep
  // inside .app-shell's DOM tree, so anything odd further up the ancestor
  // chain could break its fixed positioning. Portaling avoids that risk.
  return createPortal(
    // AnimatePresence lets the slide-out exit animation play before removal.
    <AnimatePresence>
      {open && (
        <>
          {/* Bootstrap's own .offcanvas-backdrop, fade-animated via Framer Motion. */}
          <motion.div
            className="offcanvas-backdrop fade show"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="offcanvas offcanvas-end show border-0 shadow-lg"
            style={{ width, visibility: 'visible' }}
            // Starts fully off-screen to the right (x = panel width + a bit
            // of margin) and slides in to x=0; reverses on exit.
            initial={{ x: width + 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: width + 40, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="offcanvas-header">
              <h5 className="offcanvas-title">{title}</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close panel" />
            </div>
            {/* scrollbar-thin = custom thin scrollbar styling for overflowing content */}
            <div className="offcanvas-body scrollbar-thin">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
