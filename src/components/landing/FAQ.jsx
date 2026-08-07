import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';

/**
 * FAQ
 * -----
 * WHAT: Renders the landing page's "Frequently Asked Questions" section as
 * an accordion — clicking a question expands/collapses its answer, with
 * only one answer open at a time.
 *
 * WHY: Answers common objections/questions from mall operations teams
 * evaluating the product, right on the marketing page.
 *
 * WHERE USED: src/pages/LandingPage.jsx, rendered as `<FAQ />`.
 */

// Static list of question/answer pairs shown in the accordion.
const FAQS = [
  { q: 'Do customers park their own cars with Smartpark?', a: 'No. Smartpark is an employee-operated system — mall staff assign, reserve, and manage every slot. Customers get read-only tools like Find My Car and digital tickets through the Customer Portal.' },
  { q: 'How does the smart slot recommendation work?', a: 'When an attendant assigns a vehicle, Smartpark scores every open slot by floor congestion and walking distance from the entrance, then recommends the single best match — including EV and accessible slots when relevant.' },
  { q: 'Can it handle multiple floors and hundreds of slots?', a: 'Yes. The demo models four floors with 100 slots each — Ground, P1, P2, and P3 — the same structure a mid-to-large mall would use.' },
  { q: 'Does it work on tablets at the barrier gate?', a: 'The entire interface is responsive and touch-friendly, from the entry-gate tablet to a manager\'s widescreen monitor.' },
  { q: 'Is there a live demo I can watch?', a: 'Yes — click "Start Demo" inside the dashboard to see vehicles arrive and leave, revenue climb, and charts animate in real time.' },
];

export default function FAQ() {
  // Index of the currently expanded FAQ item; -1 means all are collapsed.
  // Starts at 0 so the first question is open by default.
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="section" id="faq">
      <div className="container faq-container">
        <div className="section-head">
          <span className="eyebrow">FAQ</span>
          <h2>Questions mall teams ask us first</h2>
        </div>
        <div className="faq-list">
          {FAQS.map((item, i) => {
            // This item is open only if it matches the single globally-tracked open index.
            const open = openIndex === i;
            return (
              <div className="faq-item surface-card" key={item.q}>
                <button
                  className="faq-question"
                  // Clicking an already-open question collapses it (-1);
                  // clicking a closed one opens it and implicitly closes any
                  // other open item (since only one index is tracked).
                  onClick={() => setOpenIndex(open ? -1 : i)}
                  aria-expanded={open}
                >
                  <span>{item.q}</span>
                  {/* Rotate the plus icon 45° into an "x" shape when open */}
                  <motion.span animate={{ rotate: open ? 45 : 0 }} style={{ display: 'flex' }}>
                    <FiPlus size={18} />
                  </motion.span>
                </button>
                {/* initial={false} skips the entrance animation on first
                    mount so the default-open first item doesn't animate open
                    on page load; AnimatePresence still handles later toggles */}
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      // Animate height from 0 -> auto for a smooth accordion
                      // expand/collapse; overflow hidden clips content mid-animation.
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <p className="faq-answer">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
