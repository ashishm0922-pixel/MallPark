// ParkingManagement.jsx
// Main working page for staff: view the parking layout, check in new
// vehicles, and search + exit vehicles that are leaving.

import { useState, useEffect } from 'react';
import { Container, Tabs, Tab } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import ParkingGrid from '../Components/ParkingGrid';
import VehicleEntry from '../Components/VehicleEntry';
import VehicleSearch from '../Components/VehicleSearch';
import Billing from '../Components/Billing';
import { getSlots, saveSlots, addHistoryRecord, getNextBillNumber, initStorage } from '../Utils/storage';
import { calculateDuration, calculateFee } from '../Utils/feeCalculator';

export default function ParkingManagement() {
  const [slots, setSlots] = useState([]);
  const [bill, setBill] = useState(null);
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || '';
  const [activeTab, setActiveTab] = useState(initialQuery ? 'search' : 'grid');

  useEffect(() => {
    initStorage();
    setSlots(getSlots());
  }, []);

  useEffect(() => {
    if (initialQuery) setActiveTab('search');
  }, [initialQuery]);

  const refreshSlots = (updated) => {
    setSlots(updated);
    saveSlots(updated);
  };

  const handleEntry = (data) => {
    const updated = slots.map((s) =>
      s.id === data.slotId
        ? {
            ...s,
            status: 'occupied',
            vehicle: {
              vehicleNumber: data.vehicleNumber,
              vehicleType: data.vehicleType,
              ownerName: data.customerName,
              ownerPhone: data.phoneNumber,
              arrivalTime: data.arrivalTime,
              departureTime: null,
            },
          }
        : s
    );
    refreshSlots(updated);
  };

  const handleExit = (slotId) => {
    const slot = slots.find((s) => s.id === slotId);
    if (!slot || !slot.vehicle) return;

    const exitTime = new Date().toISOString();
    const { label } = calculateDuration(slot.vehicle.arrivalTime, exitTime);
    const { billableHours, amount } = calculateFee(slot.vehicle.arrivalTime, exitTime);
    const billNumber = getNextBillNumber();

    const record = {
      billNumber,
      vehicleNumber: slot.vehicle.vehicleNumber,
      customerName: slot.vehicle.ownerName,
      phoneNumber: slot.vehicle.ownerPhone,
      vehicleType: slot.vehicle.vehicleType,
      slotId: slot.id,
      floor: slot.floor,
      arrivalTime: slot.vehicle.arrivalTime,
      exitTime,
      durationHours: billableHours,
      durationLabel: label,
      amount,
      date: exitTime.split('T')[0],
    };
    addHistoryRecord(record);

    const updated = slots.map((s) => (s.id === slotId ? { ...s, status: 'available', vehicle: null } : s));
    refreshSlots(updated);
    setBill(record);
  };

  return (
    <div>
      <Navbar />
      <Container fluid className="p-4">
        <h4 className="fw-bold mb-4">Parking Management</h4>
        <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4 mallpark-tabs">
          <Tab eventKey="grid" title="Parking Layout">
            <ParkingGrid slots={slots} />
          </Tab>
          <Tab eventKey="entry" title="New Vehicle Entry">
            <VehicleEntry slots={slots} onSubmitEntry={handleEntry} />
          </Tab>
          <Tab eventKey="search" title="Search & Exit">
            <VehicleSearch slots={slots} onExit={handleExit} initialQuery={initialQuery} />
          </Tab>
        </Tabs>
      </Container>
      <Billing bill={bill} onClose={() => setBill(null)} />
    </div>
  );
}
