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
        <p style={{ fontSize: '0.9rem' }}>{employeesSeed.filter((e) => e.status === 'on-duty').length} of {employeesSeed.length} attendants on duty right now.</p>
      </div>

      <div className="employees-grid">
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
