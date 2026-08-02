// Billing.jsx
// Shown right after a vehicle exits: displays the generated bill and lets
// staff download it as a PDF receipt.

import { Modal, Button, Table } from 'react-bootstrap';
import { FaDownload, FaCheckCircle } from 'react-icons/fa';
import { downloadBillPDF } from '../Utils/pdfExport';

export default function Billing({ bill, onClose }) {
  if (!bill) return null;

  return (
    <Modal show={!!bill} onHide={onClose} centered size="md">
      <Modal.Header closeButton className="bg-success text-white">
        <Modal.Title>
          <FaCheckCircle className="me-2" />
          Payment Complete
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="text-center mb-3">
          <h5 className="fw-bold mb-0">MallPark</h5>
          <div className="text-muted small">MallPark Parking Receipt</div>
        </div>
        <Table borderless size="sm" className="mb-0">
          <tbody>
            <tr><td className="text-muted">Bill Number</td><td className="text-end fw-semibold">{bill.billNumber}</td></tr>
            <tr><td className="text-muted">Date</td><td className="text-end">{new Date(bill.exitTime).toLocaleDateString()}</td></tr>
            <tr><td className="text-muted">Customer Name</td><td className="text-end">{bill.customerName}</td></tr>
            <tr><td className="text-muted">Phone Number</td><td className="text-end">{bill.phoneNumber}</td></tr>
            <tr><td className="text-muted">Vehicle Number</td><td className="text-end">{bill.vehicleNumber}</td></tr>
            <tr><td className="text-muted">Vehicle Type</td><td className="text-end">{bill.vehicleType}</td></tr>
            <tr><td className="text-muted">Parking Slot</td><td className="text-end">{bill.slotId} ({bill.floor})</td></tr>
            <tr><td className="text-muted">Entry Time</td><td className="text-end">{new Date(bill.arrivalTime).toLocaleString()}</td></tr>
            <tr><td className="text-muted">Exit Time</td><td className="text-end">{new Date(bill.exitTime).toLocaleString()}</td></tr>
            <tr><td className="text-muted">Total Duration</td><td className="text-end">{bill.durationLabel}</td></tr>
            <tr className="border-top">
              <td className="fw-bold pt-2">Parking Charges</td>
              <td className="text-end fw-bold pt-2 fs-5 text-success">₹{bill.amount}</td>
            </tr>
          </tbody>
        </Table>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onClose}>
          Close
        </Button>
        <Button variant="primary" onClick={() => downloadBillPDF(bill)}>
          <FaDownload className="me-1" />
          Download PDF
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
