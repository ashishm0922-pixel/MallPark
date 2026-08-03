import { useMemo } from 'react';
import { ROWS } from '../../constants';
import ParkingSlotCell from './ParkingSlotCell';

export default function ParkingGrid({ floor, selectedSlotId, highlightedSlotId, onSelectSlot }) {
  const rows = useMemo(() => {
    const grouped = {};
    ROWS.forEach((r) => { grouped[r] = []; });
    floor.slots.forEach((slot) => grouped[slot.row].push(slot));
    return grouped;
  }, [floor]);

  return (
    <div className="parking-grid" role="grid" aria-label={`${floor.label} slot map`}>
      {ROWS.map((row) => (
        <div className="parking-row" key={row}>
          <span className="parking-row-label">{row}</span>
          <div className="parking-row-slots">
            {rows[row].map((slot) => (
              <ParkingSlotCell
                key={slot.id}
                slot={slot}
                isSelected={selectedSlotId === slot.id}
                isHighlighted={highlightedSlotId === slot.id}
                onSelect={onSelectSlot}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
