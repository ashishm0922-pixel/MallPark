import { motion } from 'framer-motion';

export default function FloorTabs({ floors, activeFloorId, onChange }) {
  return (
    <div className="floor-tabs" role="tablist" aria-label="Parking floors">
      {floors.map((floor) => {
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
            {active && <motion.span layoutId="floor-tab-bg" className="floor-tab-bg" transition={{ duration: 0.25 }} />}
            <span className="floor-tab-content">
              <strong>{floor.short}</strong>
              <span>{floor.label}</span>
              <em style={{ color: pct > 85 ? 'var(--danger)' : pct > 60 ? 'var(--warning)' : 'var(--accent)' }}>{pct}% full</em>
            </span>
          </button>
        );
      })}
    </div>
  );
}
