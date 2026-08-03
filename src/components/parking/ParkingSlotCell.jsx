import { motion } from 'framer-motion';
import { FiZap } from 'react-icons/fi';
import { FaWheelchair } from 'react-icons/fa';

const STATUS_CLASS = {
  available: 'slot-available',
  occupied: 'slot-occupied',
  reserved: 'slot-reserved',
};

export default function ParkingSlotCell({ slot, isSelected, isHighlighted, onSelect }) {
  const statusClass = STATUS_CLASS[slot.status] || 'slot-available';
  const typeClass = slot.type !== 'standard' ? ` slot-type-${slot.type}` : '';

  return (
    <motion.button
      type="button"
      className={`parking-slot ${statusClass}${typeClass}${isSelected ? ' selected' : ''}${isHighlighted ? ' highlighted' : ''}`}
      onClick={() => onSelect(slot)}
      whileHover={{ scale: 1.08, zIndex: 2 }}
      whileTap={{ scale: 0.95 }}
      layout
      title={`${slot.code} · ${slot.status}${slot.type !== 'standard' ? ` · ${slot.type}` : ''}`}
      aria-label={`Slot ${slot.code}, ${slot.status}`}
    >
      {slot.type === 'ev' && <FiZap className="slot-type-icon" size={10} />}
      {slot.type === 'accessible' && <FaWheelchair className="slot-type-icon" size={9} />}
      <span>{slot.code}</span>
    </motion.button>
  );
}
