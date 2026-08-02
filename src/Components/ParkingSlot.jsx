// ParkingSlot.jsx
// A single clickable slot cell in the parking layout grid.
// Colors: Green = Available, Red = Occupied, Blue = Reserved, Yellow = EV Charging

import { FaBolt, FaCar, FaMotorcycle } from 'react-icons/fa';

export default function ParkingSlot({ slot, onClick }) {
  let className = 'parking-slot';
  if (slot.status === 'occupied') className += ' slot-occupied';
  else if (slot.status === 'reserved') className += ' slot-reserved';
  else if (slot.type === 'EV') className += ' slot-ev';
  else className += ' slot-available';

  return (
    <button type="button" className={className} onClick={() => onClick(slot)} title={slot.id}>
      <div className="slot-id">{slot.id}</div>
      <div className="slot-icon">
        {slot.type === 'EV' && <FaBolt />}
        {slot.status === 'occupied' &&
          (slot.vehicle?.vehicleType === 'Bike' ? <FaMotorcycle /> : <FaCar />)}
      </div>
    </button>
  );
}
