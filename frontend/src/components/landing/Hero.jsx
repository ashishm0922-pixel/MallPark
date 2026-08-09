import { motion } from 'framer-motion';
import { FiArrowRight, FiPlayCircle } from 'react-icons/fi';
import HeroLoginPanel from './HeroLoginPanel';
import { useParking } from '../../context/ParkingContext';
import AnimatedNumber from '../common/AnimatedNumber';

/**
 * Hero
 * ------
 * WHAT: Renders the landing page's top hero section — headline, subheading,
 * "Explore Dashboard"/"Watch Demo" CTAs, three quick stat callouts, and (on
 * the right side, where a decorative ParkingIllustration used to live) the
 * actual sign-in panel, HeroLoginPanel.
 *
 * WHY: First-impression section of the marketing page, designed to sell the
 * product's core value ("mall parking that manages itself") — and, since
 * there's no separate "/login" page anymore, this is also where visitors
 * actually sign in.
 *
 * IMPORTANT: The three stat numbers below (occupancy %, slots available, EV
 * bays) are NOT hardcoded marketing numbers — they're read live from
 * `useParking().stats`, the same shared ParkingContext state that drives the
 * rest of the app. This means the landing page numbers stay in sync with
 * whatever the mock parking data / live simulation currently reports.
 *
 * WHERE USED: src/pages/LandingPage.jsx, rendered as `<Hero />`.
 */
export default function Hero() {
  // Pulls live occupancy/availability stats from ParkingContext — the same
  // source of truth the authenticated dashboard uses, so these numbers are
  // real (mock) data, not static placeholder text.
  const { stats } = useParking();

  // "Explore Dashboard" no longer navigates to a separate route — it just
  // smooth-scrolls down to the login panel further down in this same
  // section (id="hero-login", set inside HeroLoginPanel).
  function scrollToLogin() {
    document.getElementById('hero-login')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="eyebrow">Smart Parking, Made Intelligent</span>
          <h1 className="hero-title">
            A live <span className="text-gradient">digital twin</span> of every parking floor, in one platform.
          </h1>
          <p className="hero-subtitle">
            MallPark gives mall teams real-time occupancy, smart slot recommendations, instant vehicle search,
            and actionable analytics — replacing clipboards and guesswork with a system that actually feels intelligent.
          </p>
          <div className="hero-actions">
            {/* Primary CTA scrolls down to the login panel (right column of
                this same hero) instead of navigating to a separate route —
                there is no public "app" access without authenticating first,
                and authenticating now happens right here on the home page. */}
            <button className="btn btn-primary" onClick={scrollToLogin}>
              Explore Dashboard <FiArrowRight size={16} />
            </button>
            {/* Secondary CTA just smooth-scrolls down to the "How it works" section */}
          </div>

          {/* Live stat callouts — each AnimatedNumber pulls straight from
              ParkingContext's `stats`, so these are real (mock) numbers that
              update over time, not hardcoded marketing copy. */}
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

          {/* Tiny live preview of the actual digital twin's color language (built from the same real
              `stats` object above, not fake decoration) so the hero visually previews the product
              instead of only describing it in words. */}
          <div className="hero-twin-preview">
            <div className="hero-twin-swatches" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => {
                const pct = (i / 24) * 100;
                const cls = pct < stats.occupancyRate ? 'occ' : pct < stats.occupancyRate + 8 ? 'res' : 'avail';
                return <span key={i} className={`hero-twin-cell hero-twin-cell--${cls}`} />;
              })}
            </div>
            <span className="hero-twin-caption">Live floor snapshot · {stats.occupancyRate}% occupied</span>
          </div>
        </motion.div>

        {/* Right-side login panel — this used to be a purely decorative
            ParkingIllustration; it's now the real sign-in UI. HeroLoginPanel
            has its own motion.div/entrance animation internally (matching
            the same 0.15s-delayed scale-in the illustration used to have),
            so it isn't wrapped in an extra motion.div here. */}
        <HeroLoginPanel />
      </div>
    </section>
  );
}
