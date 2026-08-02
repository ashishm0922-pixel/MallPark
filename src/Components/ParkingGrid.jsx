// ParkingGrid.jsx
// Shows the mall's floors as tabs, each containing a grid of parking slots.
// Clicking a slot opens a modal with its full details.

import { useState } from 'react';
import { Tabs, Tab, Modal, Badge, Button, Row, Col } from 'react-bootstrap';
import ParkingSlot from './ParkingSlot';
import { calculateDuration } from '../Utils/feeCalculator';

const FLOOR_ORDER = ['Basement', 'Ground Floor', 'Floor 1', 'Floor 2', 'Floor 3'];

export default function ParkingGrid({ slots }) {
  const floors = FLOOR_ORDER.filter((f) => slots.some((s) => s.floor === f));
  const [activeFloor, setActiveFloor] = useState(floors[0] || 'Basement');
  const [selectedSlot, setSelectedSlot] = useState(null);

  return (
    <>
      <div className="d-flex flex-wrap gap-3 mb-3 legend">
        <span><span className="legend-dot slot-available" /> Available</span>
        <span><span className="legend-dot slot-occupied" /> Occupied</span>
        <span><span className="legend-dot slot-reserved" /> Reserved</span>
        <span><span className="legend-dot slot-ev" /> EV Charging</span>
      </div>

      <Tabs activeKey={activeFloor} onSelect={setActiveFloor} className="mb-3 mallpark-tabs">
        {floors.map((floor) => (
          <Tab eventKey={floor} title={floor} key={floor}>
            <div className="parking-grid">
              {slots
                .filter((s) => s.floor === floor)
                .map((slot) => (
                  <ParkingSlot key={slot.id} slot={slot} onClick={setSelectedSlot} />
                ))}
            </div>
          </Tab>
        ))}
      </Tabs>

      <Modal show={!!selectedSlot} onHide={() => setSelectedSlot(null)} centered>
        {selectedSlot && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>Slot {selectedSlot.id}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row className="mb-2">
                <Col xs={5} className="text-muted">Floor</Col>
                <Col>{selectedSlot.floor}</Col>
              </Row>
              <Row className="mb-2">
                <Col xs={5} className="text-muted">Slot Type</Col>
                <Col>{selectedSlot.type === 'EV' ? 'EV Charging' : 'Regular'}</Col>
              </Row>
              <Row className="mb-2">
                <Col xs={5} className="text-muted">Status</Col>
                <Col>
                  <Badge
                    bg={
                      selectedSlot.status === 'occupied'
                        ? 'danger'
                        : selectedSlot.status === 'reserved'
                        ? 'primary'
                        : 'success'
                    }
                  >
                    {selectedSlot.status.toUpperCase()}
                  </Badge>
                </Col>
              </Row>
              {selectedSlot.vehicle ? (
                <>
                  <Row className="mb-2">
                    <Col xs={5} className="text-muted">Vehicle Number</Col>
                    <Col>{selectedSlot.vehicle.vehicleNumber}</Col>
                  </Row>
                  <Row className="mb-2">
                    <Col xs={5} className="text-muted">Vehicle Type</Col>
                    <Col>{selectedSlot.vehicle.vehicleType}</Col>
                  </Row>
                  <Row className="mb-2">
                    <Col xs={5} className="text-muted">Owner Phone</Col>
                    <Col>{selectedSlot.vehicle.ownerPhone}</Col>
                  </Row>
                  <Row className="mb-2">
                    <Col xs={5} className="text-muted">Arrival Time</Col>
                    <Col>{new Date(selectedSlot.vehicle.arrivalTime).toLocaleString()}</Col>
                  </Row>
                  <Row className="mb-2">
                    <Col xs={5} className="text-muted">Departure Time</Col>
                    <Col>
                      {selectedSlot.vehicle.departureTime
                        ? new Date(selectedSlot.vehicle.departureTime).toLocaleString()
                        : '-'}
                    </Col>
                  </Row>
                  <Row className="mb-2">
                    <Col xs={5} className="text-muted">Duration So Far</Col>
                    <Col>
                      {calculateDuration(selectedSlot.vehicle.arrivalTime, new Date().toISOString()).label}
                    </Col>
                  </Row>
                </>
              ) : (
                <p className="text-muted mb-0">No vehicle currently assigned to this slot.</p>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setSelectedSlot(null)}>
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  );
}
