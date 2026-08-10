/**
 * ParkingSlotCell
 * ---------------------------------------------------------------------------
 * A single clickable parking slot button — the smallest unit of the parking
 * grid "digital twin". Each slot is effectively a tiny state machine driven
 * entirely by props from ParkingContext's `floors` data:
 *   - status: 'available' | 'occupied' | 'reserved' (controls the outline color/class)
 *   - type: 'standard' | 'accessible' | 'ev' | 'cycle' (adds a corner badge icon + type-specific class)
 *   - vehicle: the live vehicle record parked here (only set when status is 'occupied'), used to pick
 *     which icon/color to draw so the slot looks like a real parked car/bike/cycle instead of a flat
 *     colored block — see VEHICLE_ICON / VEHICLE_ICON_COLOR below.
 * Clicking a cell doesn't mutate state itself — it just reports the slot back
 * up via onSelect so the parent page can open SlotDetailsPanel.
 *
 * Used by: src/components/parking/ParkingGrid.jsx — one cell is rendered per
 * slot, per row, for the active floor.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { FiZap } from 'react-icons/fi';
import { FaWheelchair, FaCar, FaMotorcycle, FaBicycle } from 'react-icons/fa';
import { estimateWalk } from '../../utils/parkingMath';

// Maps a slot's status to its base CSS class (now an outline/border color rather than a solid fill —
// see parking.css — so the grid reads as a real striped parking lot instead of flat colored blocks).
// Falls back to "available" styling below if status is ever something unexpected.
const STATUS_CLASS = {
  available: 'slot-available',
  occupied: 'slot-occupied',
  reserved: 'slot-reserved',
};

// Which icon to draw for an occupied slot's parked vehicle. Two-wheelers get their own distinct
// silhouette (Bike -> motorcycle, Cycle -> bicycle); every 4-wheeler type (Sedan/SUV/Hatchback/
// Luxury/EV) falls through to the default FaCar below, so the grid reads "car vs bike vs cycle" at a
// glance, matching the reference mockup's mixed-vehicle top-down view.
const VEHICLE_ICON = {
  Bike: FaMotorcycle,
  Cycle: FaBicycle,
};

// Distinct color per vehicle type — this is what makes "same vehicle type = same color" true across
// the whole grid, on every floor, regardless of which slot a vehicle happens to be parked in. Colors
// are deliberately picked to stay legible against both the red (occupied) outline and dark surface,
// and to not collide with the green/red/amber status colors above.
const VEHICLE_ICON_COLOR = {
  Sedan: '#60a5fa',
  SUV: '#a78bfa',
  Hatchback: '#f472b6',
  Luxury: '#e5e7eb',
  EV: '#22d3ee',
  Bike: '#fb923c',
  Cycle: '#14b8a6',
};

export default function ParkingSlotCell({ slot, floorLabel, vehicle, isSelected, isHighlighted, isSynced, onSelect, readOnly }) {
  const statusClass = STATUS_CLASS[slot.status] || 'slot-available';
  // Only add a type-specific class for non-standard slots (accessible/ev/cycle),
  // since "standard" has no special styling of its own.
  const typeClass = slot.type !== 'standard' ? ` slot-type-${slot.type}` : '';
  // A slot can technically be 'occupied' with no matching `vehicle` for a split second during a state
  // transition (e.g. right after markExit clears the vehicle but before the slot's status catches up),
  // so this whole block guards on `vehicle` being present and falls back to the plain slot-code label.
  const VehicleIcon = vehicle ? VEHICLE_ICON[vehicle.vehicleType] || FaCar : null;
  const vehicleColor = vehicle ? VEHICLE_ICON_COLOR[vehicle.vehicleType] || VEHICLE_ICON_COLOR.Sedan : null;

  // Rich hover tooltip content — slot code, status, floor, and (for open
  // slots) an estimated walking distance from the entrance, matching the
  // "Slot A-24 / Available / Floor 2 / 38m from entrance" reference. Uses a
  // literal newline per line + `white-space: pre-line` in CSS (see
  // .parking-slot[data-tip]::after in parking.css) instead of a JS tooltip
  // library, so it stays cheap to render across a 100-cell grid.
  const statusLabel = slot.status.charAt(0).toUpperCase() + slot.status.slice(1);
  const tipLines = [`Slot ${slot.code}`, vehicle ? `${statusLabel} · ${vehicle.vehicleNumber}` : statusLabel, floorLabel];
  if (slot.status === 'available') tipLines.push(`${estimateWalk(slot).meters}m from entrance`);
  if (slot.type !== 'standard') tipLines.push(slot.type === 'ev' ? 'EV charging' : slot.type === 'accessible' ? 'Accessible' : 'Cycle parking');
  const tip = tipLines.filter(Boolean).join('\n');
  // Screen-reader label reuses the same real information as the visual
  // tooltip above (code, status + vehicle if occupied, floor, walking
  // distance if available, special type) instead of the bare "Slot X,
  // status" this used to carry — see frontend/docs/UX_UI_AUDIT.md §4.1: the
  // grid communicates status primarily through color/shape, so without a
  // full label a screen reader user got almost nothing from ~400 cells.
  // Comma-joined (not the tooltip's newline-separated form) so it reads as
  // one natural sentence rather than announcing line breaks.
  const ariaLabel = tipLines.filter(Boolean).join(', ');
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      // Build up the final class string from: base slot class, status class,
      // optional type class, and optional selected/highlighted/synced
      // modifiers. `synced` (distinct blue pulse, see parking.css) briefly
      // flashes when this exact slot's status just changed because of a
      // cross-tab sync (see ParkingContext's 'storage' event effect) — a
      // different visual cue from `highlighted` (amber pulse, used for
      // "Find My Car"/search deep-links), so the two aren't confused.
      className={`parking-slot ${statusClass}${typeClass}${isSelected ? ' selected' : ''}${isHighlighted ? ' highlighted' : ''}${isSynced ? ' synced' : ''}${readOnly ? ' readonly' : ''}`}
      // In read-only mode (customer-facing map, see AvailabilityChargesPage) there's no side panel or
      // modals to open, so clicking is a deliberate no-op rather than calling onSelect with nothing to do.
      onClick={readOnly ? undefined : () => onSelect(slot)}
      // Framer Motion micro-interactions: slightly enlarge + raise above neighbors on hover, shrink
      // briefly on click/tap for tactile feedback. Skipped in read-only mode so the map doesn't invite
      // clicks that don't lead anywhere, and skipped entirely when the user prefers reduced motion
      // (frontend/docs/UX_UI_AUDIT.md §4.2) — this is the highest-traffic animated component in the
      // app (rendered ~400x per floor), so it's the highest-value place to honor that setting.
      whileHover={readOnly || prefersReducedMotion ? undefined : { scale: 1.08, zIndex: 2 }}
      whileTap={readOnly || prefersReducedMotion ? undefined : { scale: 0.95 }}
      // `layout` lets Framer Motion animate this cell smoothly if its
      // position/size changes (e.g. grid re-flow) instead of snapping.
      layout
      data-tip={tip}
      aria-label={ariaLabel}
      tabIndex={readOnly ? -1 : 0}
    >
      {/* Corner type badge: only shown on EMPTY slots of a special type. Once a vehicle is parked here,
          the centered vehicle icon below already communicates the slot's purpose (a parked bicycle icon
          IS the "this is a free cycle bay" signal), so we don't stack a redundant badge on top of it. */}
      {!vehicle && slot.type === 'ev' && <FiZap className="slot-type-icon" size={10} />}
      {!vehicle && slot.type === 'accessible' && <FaWheelchair className="slot-type-icon" size={9} />}
      {!vehicle && slot.type === 'cycle' && <FaBicycle className="slot-type-icon" size={9} />}

      {VehicleIcon ? (
        // Occupied + resolved vehicle: draw the actual parked vehicle (car/bike/cycle silhouette,
        // colored per-type) with the slot code as a small caption underneath, instead of the code alone.
        <>
          <VehicleIcon className="slot-vehicle-icon" size={14} color={vehicleColor} />
          <span className="slot-code-sub">{slot.code}</span>
        </>
      ) : (
        <span>{slot.code}</span>
      )}
    </motion.button>
  );
}
