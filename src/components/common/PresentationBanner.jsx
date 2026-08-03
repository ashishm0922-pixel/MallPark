import { AnimatePresence, motion } from 'framer-motion';
import { FiZap } from 'react-icons/fi';
import { useSimulation } from '../../context/SimulationContext';

export default function PresentationBanner() {
  const { presentationMode, tickCount } = useSimulation();

  return (
    <AnimatePresence>
      {presentationMode && (
        <motion.div
          className="presentation-banner"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="presentation-banner-dot" />
          <FiZap size={14} />
          <span>Presentation Mode is live — simulating real-time mall activity</span>
          <span className="presentation-banner-count">{tickCount} events so far</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
