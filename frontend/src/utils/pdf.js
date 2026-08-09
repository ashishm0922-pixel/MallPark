// ============================================================================
// utils/pdf.js
// ----------------------------------------------------------------------------
// Small shared helper for generating real, downloadable PDF files entirely in
// the browser — no backend/server involved, since this app doesn't have one.
// Built on jsPDF (+ its autoTable plugin for tabular exports). Two consumers:
//   - components/parking/ExitReceiptModal.jsx — "Download PDF" on a single
//     vehicle's exit receipt.
//   - pages/CustomerHistoryPage.jsx — "Export PDF" of the full past-visits
//     table (manager-only).
// Both draw the same small branded header via pdfHeader() below so every
// exported document looks like it came from the same app, not two different
// ad-hoc layouts.
// ============================================================================

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Re-exported so callers don't need a second import just for the table helper.
export { autoTable };

/**
 * Creates a new jsPDF document and draws Smartpark's small branded header
 * banner (blue bar + wordmark + a right-aligned document title/subtitle) at
 * the top of the first page. Returns the doc so the caller can keep drawing
 * below it — callers should generally start their own content around y=34.
 */
export function createBrandedPdf(title, subtitle) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header banner
  doc.setFillColor(37, 99, 235); // matches --primary-dim
  doc.rect(0, 0, pageWidth, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('Smartpark', 14, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Digital Twin Parking System', 14, 19);

  if (title) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(title, pageWidth - 14, 13, { align: 'right' });
  }
  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(subtitle, pageWidth - 14, 19, { align: 'right' });
  }

  doc.setTextColor(15, 23, 42); // back to normal dark body text for whatever the caller draws next
  return doc;
}

/** Draws a small "Generated on <date/time>" footnote at the bottom-left of the current page — called once per exported PDF, after all other content. */
export function stampFooter(doc) {
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(`Generated ${new Date().toLocaleString('en-IN')}`, 14, pageHeight - 8);
}
