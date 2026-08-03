import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiPlayCircle } from 'react-icons/fi';
import ParkingIllustration from './ParkingIllustration';
import { useParking } from '../../context/ParkingContext';
import AnimatedNumber from '../common/AnimatedNumber';

export default function Hero() {
  const navigate = useNavigate();
  const { stats } = useParking();

  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="eyebrow">Intelligent Digital Twin</span>
          <h1 className="hero-title">
            Mall parking that <span className="text-gradient">manages itself</span>, so your team doesn't have to.
          </h1>
          <p className="hero-subtitle">
            SmartPark AI gives mall staff a live digital twin of every floor, smart slot recommendations, and
            real-time analytics — replacing clipboards and guesswork with a system that actually feels intelligent.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => navigate('/login')}>
              Explore Dashboard <FiArrowRight size={16} />
            </button>
            <button className="btn btn-secondary" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
              <FiPlayCircle size={16} /> Watch Demo
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <strong><AnimatedNumber value={stats.occupancyRate} suffix="%" /></strong>
              <span>Live occupancy</span>
            </div>
            <div>
              <strong><AnimatedNumber value={stats.available} /></strong>
              <span>Slots available now</span>
            </div>
            <div>
              <strong><AnimatedNumber value={stats.evTotal} /></strong>
              <span>EV charging bays</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <ParkingIllustration />
        </motion.div>
      </div>
    </section>
  );
}
