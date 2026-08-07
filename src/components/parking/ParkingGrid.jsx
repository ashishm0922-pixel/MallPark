/**
 * ParkingGrid
 * ---------------------------------------------------------------------------
 * Renders one floor's worth of parking slots (the "digital twin" grid) as
 * rows of ParkingSlotCell buttons, grouped by row letter (A-D). This is the
 * main visual piece of the parking layout — 100 slots per floor arranged in
 * rows, each slot individually clickable.
 *
 * Used by: src/pages/ParkingLayoutPage.jsx — shown below FloorTabs/
 * ParkingLegend; receives the currently active floor's data and forwards
 * slot selection up so the page can open SlotDetailsPanel / the assign or
 * reserve modals.
 */
import { useMemo } from 'react';
import { ROWS } from '../../constants';
import ParkingSlotCell from './ParkingSlotCell';

export default function ParkingGrid({ floor, selectedSlotId, highlightedSlotId, syncedSlotIds, onSelectSlot }) {
  // Group this floor's flat slot list into per-row arrays (e.g. { A: [...], B: [...] })
  // so we can render one row of cells per row letter. Recomputed only when
  // the floor object changes (e.g. switching floors, or a slot's status updates).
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
                // isSelected: this slot is the one currently open in SlotDetailsPanel
                isSelected={selectedSlotId === slot.id}
                // isHighlighted: this slot is being pointed out (e.g. from a
                // "Find My Car" or search result) independent of selection
                isHighlighted={highlightedSlotId === slot.id}
                // isSynced: this slot's status just changed because of a
                // cross-tab sync (see ParkingContext.syncedSlotIds) — briefly
                // true, cleared automatically a couple seconds later.
                isSynced={syncedSlotIds?.includes(slot.id)}
                onSelect={onSelectSlot}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
