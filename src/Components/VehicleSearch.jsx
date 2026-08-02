// VehicleSearch.jsx
// Lets staff search for a currently parked vehicle by number or phone,
// and exit it from here (calculates duration/fee and triggers billing).

import { useState, useEffect } from 'react';
import { Card, Form, Button, Table, Badge, InputGroup } from 'react-bootstrap';
import { FaSearch, FaSignOutAlt } from 'react-icons/fa';
import { calculateDuration } from '../Utils/feeCalculator';

export default function VehicleSearch({ slots, onExit, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const runSearch = (q) => {
    const term = q.trim().toLowerCase();
    setSearched(!!term);
    if (!term) {
      setResults([]);
      return;
    }
    const matched = slots.filter(
      (s) =>
        s.vehicle &&
        (s.vehicle.vehicleNumber.toLowerCase().includes(term) ||
          s.vehicle.ownerPhone.includes(term))
    );
    setResults(matched);
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      runSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, slots]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <Card className="shadow-sm border-0 mb-4">
      <Card.Header className="bg-white fw-semibold">
        <FaSearch className="me-2" />
        Search Vehicle (Number or Phone)
      </Card.Header>
      <Card.Body>
        <Form onSubmit={handleSubmit} className="mb-3">
          <InputGroup>
            <Form.Control
              placeholder="e.g. MH12AB1234 or 9876543210"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button type="submit" variant="primary">
              Search
            </Button>
          </InputGroup>
        </Form>

        {results.length > 0 ? (
          <Table hover responsive className="align-middle">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Owner</th>
                <th>Slot</th>
                <th>Floor</th>
                <th>Arrival</th>
                <th>Duration</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {results.map((s) => (
                <tr key={s.id}>
                  <td className="fw-semibold">
                    {s.vehicle.vehicleNumber}
                    <div className="small text-muted">{s.vehicle.vehicleType}</div>
                  </td>
                  <td>
                    {s.vehicle.ownerName}
                    <div className="small text-muted">{s.vehicle.ownerPhone}</div>
                  </td>
                  <td>{s.id}</td>
                  <td>{s.floor}</td>
                  <td>{new Date(s.vehicle.arrivalTime).toLocaleString()}</td>
                  <td>{calculateDuration(s.vehicle.arrivalTime, new Date().toISOString()).label}</td>
                  <td>
                    <Badge bg="danger">Parked</Badge>
                  </td>
                  <td>
                    <Button size="sm" variant="outline-danger" onClick={() => onExit(s.id)}>
                      <FaSignOutAlt className="me-1" />
                      Exit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          searched && <p className="text-muted mb-0">No matching parked vehicle found.</p>
        )}
      </Card.Body>
    </Card>
  );
}
