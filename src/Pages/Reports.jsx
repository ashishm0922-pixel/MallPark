// Reports.jsx
// Analytics page: quick stats, Chart.js visualizations, full history table
// and an "Export Excel" button that writes parking_records.xlsx.

import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Table } from 'react-bootstrap';
import { Pie, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { FaFileExcel } from 'react-icons/fa';
import Navbar from '../Components/Navbar';
import { getSlots, getHistory, initStorage } from '../Utils/storage';
import { exportToExcel } from '../Utils/excelExport';

ChartJS.register(ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

const FLOOR_ORDER = ['Basement', 'Ground Floor', 'Floor 1', 'Floor 2', 'Floor 3'];

export default function Reports() {
  const [slots, setSlots] = useState([]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    initStorage();
    setSlots(getSlots());
    setHistory(getHistory());
  }, []);

  const occupied = slots.filter((s) => s.status === 'occupied').length;
  const available = slots.length - occupied;

  const floorNames = FLOOR_ORDER.filter((f) => slots.some((s) => s.floor === f));
  const floorCounts = floorNames.map(
    (f) =>
      history.filter((h) => h.floor === f).length +
      slots.filter((s) => s.floor === f && s.status === 'occupied').length
  );

  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
  const dailyRevenue = days.map((d) =>
    history.filter((h) => h.date === d).reduce((sum, h) => sum + h.amount, 0)
  );

  const vehicleTypes = ['Car', 'Bike', 'SUV', 'EV'];
  const vehicleTypeCounts = vehicleTypes.map((t) => history.filter((h) => h.vehicleType === t).length);

  const mostUsedFloor =
    floorNames.length && Math.max(...floorCounts) > 0
      ? floorNames[floorCounts.indexOf(Math.max(...floorCounts))]
      : '-';

  const today = new Date().toISOString().split('T')[0];
  const todaysVehicleCount = history.filter((h) => h.date === today).length;
  const totalRevenue = history.reduce((s, h) => s + h.amount, 0);
  const monthlyRevenue = history
    .filter((h) => new Date(h.date).getMonth() === new Date().getMonth())
    .reduce((s, h) => s + h.amount, 0);

  return (
    <div>
      <Navbar />
      <Container fluid className="p-4">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <h4 className="fw-bold mb-0">Reports &amp; Analytics</h4>
          <Button variant="success" onClick={() => exportToExcel(history)}>
            <FaFileExcel className="me-2" />
            Export Excel
          </Button>
        </div>

        <Row className="g-3 mb-4">
          <Col md={3} sm={6}>
            <Card className="shadow-sm border-0 p-3 text-center h-100">
              <div className="text-muted small">Today's Vehicles</div>
              <div className="fs-3 fw-bold">{todaysVehicleCount}</div>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="shadow-sm border-0 p-3 text-center h-100">
              <div className="text-muted small">Monthly Revenue</div>
              <div className="fs-3 fw-bold">₹{monthlyRevenue.toLocaleString()}</div>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="shadow-sm border-0 p-3 text-center h-100">
              <div className="text-muted small">Most Used Floor</div>
              <div className="fs-3 fw-bold">{mostUsedFloor}</div>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="shadow-sm border-0 p-3 text-center h-100">
              <div className="text-muted small">Total Revenue</div>
              <div className="fs-3 fw-bold">₹{totalRevenue.toLocaleString()}</div>
            </Card>
          </Col>
        </Row>

        <Row className="g-4 mb-4">
          <Col md={4}>
            <Card className="shadow-sm border-0 p-3 h-100">
              <Card.Title className="fs-6 fw-semibold">Occupied vs Available</Card.Title>
              <Pie
                data={{
                  labels: ['Occupied', 'Available'],
                  datasets: [{ data: [occupied, available], backgroundColor: ['#dc3545', '#198754'] }],
                }}
              />
            </Card>
          </Col>
          <Col md={4}>
            <Card className="shadow-sm border-0 p-3 h-100">
              <Card.Title className="fs-6 fw-semibold">Floor-wise Parking</Card.Title>
              <Bar
                data={{
                  labels: floorNames,
                  datasets: [{ label: 'Vehicles Parked', data: floorCounts, backgroundColor: '#0d6efd' }],
                }}
                options={{ plugins: { legend: { display: false } } }}
              />
            </Card>
          </Col>
          <Col md={4}>
            <Card className="shadow-sm border-0 p-3 h-100">
              <Card.Title className="fs-6 fw-semibold">Vehicle Type Split</Card.Title>
              <Pie
                data={{
                  labels: vehicleTypes,
                  datasets: [
                    { data: vehicleTypeCounts, backgroundColor: ['#0d6efd', '#fd7e14', '#6f42c1', '#20c997'] },
                  ],
                }}
              />
            </Card>
          </Col>
        </Row>

        <Row className="g-4 mb-4">
          <Col md={12}>
            <Card className="shadow-sm border-0 p-3">
              <Card.Title className="fs-6 fw-semibold">Daily Revenue (Last 7 Days)</Card.Title>
              <Line
                data={{
                  labels: days.map((d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })),
                  datasets: [
                    {
                      label: 'Revenue (₹)',
                      data: dailyRevenue,
                      borderColor: '#0d6efd',
                      backgroundColor: 'rgba(13,110,253,0.15)',
                      fill: true,
                      tension: 0.3,
                    },
                  ],
                }}
              />
            </Card>
          </Col>
        </Row>

        <Card className="shadow-sm border-0">
          <Card.Header className="fw-semibold bg-white">All Parking History</Card.Header>
          <Card.Body className="p-0" style={{ maxHeight: 400, overflowY: 'auto' }}>
            <Table responsive hover className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>Bill No</th>
                  <th>Vehicle</th>
                  <th>Customer</th>
                  <th>Slot</th>
                  <th>Floor</th>
                  <th>Duration</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {[...history].reverse().map((r) => (
                  <tr key={r.billNumber}>
                    <td>{r.billNumber}</td>
                    <td>{r.vehicleNumber}</td>
                    <td>{r.customerName}</td>
                    <td>{r.slotId}</td>
                    <td>{r.floor}</td>
                    <td>{r.durationHours}h</td>
                    <td>₹{r.amount}</td>
                    <td>{r.date}</td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-3">
                      No parking history yet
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
