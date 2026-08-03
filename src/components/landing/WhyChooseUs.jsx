import { motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';

const REASONS = [
  { title: 'Zero training curve', desc: 'If your team can use a phone, they can run SmartPark AI on day one.' },
  { title: 'Built for real mall scale', desc: '400+ slots across four floors, modeled the way your mall is actually laid out.' },
  { title: 'Numbers your GM will trust', desc: 'Revenue, occupancy, and peak-hour data that hold up in a monthly review.' },
  { title: 'Designed, not templated', desc: 'A custom interface inspired by the best enterprise software — not a generic dashboard kit.' },
];

export default function WhyChooseUs() {
  return (
    <section className="section" id="why-us">
      <div className="container why-grid">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="eyebrow">Why Choose SmartPark</span>
          <h2>Software your parking staff will actually enjoy using</h2>
          <p>
            Most mall parking tools are an afterthought bolted onto a security system. SmartPark AI was designed
            from the ground up around the daily reality of an attendant's shift — fast assignment, clear visuals,
            and answers to "where is my car?" in seconds.
          </p>
        </motion.div>
        <div className="why-list">
          {REASONS.map((r, i) => (
            <motion.div
              key={r.title}
              className="why-item"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
            >
              <span className="why-check"><FiCheck size={14} /></span>
              <div>
                <strong>{r.title}</strong>
                <p>{r.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
