/**
 * FindMyCarResult
 * ---------------------------------------------------------------------------
 * Result card shown after a customer/employee looks up where a vehicle is
 * parked. Displays the vehicle's slot code, floor, an estimated walking time
 * from the mall entrance, and an animated SVG "route" line as a lightweight
 * visual of the walk from entrance to the slot. Purely presentational —
 * it receives already-resolved vehicle/slot/floor objects as props and does
 * not read from context itself.
 *
 * Used by: src/pages/customer/FindCarPage.jsx — rendered once a matching
 * vehicle is found for the customer's search query.
 */
import { motion } from 'framer-motion';
import { FiMapPin, FiClock, FiNavigation, FiTruck } from 'react-icons/fi';
import GlassCard from '../common/GlassCard';
import StatusBadge from '../common/StatusBadge';
import { estimateWalk } from '../../utils/parkingMath';

export default function FindMyCarResult({ vehicle, slot, floor, onLocate }) {
  // Derive a rough walking time/distance from the slot's position (row/number)
  // relative to the entrance — a simple heuristic, not real pathfinding.
  const { minutes, meters } = estimateWalk(slot);

  return (
    <GlassCard className="find-car-result" hover={false}>
      <div className="find-car-head">
        <div>
          <span className="eyebrow">Vehicle Located</span>
          <h3>{vehicle.vehicleNumber}</h3>
        </div>
        <StatusBadge status={slot.status} />
      </div>

      <div className="find-car-meta">
        <div className="find-car-meta-item">
          <FiMapPin size={18} />
          <div><strong>{floor.label}</strong><span>Floor</span></div>
        </div>
        <div className="find-car-meta-item">
          <FiTruck size={18} />
          <div><strong>{slot.code}</strong><span>Slot</span></div>
        </div>
        <div className="find-car-meta-item">
          <FiClock size={18} />
          <div><strong>~{minutes} min</strong><span>Walking time</span></div>
        </div>
      </div>

      <div className="find-car-route">
        {/* Decorative SVG "route" from entrance dot to the slot dot. The path
            shape is a fixed curve (not derived from real coordinates) — it's
            purely illustrative. Framer Motion animates the dashed stroke
            drawing itself in (pathLength 0 -> 1) with a fade-in on mount. */}
        <svg viewBox="0 0 320 90" width="100%" height="90">
          <motion.path
            d="M 20 70 C 90 70, 110 20, 180 30 S 270 60, 300 20"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="3"
            strokeDasharray="8 8"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
          <circle cx="20" cy="70" r="7" fill="var(--accent)" />
          <text x="20" y="86" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Entrance</text>
          <circle cx="300" cy="20" r="7" fill="var(--primary)" />
          <text x="300" y="14" fontSize="9" fill="var(--text-muted)" textAnchor="middle">{slot.code}</text>
        </svg>
        <span className="find-car-distance"><FiNavigation size={12} /> ~{meters}m from entrance</span>
      </div>

      {/* onLocate is optional — only rendered when the parent wants to offer
          a "jump to the live parking grid" action (e.g. not shown in contexts
          where there's no grid to navigate to) */}
      {onLocate && (
        <button className="btn btn-primary btn-block" onClick={onLocate}>
          View on Parking Map
        </button>
      )}
    </GlassCard>
  );
}
