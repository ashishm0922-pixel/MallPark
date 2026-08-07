import { FiCpu, FiLayers, FiSearch, FiBarChart2, FiBell, FiShield, FiZap, FiCommand } from 'react-icons/fi';
import GlassCard from '../common/GlassCard';

/**
 * Features
 * ----------
 * WHAT: Renders the landing page's "Features" section as a grid of
 * GlassCard tiles, each highlighting one product capability (digital twin,
 * smart slot recommendation, search, analytics, etc.).
 *
 * WHY: Communicates the product's value proposition at a glance for
 * prospective mall operations teams visiting the marketing page.
 *
 * WHERE USED: src/pages/LandingPage.jsx, rendered as `<Features />`.
 */

// Static list of feature cards (icon + title + description) shown in the grid.
const FEATURES = [
  { icon: FiLayers, title: 'Live Digital Twin', desc: 'Every floor, row, and slot rendered as an interactive real-time map — not a static spreadsheet.' },
  { icon: FiCpu, title: 'Smart Slot Recommendation', desc: 'One click suggests the nearest, best-fit slot for any vehicle based on floor load and walking distance.' },
  { icon: FiSearch, title: 'Instant Vehicle Search', desc: 'Find any car by number, owner, or slot in under a second — with animated highlight and zoom.' },
  { icon: FiBarChart2, title: 'Actionable Analytics', desc: 'Occupancy trends, revenue, peak hours, and floor comparisons your managers will actually use.' },
  { icon: FiBell, title: 'Live Notification Feed', desc: 'Entries, exits, VIP reservations, and capacity alerts stream in as they happen.' },
  { icon: FiZap, title: 'EV & Accessibility Aware', desc: 'Dedicated EV charging and accessible slots are tracked and recommended intelligently.' },
  { icon: FiCommand, title: 'Command Palette', desc: 'Press ⌘K to jump anywhere or find any vehicle instantly — built for power users.' },
  { icon: FiShield, title: 'Built for Every Screen', desc: 'A fully responsive, accessible interface that works from a tablet at the barrier to a manager\'s desktop.' },
];

export default function Features() {
  return (
    <section className="section" id="features">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Features</span>
          <h2>Everything your parking team needs, nothing they don't</h2>
          <p>Built specifically for mall operations teams — not a generic admin template repurposed for parking.</p>
        </div>
        <div className="features-grid">
          {/* delay={(i % 4) * 0.06} staggers the entrance animation across
              columns (grid wraps every 4 items), so cards in each row cascade in */}
          {FEATURES.map((f, i) => (
            <GlassCard key={f.title} className="feature-card" delay={(i % 4) * 0.06}>
              <div className="feature-icon"><f.icon size={20} /></div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
