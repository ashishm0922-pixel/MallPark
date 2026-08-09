/**
 * EmployeesPage — rendered at "/app/employees" (see App.jsx), guarded by a nested
 * `<ProtectedRoute allowedRoles={['manager']}>`, so only the "manager" role can view it.
 *
 * Purpose: a read-only staff directory/roster showing each parking attendant's on-duty status,
 * assigned floor, shift, today's performance stats, and contact info.
 *
 * Note: this page has no context hooks and no live/derived state — it simply renders the static
 * seed file src/data/employees.json (there are only 2 seeded employees per the current data set).
 * Nothing here is wired to ParkingContext, so "vehiclesHandledToday" etc. are canned demo numbers,
 * not computed from live vehicle assignments.
 *
 * Key dependencies:
 *   - employeesSeed (data/employees.json) — the static list of employee records rendered below.
 *   - GlassCard (components/common/) — frosted-glass card wrapper per employee.
 *   - initials() (utils/format.js) — turns a full name into avatar initials (e.g. "Rahul Sharma" -> "RS").
 */
import { FiPhone, FiMail, FiStar } from 'react-icons/fi';
import employeesSeed from '../data/employees.json';
import GlassCard from '../components/common/GlassCard';
import { initials } from '../utils/format';

export default function EmployeesPage() {
  return (
    <div className="employees-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Team</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Parking floor staff</h2>
        {/* Count how many seeded employees currently have status === 'on-duty' vs. the total */}
        <p style={{ fontSize: '0.9rem' }}>{employeesSeed.filter((e) => e.status === 'on-duty').length} of {employeesSeed.length} attendants on duty right now.</p>
      </div>

      <div className="employees-grid">
        {/* delay={i * 0.05} staggers each card's entrance animation by index */}
        {employeesSeed.map((emp, i) => (
          <GlassCard key={emp.id} className="employee-card" delay={i * 0.05}>
            <div className="employee-card-head">
              <span className="avatar" style={{ background: emp.avatarColor, width: 46, height: 46, fontSize: '0.9rem' }}>
                {initials(emp.name)}
              </span>
              <span className={`employee-status-dot ${emp.status}`} title={emp.status === 'on-duty' ? 'On duty' : 'Off duty'} />
            </div>
            <h3>{emp.name}</h3>
            <p className="employee-role">{emp.role}</p>
            <span className="badge badge-neutral employee-badge">{emp.badge}</span>

            <div className="employee-meta">
              <div><span>Floor</span><strong>{emp.assignedFloor}</strong></div>
              <div><span>Shift</span><strong>{emp.shift}</strong></div>
            </div>

            <div className="employee-stats">
              <div><strong>{emp.vehiclesHandledToday}</strong><span>Vehicles today</span></div>
              <div><strong>{emp.avgAssignTime}m</strong><span>Avg. assign time</span></div>
              <div><strong className="employee-rating"><FiStar size={13} /> {emp.rating}</strong><span>Rating</span></div>
            </div>

            <div className="employee-contact">
              <span><FiPhone size={13} /> {emp.phone}</span>
              <span><FiMail size={13} /> {emp.email}</span>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
