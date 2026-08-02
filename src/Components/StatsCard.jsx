// StatsCard.jsx
// Small reusable dashboard metric card.

import { Card } from 'react-bootstrap';

export default function StatsCard({ icon, label, value, color = 'primary' }) {
  return (
    <Card className="stats-card shadow-sm border-0 h-100">
      <Card.Body className="d-flex align-items-center">
        <div className={`stats-icon bg-${color}-subtle text-${color} me-3`}>{icon}</div>
        <div>
          <div className="stats-value">{value}</div>
          <div className="stats-label text-muted">{label}</div>
        </div>
      </Card.Body>
    </Card>
  );
}
