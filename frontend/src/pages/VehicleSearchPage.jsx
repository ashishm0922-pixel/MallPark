/**
 * VehicleSearchPage — rendered at "/app/search" (see App.jsx). No extra role guard beyond the outer
 * `allowedRoles={['employee', 'manager']}` on "/app", so both employees and managers can view it.
 *
 * Purpose: lets staff look up any currently parked or reserved vehicle by vehicle number, owner name,
 * or slot code, then jump straight to that vehicle's exact spot on the Parking Layout page.
 * Supports being deep-linked with a `?q=...` URL query param (e.g. from a global search bar elsewhere
 * in the app) which pre-fills the search box.
 *
 * Key dependencies:
 *   - useParking() from ParkingContext.jsx — `findVehicles(query)` searches the live `vehicles` map
 *     (matching vehicle number/owner/slot code/floor label); `findSlot(slotId)` resolves a vehicle's
 *     slotId to its actual {slot, floor} objects within the live `floors` state.
 *   - react-router-dom's useSearchParams (reads the `?q=` URL param) and useNavigate (to jump to
 *     ParkingLayoutPage with `floor`/`slot` query params so it can highlight that exact slot).
 *   - StatusBadge (components/common/) to show each result's parked/reserved status.
 */
import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiMapPin, FiTruck, FiUser } from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import StatusBadge from '../components/common/StatusBadge';
import GlassCard from '../components/common/GlassCard';
import { formatTime, formatDuration, minutesSince } from '../utils/format';

export default function VehicleSearchPage() {
  // findVehicles: live text search over ParkingContext's `vehicles` map. findSlot: resolves a slotId to {slot, floor}.
  const { findVehicles, findSlot } = useParking();
  const [searchParams] = useSearchParams();
  // Seed the search box from the `?q=` URL param (if the page was opened via a deep link), else start empty.
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const navigate = useNavigate();

  // Keeps the search box in sync if the `?q=` URL param changes after the page has already mounted
  // (e.g. navigating here again from a different search shortcut while already on this page).
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setQuery(q);
  }, [searchParams]);

  // Re-run the live search whenever the query text changes (or the search function identity changes).
  const results = useMemo(() => findVehicles(query), [query, findVehicles]);

  // "Locate" button handler — finds which floor/slot the vehicle occupies and navigates to the
  // Parking Layout page with query params that tell it which floor to show and which slot to highlight.
  function handleLocate(vehicle) {
    const located = findSlot(vehicle.slotId);
    if (!located) return;
    navigate(`/app/parking?floor=${located.floor.id}&slot=${located.slot.id}`);
  }

  return (
    <div className="search-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Vehicle Search</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Find any vehicle in seconds</h2>
        <p style={{ fontSize: '0.9rem' }}>Search by vehicle number, owner name, or slot code across every floor.</p>
      </div>

      <div className="search-input-wrap">
        <FiSearch size={18} />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try MH12 AB 1234, Aarav Sharma, or B14…"
        />
      </div>

      {query.trim().length > 0 && results.length > 0 && (
        <p className="search-results-count"><FiTruck size={12} /> {results.length} vehicle{results.length === 1 ? '' : 's'} found</p>
      )}

      <div className="search-results">
        <AnimatePresence>
          {results.map((vehicle, i) => {
            // Look up the vehicle's current floor/slot again here (for display: floor label, slot code, status)
            const located = findSlot(vehicle.slotId);
            return (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
              >
                <GlassCard className="search-result-card" hover={false}>
                  <div className="search-result-main">
                    <div className="search-result-icon"><FiTruck size={18} /></div>
                    <div>
                      <strong>{vehicle.vehicleNumber}</strong>
                      <p><FiUser size={12} /> {vehicle.owner} · {vehicle.vehicleType}</p>
                    </div>
                  </div>
                  <div className="search-result-meta">
                    <span>{located?.floor.label} · Slot {located?.slot.code}</span>
                    {vehicle.arrivalTime && located?.slot.status === 'occupied' && (
                      <span>Occupied for {formatDuration(minutesSince(vehicle.arrivalTime))}</span>
                    )}
                    {vehicle.arrivalTime && located?.slot.status !== 'occupied' && <span>Arrived {formatTime(vehicle.arrivalTime)}</span>}
                    <StatusBadge status={located?.slot.status} />
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleLocate(vehicle)}>
                    <FiMapPin size={14} /> Locate
                  </button>
                </GlassCard>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Two mutually exclusive empty states: "no matches" once the user has typed something, vs. the initial hint */}
        {query.trim().length > 0 && results.length === 0 && (
          <p className="popover-empty" style={{ padding: 'var(--space-6) 0' }}>No matches for "{query}".</p>
        )}
        {query.trim().length === 0 && (
          <p className="popover-empty" style={{ padding: 'var(--space-6) 0' }}>Start typing to search across all parked and reserved vehicles.</p>
        )}
      </div>
    </div>
  );
}
