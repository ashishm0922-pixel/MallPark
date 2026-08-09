/**
 * FindCarPage — rendered at "/customer/find" (see App.jsx). Guarded by
 * `<ProtectedRoute allowedRoles={['customer']}>` on the parent "/customer" route.
 *
 * Purpose: lets a customer type in their vehicle number and see exactly where their car is parked
 * (floor, slot, and a walking-route hint), via the FindMyCarResult component. This is the customer
 * counterpart to the staff-facing VehicleSearchPage, but simpler (single result, no "locate on map" jump).
 *
 * Key dependencies:
 *   - useParking() from ParkingContext.jsx — `findVehicles(query)` searches the live `vehicles` map;
 *     `findSlot(slotId)` resolves the matched vehicle's slotId to its actual {slot, floor}.
 *   - FindMyCarResult (components/parking/) — renders the floor/slot/route result card.
 */
import { useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { useParking } from '../../context/ParkingContext';
import FindMyCarResult from '../../components/parking/FindMyCarResult';

export default function FindCarPage() {
  const { findVehicles, findSlot } = useParking();
  const [query, setQuery] = useState('');
  // Tracks whether the user has actually submitted the form yet, so we don't show a "not found"
  // message before they've searched (and typing again resets it — see the input's onChange below).
  const [searched, setSearched] = useState(false);

  // Live search as the query changes; only search once there's non-whitespace input.
  const results = query.trim() ? findVehicles(query) : [];
  const top = results[0]; // only the best/first match is shown (this page assumes one vehicle per customer)
  const located = top ? findSlot(top.slotId) : null;

  return (
    <div className="customer-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 560 }}>
        <span className="eyebrow">Find My Car</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Where did I park?</h2>
        <p style={{ fontSize: '0.9rem' }}>Enter your vehicle number to see your floor, slot, and walking route.</p>
      </div>

      {/* Submitting the form marks `searched=true` (to allow the "not found" message below); typing again clears it */}
      <form className="search-input-wrap" onSubmit={(e) => { e.preventDefault(); setSearched(true); }} style={{ maxWidth: 460, marginBottom: 'var(--space-6)' }}>
        <FiSearch size={18} />
        <input value={query} onChange={(e) => { setQuery(e.target.value); setSearched(false); }} placeholder="e.g. MH12 AB 1234" />
      </form>

      {/* Only show the "not found" message after an explicit search attempt with no match */}
      {searched && !top && <p className="popover-empty">We couldn't find that vehicle number. Please check with a parking attendant.</p>}

      {top && located && (
        <div style={{ maxWidth: 460 }}>
          <FindMyCarResult vehicle={top} slot={located.slot} floor={located.floor} />
        </div>
      )}
    </div>
  );
}
