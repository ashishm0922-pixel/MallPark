// pdfExport.js
// Generates a downloadable PDF parking receipt using jsPDF.

import jsPDF from 'jspdf';

export function downloadBillPDF(bill) {
  const doc = new jsPDF();
  let y = 22;

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('MallPark', 105, y, { align: 'center' });

  y += 8;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('MallPark Parking Receipt', 105, y, { align: 'center' });

  y += 8;
  doc.setLineWidth(0.4);
  doc.line(20, y, 190, y);

  y += 10;
  doc.setFontSize(11);

  const rows = [
    ['Bill Number', bill.billNumber],
    ['Date', new Date(bill.exitTime).toLocaleDateString()],
    ['Customer Name', bill.customerName],
    ['Phone Number', bill.phoneNumber],
    ['Vehicle Number', bill.vehicleNumber],
    ['Vehicle Type', bill.vehicleType],
    ['Parking Slot', `${bill.slotId} (${bill.floor})`],
    ['Entry Time', new Date(bill.arrivalTime).toLocaleString()],
    ['Exit Time', new Date(bill.exitTime).toLocaleString()],
    ['Total Duration', bill.durationLabel],
  ];

  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}:`, 25, y);
    doc.setFont('helvetica', 'normal');
    doc.text(String(value), 95, y);
    y += 8;
  });

  y += 3;
  doc.line(20, y, 190, y);

  y += 12;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Parking Charges:', 25, y);
  doc.text(`Rs. ${bill.amount}`, 160, y);

  y += 20;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.text('Thank you for parking with MallPark!', 105, y, { align: 'center' });

  doc.save(`${bill.billNumber}.pdf`);
}
