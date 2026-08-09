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
import { FiZap } from 'react-icons/fi';
import { FaWheelchair, FaBicycle } from 'react-icons/fa';
import { SLOT_STATUS_META } from '../../constants';

// Fixed display order for the legend items (independent of any data order).
const ORDER = ['available', 'occupied', 'reserved', 'accessible', 'ev', 'cycle'];

// Type slots (accessible/ev/cycle) get the exact same icon used on the slot
// itself (see ParkingSlotCell.jsx) so the legend visually teaches the grid's
// vocabulary instead of relying on color alone. Available/occupied/reserved
// use a shape swatch instead (outline/filled/dashed — see .legend-swatch* in
// parking.css) that mirrors how those statuses are actually drawn on a slot.
const ICON = { accessible: FaWheelchair, ev: FiZap, cycle: FaBicycle };

export default function ParkingLegend() {
  return (
    <div className="parking-legend">
      {ORDER.map((key) => {
        const Icon = ICON[key];
        return (
          <div className="parking-legend-item" key={key}>
            {Icon ? (
              <Icon className="legend-icon" size={12} style={{ color: SLOT_STATUS_META[key].color }} />
            ) : (
              <span className={`legend-swatch legend-swatch-${key}`} style={{ '--swatch-color': SLOT_STATUS_META[key].color }} />
            )}
            {SLOT_STATUS_META[key].label}
          </div>
        );
      })}
    </div>
  );
}
