import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import FindMyCarResult from '../components/parking/FindMyCarResult';

export default function FindVehiclePage() {
  const { findVehicles, findSlot } = useParking();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const navigate = useNavigate();

  const results = query.trim() ? findVehicles(query) : [];
  const top = results[0];
  const located = top ? findSlot(top.slotId) : null;

  function handleSubmit(e) {
    e.preventDefault();
    setSearched(true);
  }

  return (
    <div className="find-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 560 }}>
        <span className="eyebrow">Find Vehicle</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Help a customer locate their car</h2>
        <p style={{ fontSize: '0.9rem' }}>Enter a vehicle number to instantly show its floor, slot, and route.</p>
      </div>

      <form className="search-input-wrap" onSubmit={handleSubmit} style={{ maxWidth: 460, marginBottom: 'var(--space-6)' }}>
        <FiSearch size={18} />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSearched(false); }}
          placeholder="e.g. MH12 AB 1234"
        />
      </form>

      {searched && !top && (
        <p className="popover-empty">No vehicle found matching "{query}". Double-check the plate number.</p>
      )}

      {top && located && (
        <div style={{ maxWidth: 460 }}>
          <FindMyCarResult
            vehicle={top}
            slot={located.slot}
            floor={located.floor}
            onLocate={() => navigate(`/app/parking?floor=${located.floor.id}&slot=${located.slot.id}`)}
          />
        </div>
      )}
    </div>
  );
}
