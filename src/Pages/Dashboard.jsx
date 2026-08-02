// Dashboard.jsx
// Landing page after login: key metrics + recent exit activity.

import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table } from 'react-bootstrap';
import { FaParking, FaCheckCircle, FaCar, FaCalendarDay, FaRupeeSign, FaBolt } from 'react-icons/fa';
import Navbar from '../Components/Navbar';
import StatsCard from '../Components/StatsCard';
import { getSlots, getHistory, initStorage } from '../Utils/storage';

export default function Dashboard() {
  const [slots, setSlots] = useState([]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    initStorage();
    setSlots(getSlots());
    setHistory(getHistory());
  }, []);

  const total = slots.length;
  const occupied = slots.filter((s) => s.status === 'occupied').length;
  const available = slots.filter((s) => s.status === 'available').length;
  const evCount = slots.filter((s) => s.type === 'EV').length;

  const today = new Date().toISOString().split('T')[0];
  const todayHistoryCount = history.filter((h) => h.date === today).length;
  const todayCurrentlyParked = slots.filter(
    (s) => s.vehicle && s.vehicle.arrivalTime.split('T')[0] === today
  ).length;
  const todaysVehicles = todayHistoryCount + todayCurrentlyParked;

  const totalRevenue = history.reduce((sum, h) => sum + h.amount, 0);

  const recentActivity = [...history]
    .sort((a, b) => new Date(b.exitTime) - new Date(a.exitTime))
    .slice(0, 8);

  return (
    <div>
      <Navbar />
      <Container fluid className="p-4">
        <h4 className="fw-bold mb-4">Dashboard Overview</h4>

        <Row className="g-3 mb-4">
          <Col md={4} lg={2}>
            <StatsCard icon={<FaParking size={22} />} label="Total Slots" value={total} color="primary" />
          </Col>
          <Col md={4} lg={2}>
            <StatsCard icon={<FaCheckCircle size={22} />} label="Available Slots" value={available} color="success" />
          </Col>
          <Col md={4} lg={2}>
            <StatsCard icon={<FaCar size={22} />} label="Occupied Slots" value={occupied} color="danger" />
          </Col>
          <Col md={4} lg={2}>
            <StatsCard icon={<FaCalendarDay size={22} />} label="Today's Vehicles" value={todaysVehicles} color="info" />
          </Col>
          <Col md={4} lg={2}>
            <StatsCard
              icon={<FaRupeeSign size={22} />}
              label="Total Revenue"
              value={`₹${totalRevenue.toLocaleString()}`}
              color="warning"
            />
          </Col>
          <Col md={4} lg={2}>
            <StatsCard icon={<FaBolt size={22} />} label="EV Parking Count" value={evCount} color="secondary" />
          </Col>
        </Row>

        <Card className="shadow-sm border-0">
          <Card.Header className="fw-semibold bg-white">Recent Exit Activity</Card.Header>
          <Card.Body className="p-0">
            <Table responsive hover className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>Bill No</th>
                  <th>Vehicle</th>
                  <th>Slot</th>
                  <th>Duration</th>
                  <th>Amount</th>
                  <th>Exit Time</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((r) => (
                  <tr key={r.billNumber}>
                    <td>{r.billNumber}</td>
                    <td>{r.vehicleNumber}</td>
                    <td>{r.slotId}</td>
                    <td>{r.durationHours}h</td>
                    <td>₹{r.amount}</td>
                    <td>{new Date(r.exitTime).toLocaleString()}</td>
                  </tr>
                ))}
                {recentActivity.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-3">
                      No activity yet
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}
