import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', hover = true, as = 'div', delay = 0, ...rest }) {
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={`glass ${className}`}
      style={{ borderRadius: 'var(--radius-lg)' }}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={hover ? { y: -4 } : undefined}
      {...rest}
    >
      {children}
    </Comp>
  );
}
