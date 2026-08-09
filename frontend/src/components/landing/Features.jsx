import { FiCpu, FiLayers, FiSearch, FiBarChart2, FiBell, FiShield, FiZap, FiCommand, FiMapPin, FiCheck } from 'react-icons/fi';
import GlassCard from '../common/GlassCard';

/**
 * Features
 * ----------
 * WHAT: Renders the landing page's "Features" section as a grid of
 * GlassCard tiles, each highlighting one product capability (digital twin,
 * smart slot recommendation, search, analytics, etc.). The first four cards
 * additionally render a tiny, purely decorative mock-UI preview above the
 * copy (a mini slot grid, a mini recommendation card, a mini search result,
 * a mini bar chart) so the section visually demonstrates the product instead
 * of only describing it in words — the rest stay icon+title+description.
 *
 * WHY: Communicates the product's value proposition at a glance for
 * prospective mall operations teams visiting the marketing page.
 *
 * WHERE USED: src/pages/LandingPage.jsx, rendered as `<Features />`.
 */

// Static list of feature cards shown in the grid. `preview`, when present, is
// a small JSX snippet rendered above the title/description.
const FEATURES = [
  {
    icon: FiLayers,
    title: 'Live Digital Twin',
    desc: 'Every floor, row, and slot rendered as an interactive real-time map — not a static spreadsheet.',
    preview: (
      <div className="feature-preview feature-preview-twin" aria-hidden="true">
        {['a', 'o', 'a', 'r', 'a', 'a', 'o', 'a', 'a', 'a', 'o', 'a'].map((s, i) => (
          <span key={i} className={`feature-preview-cell feature-preview-cell--${s}`} />
        ))}
      </div>
    ),
  },
  {
    icon: FiCpu,
    title: 'Smart Slot Recommendation',
    desc: 'One click suggests the nearest, best-fit slot for any vehicle based on floor load and walking distance.',
    preview: (
      <div className="feature-preview feature-preview-rec" aria-hidden="true">
        <span className="feature-preview-rec-code">A24</span>
        <span className="feature-preview-rec-body">
          <strong>Floor 2 · Slot A-24</strong>
          <span><FiMapPin size={10} /> 38m away</span>
        </span>
      </div>
    ),
  },
  {
    icon: FiSearch,
    title: 'Instant Vehicle Search',
    desc: 'Find any car by number, owner, or slot in under a second — with animated highlight and zoom.',
    preview: (
      <div className="feature-preview feature-preview-search" aria-hidden="true">
        <span className="feature-preview-search-input">MH12 AB 1234</span>
        <span className="feature-preview-search-result"><FiCheck size={11} /> Found · Floor 2, A-24</span>
      </div>
    ),
  },
  {
    icon: FiBarChart2,
    title: 'Actionable Analytics',
    desc: 'Occupancy trends, revenue, peak hours, and floor comparisons your managers will actually use.',
    preview: (
      <div className="feature-preview feature-preview-chart" aria-hidden="true">
        {[40, 62, 55, 78, 68, 90, 72].map((h, i) => (
          <span key={i} className="feature-preview-bar" style={{ height: `${h}%` }} />
        ))}
      </div>
    ),
  },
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
              {f.preview || <div className="feature-icon"><f.icon size={20} /></div>}
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
