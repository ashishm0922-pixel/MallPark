// VehicleEntry.jsx
// Form used by staff to check a new vehicle into an available parking slot.

import { useState } from 'react';
import { Card, Form, Row, Col, Button, Alert } from 'react-bootstrap';
import { FaCarSide } from 'react-icons/fa';

const emptyForm = {
  vehicleNumber: '',
  vehicleType: 'Car',
  customerName: '',
  phoneNumber: '',
  slotId: '',
};

export default function VehicleEntry({ slots, onSubmitEntry }) {
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState(null);

  const availableSlots = slots.filter((s) => s.status === 'available');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.vehicleNumber || !form.customerName || !form.phoneNumber || !form.slotId) {
      setMessage({ type: 'danger', text: 'Please fill all fields and select a slot.' });
      return;
    }

    const vehicleNumber = form.vehicleNumber.toUpperCase();
    onSubmitEntry({
      ...form,
      vehicleNumber,
      arrivalTime: new Date().toISOString(),
    });

    setMessage({ type: 'success', text: `Vehicle ${vehicleNumber} assigned to slot ${form.slotId}.` });
    setForm(emptyForm);
  };

  return (
    <Card className="shadow-sm border-0 mb-4">
      <Card.Header className="bg-primary text-white fw-semibold">
        <FaCarSide className="me-2" />
        Vehicle Entry
      </Card.Header>
      <Card.Body>
        {message && (
          <Alert variant={message.type} onClose={() => setMessage(null)} dismissible>
            {message.text}
          </Alert>
        )}
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Label>Vehicle Number</Form.Label>
              <Form.Control
                name="vehicleNumber"
                value={form.vehicleNumber}
                onChange={handleChange}
                placeholder="e.g. MH12AB1234"
                required
              />
            </Col>
            <Col md={6}>
              <Form.Label>Vehicle Type</Form.Label>
              <Form.Select name="vehicleType" value={form.vehicleType} onChange={handleChange}>
                <option>Car</option>
                <option>Bike</option>
                <option>SUV</option>
                <option>EV</option>
              </Form.Select>
            </Col>
            <Col md={6}>
              <Form.Label>Customer Name</Form.Label>
              <Form.Control
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                placeholder="Full name"
                required
              />
            </Col>
            <Col md={6}>
              <Form.Label>Phone Number</Form.Label>
              <Form.Control
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={handleChange}
                placeholder="10-digit number"
                required
              />
            </Col>
            <Col md={6}>
              <Form.Label>Arrival Time</Form.Label>
              <Form.Control value={new Date().toLocaleString()} disabled />
            </Col>
            <Col md={6}>
              <Form.Label>Select Available Slot ({availableSlots.length} free)</Form.Label>
              <Form.Select name="slotId" value={form.slotId} onChange={handleChange} required>
                <option value="">Choose slot...</option>
                {availableSlots.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} - {s.floor}
                    {s.type === 'EV' ? ' (EV)' : ''}
                  </option>
                ))}
              </Form.Select>
            </Col>
          </Row>
          <Button type="submit" variant="success" className="mt-4 px-4 fw-semibold">
            Assign Slot &amp; Park Vehicle
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
}
