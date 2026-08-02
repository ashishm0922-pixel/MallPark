// excelExport.js
// Exports the full parking history to an Excel (.xlsx) file using the
// "xlsx" library, as required for MallPark's record keeping.

import * as XLSX from 'xlsx';

export function exportToExcel(history) {
  const rows = history.map((r) => ({
    'Vehicle Number': r.vehicleNumber,
    'Customer Name': r.customerName,
    'Phone Number': r.phoneNumber,
    'Vehicle Type': r.vehicleType,
    'Parking Slot': r.slotId,
    Floor: r.floor,
    'Arrival Time': new Date(r.arrivalTime).toLocaleString(),
    'Exit Time': new Date(r.exitTime).toLocaleString(),
    'Duration (hrs)': r.durationHours,
    'Payment Amount (Rs)': r.amount,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 16 }, { wch: 20 }, { wch: 14 }, { wch: 12 }, { wch: 12 },
    { wch: 14 }, { wch: 20 }, { wch: 20 }, { wch: 14 }, { wch: 18 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Parking Records');
  XLSX.writeFile(workbook, 'parking_records.xlsx');
}
