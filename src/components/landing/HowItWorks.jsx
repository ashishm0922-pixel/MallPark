import { motion } from 'framer-motion';
import { FiLogIn, FiMapPin, FiCheckCircle, FiPieChart } from 'react-icons/fi';

/**
 * HowItWorks
 * ------------
 * WHAT: Renders the landing page's "How it works" section as a horizontal
 * row of 4 numbered steps (vehicle arrives -> AI recommends slot -> one-click
 * assign -> insights compound), connected visually with a line between them.
 *
 * WHY: Explains the product's core workflow simply, for visitors who haven't
 * seen the actual app yet.
 *
 * WHERE USED: src/pages/LandingPage.jsx, rendered as `<HowItWorks />`.
 */

// Static ordered list of the 4 workflow steps shown in the row.
const STEPS = [
  { icon: FiLogIn, title: 'Vehicle arrives', desc: 'An attendant checks in the vehicle with just a number plate and type.' },
  { icon: FiMapPin, title: 'AI recommends a slot', desc: 'Smartpark instantly suggests the nearest available, best-fit slot.' },
  { icon: FiCheckCircle, title: 'One-click assign', desc: 'The attendant confirms — the digital twin updates everywhere instantly.' },
  { icon: FiPieChart, title: 'Insights compound', desc: 'Every entry and exit feeds live analytics for smarter mall operations.' },
];

export default function HowItWorks() {
  return (
    <section className="section" id="how-it-works">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">How SmartPark Works</span>
          <h2>From arrival to insight in four steps</h2>
        </div>
        <div className="steps-row">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              className="step-card"
              // Fades/slides up into view when scrolled into the viewport;
              // delay={i * 0.12} makes each step animate in slightly after the previous one.
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="step-number">{i + 1}</div>
              <div className="step-icon"><s.icon size={22} /></div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
              {/* Connector line drawn between steps, skipped after the last step */}
              {i < STEPS.length - 1 && <span className="step-connector" aria-hidden="true" />}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
