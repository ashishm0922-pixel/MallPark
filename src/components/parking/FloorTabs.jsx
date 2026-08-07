/**
 * FloorTabs
 * ---------------------------------------------------------------------------
 * Horizontal tab strip letting the user switch which of the 4 parking floors
 * is displayed in the grid below. Each tab shows the floor's short label and
 * a live "% full" figure computed from that floor's slots, color-coded by
 * how close it is to capacity.
 *
 * Used by: src/pages/ParkingLayoutPage.jsx — sits above ParkingGrid and
 * drives which floor's slots ParkingGrid renders (activeFloorId state lives
 * in the parent page).
 */
import { motion } from 'framer-motion';

export default function FloorTabs({ floors, activeFloorId, onChange }) {
  return (
    <div className="floor-tabs" role="tablist" aria-label="Parking floors">
      {floors.map((floor) => {
        // Count any slot not "available" (occupied or reserved) as "used" for
        // this floor's fullness percentage.
        const occupied = floor.slots.filter((s) => s.status !== 'available').length;
        const pct = Math.round((occupied / floor.slots.length) * 100);
        const active = activeFloorId === floor.id;
        return (
          <button
            key={floor.id}
            role="tab"
            aria-selected={active}
            className={`floor-tab${active ? ' active' : ''}`}
            onClick={() => onChange(floor.id)}
          >
            {/* layoutId makes Framer Motion smoothly slide this highlight pill
                between tabs when `active` moves from one floor to another,
                instead of it just popping into place */}
            {active && <motion.span layoutId="floor-tab-bg" className="floor-tab-bg" transition={{ duration: 0.25 }} />}
            <span className="floor-tab-content">
              <strong>{floor.short}</strong>
              <span>{floor.label}</span>
              {/* Color-code the occupancy figure: red when nearly full (>85%),
                  amber when getting busy (>60%), green/accent otherwise */}
              <em style={{ color: pct > 85 ? 'var(--danger)' : pct > 60 ? 'var(--warning)' : 'var(--accent)' }}>{pct}% full</em>
            </span>
          </button>
        );
      })}
    </div>
  );
}
