/**
 * ParkingGrid
 * ---------------------------------------------------------------------------
 * Renders one floor's worth of parking slots (the "digital twin" grid) as
 * rows of ParkingSlotCell buttons, grouped by row letter (A-D). This is the
 * main visual piece of the parking layout — 100 slots per floor arranged in
 * rows, each slot individually clickable.
 *
 * Used by: src/pages/ParkingLayoutPage.jsx (staff digital twin) and
 * src/pages/customer/AvailabilityChargesPage.jsx (read-only customer map).
 * Both pass the currently active floor's data and forward slot selection up
 * so the staff page can open SlotDetailsPanel / the assign or reserve modals.
 */
import { useMemo } from 'react';
import { FiArrowDown, FiArrowUp } from 'react-icons/fi';
import { ROWS } from '../../constants';
import ParkingSlotCell from './ParkingSlotCell';

// Which row this floor's two-way drive aisle sits below — with 4 rows (A-D)
// this splits the floor into a realistic "two rows / aisle / two rows"
// double-loaded layout instead of 4 undifferentiated stripes, matching how a
// real parking level is actually organized around its drive lanes.
const LANE_AFTER_ROW = 'B';

export default function ParkingGrid({ floor, vehicles, selectedSlotId, highlightedSlotId, syncedSlotIds, onSelectSlot, readOnly }) {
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
    <div className="twin-frame">
      {/* Purely visual scaffold (no data behind it) that reads the grid below as an actual parking
          level — an entry lane at the top, a drive-aisle divider partway down, and an exit lane at the
          bottom — instead of a bare grid of colored boxes. */}
      <div className="twin-lane twin-lane-entry">
        <FiArrowDown size={13} /> <span>Entry</span>
      </div>
      <div className="parking-grid" role="grid" aria-label={`${floor.label} slot map`}>
        {ROWS.map((row) => (
          <div key={row}>
            <div className="parking-row">
              <span className="parking-row-label">{row}</span>
              <div className="parking-row-slots">
                {rows[row].map((slot) => (
                  <ParkingSlotCell
                    key={slot.id}
                    slot={slot}
                    floorLabel={floor.label}
                    // vehicle: the actual parked vehicle record for this slot (only meaningful when
                    // slot.status is 'occupied' and slot.vehicleId points at a real entry in the live
                    // `vehicles` map from ParkingContext) — lets ParkingSlotCell render a real car/bike/
                    // cycle icon for the vehicle that's actually parked there, instead of a flat color box.
                    vehicle={slot.vehicleId ? vehicles?.[slot.vehicleId] : null}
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
                    // readOnly: customer-facing usage (see AvailabilityChargesPage's map) — same visuals,
                    // but clicking a slot does nothing since customers don't get the staff side panel/modals.
                    readOnly={readOnly}
                  />
                ))}
              </div>
            </div>
            {row === LANE_AFTER_ROW && (
              <div className="twin-drive-lane" aria-hidden="true">
                <span>DRIVE LANE</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="twin-lane twin-lane-exit">
        <FiArrowUp size={13} /> <span>Exit</span>
      </div>
    </div>
  );
}
