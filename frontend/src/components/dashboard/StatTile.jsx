import GlassCard from '../common/GlassCard';
import AnimatedNumber from '../common/AnimatedNumber';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

/**
 * StatTile
 * ----------
 * WHAT: A single glass-card metric tile showing an icon, a big animated
 * number (e.g. occupancy %, revenue, slot counts), a label, and an optional
 * up/down trend indicator.
 *
 * WHY: Reusable building block for the dashboard's grid of KPI cards, so
 * each metric doesn't need to hand-roll its own layout/animation.
 *
 * WHERE USED: src/pages/DashboardPage.jsx, rendered multiple times in a grid
 * for metrics like Today's Occupancy, Revenue, Available/Reserved Slots, EV
 * Stations Free, Peak Hour, Vehicles Parked Today, and Avg. Parking Time.
 *
 * PROPS:
 * - icon: react-icons component to display in the tile's icon badge
 * - label: text describing the metric (e.g. "Today's Occupancy")
 * - value: the raw numeric value to animate/display
 * - suffix: optional string appended after the number (e.g. "%", "m")
 * - format: optional function to fully customize how the value is rendered
 *   (e.g. currency formatting, or returning an unrelated string like the peak hour)
 * - color: accent color for the icon badge (defaults to primary theme color)
 * - delay: animation stagger delay in seconds, passed through to GlassCard
 * - trend: optional % change vs. a previous period; positive shows an up
 *   arrow/green, negative shows a down arrow/red; omit (null/undefined) to hide it
 * - hero: renders this tile as the visually-dominant headline metric (bigger
 *   card, bigger number, a circular progress ring behind the icon) instead of
 *   a same-sized grid tile — used for exactly one metric per page (the one
 *   that matters most), so not every KPI competes for attention equally.
 * - ringValue: 0-100, only used when hero is true — drives the progress ring.
 */
export default function StatTile({ icon: Icon, label, value, suffix = '', format, color = 'var(--primary)', delay = 0, trend, hero = false, ringValue }) {
  return (
    <GlassCard className={`stat-tile${hero ? ' stat-tile--hero' : ''}`} delay={delay}>
      <div className="stat-tile-head">
        {hero && ringValue != null ? (
          <span
            className="stat-tile-ring"
            style={{ background: `conic-gradient(${color} ${Math.min(100, Math.max(0, ringValue)) * 3.6}deg, var(--mp-border) 0deg)` }}
          >
            <span className="stat-tile-ring-inner" style={{ color }}>
              <Icon size={22} />
            </span>
          </span>
        ) : (
          // Icon badge: background is a faint tint (16% opacity) of the metric's accent color
          <span className="stat-tile-icon" style={{ color, background: `color-mix(in srgb, ${color} 16%, transparent)` }}>
            <Icon size={19} />
          </span>
        )}
        {/* Only render the trend badge when a trend value was actually passed in */}
        {trend != null && (
          <span className={`stat-tile-trend ${trend >= 0 ? 'up' : 'down'}`}>
            {trend >= 0 ? <FiTrendingUp size={13} /> : <FiTrendingDown size={13} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <strong className="stat-tile-value">
        {/* AnimatedNumber smoothly counts to the new value whenever it changes */}
        <AnimatedNumber value={value} suffix={suffix} formatter={format} />
      </strong>
      <span className="stat-tile-label">{label}</span>
    </GlassCard>
  );
}
