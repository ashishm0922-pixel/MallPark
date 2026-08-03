import { useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { useParking } from '../../context/ParkingContext';
import FindMyCarResult from '../../components/parking/FindMyCarResult';

export default function FindCarPage() {
  const { findVehicles, findSlot } = useParking();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);

  const results = query.trim() ? findVehicles(query) : [];
  const top = results[0];
  const located = top ? findSlot(top.slotId) : null;

  return (
    <div className="customer-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 560 }}>
        <span className="eyebrow">Find My Car</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Where did I park?</h2>
        <p style={{ fontSize: '0.9rem' }}>Enter your vehicle number to see your floor, slot, and walking route.</p>
      </div>

      <form className="search-input-wrap" onSubmit={(e) => { e.preventDefault(); setSearched(true); }} style={{ maxWidth: 460, marginBottom: 'var(--space-6)' }}>
        <FiSearch size={18} />
        <input value={query} onChange={(e) => { setQuery(e.target.value); setSearched(false); }} placeholder="e.g. MH12 AB 1234" />
      </form>

      {searched && !top && <p className="popover-empty">We couldn't find that vehicle number. Please check with a parking attendant.</p>}

      {top && located && (
        <div style={{ maxWidth: 460 }}>
          <FindMyCarResult vehicle={top} slot={located.slot} floor={located.floor} />
        </div>
      )}
    </div>
  );
}
