import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';

const FAQS = [
  { q: 'Do customers park their own cars with SmartPark AI?', a: 'No. SmartPark AI is an employee-operated system — mall staff assign, reserve, and manage every slot. Customers get read-only tools like Find My Car and digital tickets through the Customer Portal.' },
  { q: 'How does the smart slot recommendation work?', a: 'When an attendant assigns a vehicle, SmartPark AI scores every open slot by floor congestion and walking distance from the entrance, then recommends the single best match — including EV and accessible slots when relevant.' },
  { q: 'Can it handle multiple floors and hundreds of slots?', a: 'Yes. The demo models four floors with 100 slots each — Ground, P1, P2, and P3 — the same structure a mid-to-large mall would use.' },
  { q: 'Does it work on tablets at the barrier gate?', a: 'The entire interface is responsive and touch-friendly, from the entry-gate tablet to a manager\'s widescreen monitor.' },
  { q: 'Is there a live demo I can watch?', a: 'Yes — click "Start Demo" inside the dashboard to see vehicles arrive and leave, revenue climb, and charts animate in real time.' },
];

export default function FAQ() {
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
            const open = openIndex === i;
            return (
              <div className="faq-item surface-card" key={item.q}>
                <button
                  className="faq-question"
                  onClick={() => setOpenIndex(open ? -1 : i)}
                  aria-expanded={open}
                >
                  <span>{item.q}</span>
                  <motion.span animate={{ rotate: open ? 45 : 0 }} style={{ display: 'flex' }}>
                    <FiPlus size={18} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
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
