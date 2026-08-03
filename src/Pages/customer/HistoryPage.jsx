import { useParking } from '../../context/ParkingContext';
import GlassCard from '../../components/common/GlassCard';
import { formatCurrency, formatDate, formatTime, formatDuration } from '../../utils/format';

export default function HistoryPage() {
  const { history } = useParking();

  return (
    <div className="customer-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Parking History</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Recent parking activity</h2>
        <p style={{ fontSize: '0.9rem' }}>A live feed of completed parking sessions across the mall.</p>
      </div>

      <GlassCard hover={false} style={{ padding: 0, overflow: 'hidden' }}>
        <div className="history-table-wrap scrollbar-thin">
          <table className="history-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Floor / Slot</th>
                <th>Entry</th>
                <th>Exit</th>
                <th>Duration</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {history.slice(0, 40).map((h) => (
                <tr key={h.id}>
                  <td>{h.vehicleNumber}</td>
                  <td>{h.floorLabel} · {h.slotCode}</td>
                  <td>{formatTime(h.arrivalTime)}, {formatDate(h.arrivalTime)}</td>
                  <td>{formatTime(h.exitTime)}</td>
                  <td>{formatDuration(h.durationMins)}</td>
                  <td>{formatCurrency(h.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!history.length && <p className="popover-empty" style={{ padding: 'var(--space-6)' }}>No completed sessions yet — check back once vehicles start exiting.</p>}
        </div>
      </GlassCard>
    </div>
  );
}
