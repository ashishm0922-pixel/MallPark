/**
 * ParkingLegend
 * ---------------------------------------------------------------------------
 * Small static legend explaining what each slot color/dot means in the
 * parking grid (available, occupied, reserved, accessible, EV). Purely
 * presentational — reads its labels/colors from the shared SLOT_STATUS_META
 * config so it always matches how ParkingSlotCell actually renders slots.
 *
 * Used by: src/pages/ParkingLayoutPage.jsx — displayed near the top of the
 * parking layout page, above the grid.
 */
import { SLOT_STATUS_META } from '../../constants';

// Fixed display order for the legend items (independent of any data order).
const ORDER = ['available', 'occupied', 'reserved', 'accessible', 'ev'];

export default function ParkingLegend() {
  return (
    <div className="parking-legend">
      {ORDER.map((key) => (
        <div className="parking-legend-item" key={key}>
          <span className="dot" style={{ background: SLOT_STATUS_META[key].color }} />
          {SLOT_STATUS_META[key].label}
        </div>
      ))}
    </div>
  );
}
