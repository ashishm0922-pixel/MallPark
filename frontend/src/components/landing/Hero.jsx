import { motion } from 'framer-motion';
import { FiArrowRight, FiBox } from 'react-icons/fi';
import HeroLoginPanel from './HeroLoginPanel';
import { useParking } from '../../context/ParkingContext';
import AnimatedNumber from '../common/AnimatedNumber';
import ParallaxWrapper from '../parking3d/ParallaxWrapper';

/**
 * Hero
 * ------
 * Top hero section of the landing page — headline, 3D Digital Twin badge,
 * CTAs, live occupancy numbers, and the login panel wrapped in glassmorphic
 * 3D Parallax.
 */
export default function Hero() {
  const { stats } = useParking();

  function scrollToLogin() {
    document.getElementById('hero-login')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <section className="hero-section" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="container hero-grid">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FiBox size={14} color="#38bdf8" /> 3D Smart Parking Digital Twin
          </span>
          <h1 className="hero-title">
            SMART PARKING.<br />
            <span className="text-gradient">REIMAGINED IN 3D.</span>
          </h1>
          <p className="hero-subtitle">
            Experience a real-time, interactive 3D digital twin of every floor — complete with 3D car models, live occupancy tracking, route navigation, and intelligent management.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={scrollToLogin}>
              Explore Dashboard <FiArrowRight size={16} />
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

          <div className="hero-twin-preview">
            <div className="hero-twin-swatches" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => {
                const pct = (i / 24) * 100;
                const cls = pct < stats.occupancyRate ? 'occ' : pct < stats.occupancyRate + 8 ? 'res' : 'avail';
                return <span key={i} className={`hero-twin-cell hero-twin-cell--${cls}`} />;
              })}
            </div>
            <span className="hero-twin-caption">Live 3D floor snapshot · {stats.occupancyRate}% occupied</span>
          </div>
        </motion.div>

        {/* Right-side login panel with 3D Parallax tilt effect */}
        <ParallaxWrapper>
          <HeroLoginPanel />
        </ParallaxWrapper>
      </div>
    </section>
  );
}
