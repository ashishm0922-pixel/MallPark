import { AnimatePresence, motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';

/**
 * Modal
 * -------
 * WHAT: A generic centered dialog box with a dimmed backdrop, a title/close
 * header, and an animated open/close transition (fade + scale + slight
 * upward slide).
 *
 * WHY: Centralizes the modal chrome (backdrop, close button, animation,
 * accessibility attributes) so feature components only need to supply a
 * title and their own content as `children`.
 *
 * WHERE USED: components/parking/AssignVehicleModal.jsx,
 * components/parking/EditVehicleModal.jsx, and
 * components/parking/ReserveSlotModal.jsx — each wraps its form content in
 * this Modal.
 *
 * PROPS:
 * - open: boolean, whether the modal is visible
 * - onClose: callback fired when the user clicks the backdrop or the close (X) button
 * - title: text shown in the modal header
 * - children: modal body content
 * - width: modal width in px (default 480)
 */
export default function Modal({ open, onClose, title, children, width = 480 }) {
  return (
    // AnimatePresence lets the exit animation play before the element is
    // actually removed from the DOM (rather than vanishing instantly).
    <AnimatePresence>
      {open && (
        <motion.div
          className="overlay-backdrop modal-backdrop"
          // Simple fade in/out for the dimmed backdrop.
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          // Clicking the backdrop (outside the dialog box) closes the modal.
          onClick={onClose}
        >
          <motion.div
            className="modal-box glass surface-card"
            style={{ width }}
            // Dialog box itself fades in, slides up slightly, and scales up
            // from 96% to 100% for a subtle "pop" entrance.
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            // Stop click events from bubbling up to the backdrop's onClick,
            // otherwise clicking inside the dialog would also close it.
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="side-panel-header">
              <h3>{title}</h3>
              <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close dialog">
                <FiX size={18} />
              </button>
            </div>
            <div className="modal-body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
