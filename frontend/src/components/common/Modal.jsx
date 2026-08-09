import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Modal
 * -------
 * WHAT: A generic centered dialog box built on Bootstrap's `.modal` markup
 * (`.modal-dialog` / `.modal-content` / `.modal-header` / `.modal-body`, plus
 * a real `.btn-close`) with a dimmed backdrop and an animated open/close
 * transition (fade + scale + slight upward slide) driven by Framer Motion
 * instead of Bootstrap's own JS — we already have React state controlling
 * `open`, so there's no need for Bootstrap's data-bs-* modal JS here, just
 * its visual classes/theming.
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
  // Rendered via a portal straight onto <body> rather than in place: this
  // component's own tree sits deep inside .app-shell > .app-main > .app-content
  // > <page>, and Framer Motion leaves an inline `transform` on animated
  // elements even after the animation finishes. A `transform` anywhere in an
  // ancestor chain creates a new containing block for `position: fixed`
  // descendants, which would silently break this dialog's fixed positioning
  // (or trap it behind/inside a scrolling ancestor) depending on what else is
  // on screen. Portaling to `document.body` sidesteps that entirely, which is
  // also the standard way to implement Bootstrap-style modals in React.
  return createPortal(
    // AnimatePresence lets the exit animation play before the element is
    // actually removed from the DOM (rather than vanishing instantly).
    <AnimatePresence>
      {open && (
        <>
          {/* Bootstrap's own .modal-backdrop, just fade-animated via Framer Motion instead of its CSS transition class. */}
          <motion.div
            className="modal-backdrop fade show"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* .modal.show.d-block: Bootstrap normally toggles `show`/`d-block` via its own JS when
              triggered by data-bs-toggle; we're driving `open` from React state instead, so those
              classes are just applied directly here. */}
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
            <motion.div
              className="modal-dialog modal-dialog-centered"
              style={{ maxWidth: width }}
              // Dialog box itself fades in, slides up slightly, and scales up
              // from 96% to 100% for a subtle "pop" entrance.
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              // Stop click events from bubbling up to the wrapper's onClick,
              // otherwise clicking inside the dialog would also close it.
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content border-0 shadow-lg">
                <div className="modal-header">
                  <h5 className="modal-title">{title}</h5>
                  <button type="button" className="btn-close" onClick={onClose} aria-label="Close dialog" />
                </div>
                <div className="modal-body">{children}</div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
