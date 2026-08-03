import { SLOT_STATUS_META } from '../../constants';

const ORDER = ['available', 'occupied', 'reserved', 'accessible', 'ev'];

export default function ParkingLegend() {
  return (
    <div className="parking-legend">
      {ORDER.map((key) => (
        <div className="parking-legend-item" key={key}>
          <span className="dot" style={{ background: SLOT_STATUS_META[key].color }} />
          {SLOT_STATUS_META[key].label}
        </div>
      ))}
    </div>
  );
}
