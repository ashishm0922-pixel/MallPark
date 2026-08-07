/**
 * ParkingSlotCell
 * ---------------------------------------------------------------------------
 * A single clickable parking slot button — the smallest unit of the parking
 * grid "digital twin". Each slot is effectively a tiny state machine driven
 * entirely by props from ParkingContext's `floors` data:
 *   - status: 'available' | 'occupied' | 'reserved' (controls the base color/class)
 *   - type: 'standard' | 'accessible' | 'ev' (adds an icon + type-specific class)
 * Clicking a cell doesn't mutate state itself — it just reports the slot back
 * up via onSelect so the parent page can open SlotDetailsPanel.
 *
 * Used by: src/components/parking/ParkingGrid.jsx — one cell is rendered per
 * slot, per row, for the active floor.
 */
import { motion } from 'framer-motion';
import { FiZap } from 'react-icons/fi';
import { FaWheelchair } from 'react-icons/fa';

// Maps a slot's status to its base CSS class. Falls back to "available"
// styling below if status is ever something unexpected.
const STATUS_CLASS = {
  available: 'slot-available',
  occupied: 'slot-occupied',
  reserved: 'slot-reserved',
};

export default function ParkingSlotCell({ slot, isSelected, isHighlighted, isSynced, onSelect }) {
  const statusClass = STATUS_CLASS[slot.status] || 'slot-available';
  // Only add a type-specific class for non-standard slots (accessible/ev),
  // since "standard" has no special styling of its own.
  const typeClass = slot.type !== 'standard' ? ` slot-type-${slot.type}` : '';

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
      className={`parking-slot ${statusClass}${typeClass}${isSelected ? ' selected' : ''}${isHighlighted ? ' highlighted' : ''}${isSynced ? ' synced' : ''}`}
      onClick={() => onSelect(slot)}
      // Framer Motion micro-interactions: slightly enlarge + raise above
      // neighbors on hover, shrink briefly on click/tap for tactile feedback.
      whileHover={{ scale: 1.08, zIndex: 2 }}
      whileTap={{ scale: 0.95 }}
      // `layout` lets Framer Motion animate this cell smoothly if its
      // position/size changes (e.g. grid re-flow) instead of snapping.
      layout
      title={`${slot.code} · ${slot.status}${slot.type !== 'standard' ? ` · ${slot.type}` : ''}`}
      aria-label={`Slot ${slot.code}, ${slot.status}`}
    >
      {/* Type-driven icon: only one of these renders, based on slot.type */}
      {slot.type === 'ev' && <FiZap className="slot-type-icon" size={10} />}
      {slot.type === 'accessible' && <FaWheelchair className="slot-type-icon" size={9} />}
      <span>{slot.code}</span>
    </motion.button>
  );
}
