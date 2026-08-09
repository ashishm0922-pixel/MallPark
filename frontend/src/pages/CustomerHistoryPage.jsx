/**
 * CustomerHistoryPage — rendered at "/app/history" (see App.jsx), guarded by a nested
 * `<ProtectedRoute allowedRoles={['manager']}>`, so only the "manager" role can view it.
 *
 * Purpose: a searchable, exportable log of every past visit — every vehicle that has already exited
 * (and been billed). Distinct from VehicleSearchPage (which only searches CURRENTLY parked/reserved
 * vehicles): this is the historical record, for a manager reviewing past customers rather than staff
 * locating a car right now.
 *
 * Key dependencies:
 *   - useParking() from ParkingContext.jsx — `history` (populated by markExit() every time a vehicle
 *     exits; already newest-first, see markExit's setHistory).
 *   - employees.json — resolves each record's employeeId to a name for the "Handled By" column.
 *   - utils/pdf.js — createBrandedPdf/autoTable/stampFooter build the real, downloadable "Export PDF"
 *     of the (possibly filtered) table, entirely client-side.
 */
import { useMemo, useState } from 'react';
import { FiSearch, FiDownload, FiClock, FiDollarSign, FiTruck } from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import GlassCard from '../components/common/GlassCard';
import AnimatedNumber from '../components/common/AnimatedNumber';
import employeesSeed from '../data/employees.json';
import { formatCurrency, formatDate, formatTime, formatDuration } from '../utils/format';
import { createBrandedPdf, autoTable, stampFooter } from '../utils/pdf';

export default function CustomerHistoryPage() {
  // history: every past visit (see ParkingContext.markExit) — plain array, newest exit first.
  const { history } = useParking();
  const [query, setQuery] = useState(''); // free-text filter box, matched against vehicle/owner/slot/floor

  // Case-insensitive substring match across the fields a manager would actually search by.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (h) =>
        h.vehicleNumber.toLowerCase().includes(q) ||
        h.owner.toLowerCase().includes(q) ||
        h.slotCode.toLowerCase().includes(q) ||
        h.floorLabel.toLowerCase().includes(q)
    );
  }, [history, query]);

  // Summary stats always reflect the FULL history (not the filtered view) — these are "how's the mall
  // doing overall" numbers, not "how's my search doing" numbers.
  const totalRevenue = useMemo(() => history.reduce((sum, h) => sum + (h.amount || 0), 0), [history]);
  const avgStayMins = history.length ? Math.round(history.reduce((sum, h) => sum + h.durationMins, 0) / history.length) : 0;

  // Employee records are static seed data (not live context state), same lookup pattern as
  // SlotDetailsPanel's "Employee" row.
  function employeeName(id) {
    return employeesSeed.find((e) => e.id === id)?.name || '—';
  }

  /**
   * Builds a real, downloadable PDF of the currently-visible (filtered) table using jsPDF's autoTable
   * plugin, then saves it — a genuine file download, not a stub. Exports whatever's on screen right
   * now, so a manager can search first ("just this vehicle number" / "just today") and export exactly
   * that slice instead of always getting the entire history.
   */
  function exportPdf() {
    const doc = createBrandedPdf(
      'Customer History',
      `${filtered.length} record${filtered.length === 1 ? '' : 's'}${query ? ` · filtered by "${query}"` : ''}`
    );
    autoTable(doc, {
      startY: 30,
      head: [['Vehicle', 'Owner', 'Type', 'Floor / Slot', 'Arrival', 'Exit', 'Duration', 'Amount', 'Handled By']],
      body: filtered.map((h) => [
        h.vehicleNumber,
        h.owner,
        h.vehicleType,
        `${h.floorLabel} · ${h.slotCode}`,
        `${formatDate(h.arrivalTime)} ${formatTime(h.arrivalTime)}`,
        `${formatDate(h.exitTime)} ${formatTime(h.exitTime)}`,
        formatDuration(h.durationMins),
        formatCurrency(h.amount),
        employeeName(h.employeeId),
      ]),
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 8, cellPadding: 2.5 },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { left: 14, right: 14 },
    });
    stampFooter(doc);
    doc.save(`Smartpark-Customer-History-${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  return (
    <div className="history-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Manager Only</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Customer history</h2>
        <p style={{ fontSize: '0.9rem' }}>Every past visit, logged and billed automatically the moment a vehicle exits.</p>
      </div>

      <div className="live-stats-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <GlassCard className="live-stat-card">
          <span className="live-stat-icon" style={{ color: 'var(--primary)', background: 'rgba(59,130,246,.14)' }}><FiTruck size={20} /></span>
          <div><strong><AnimatedNumber value={history.length} /></strong><span>Total visits</span></div>
        </GlassCard>
        <GlassCard className="live-stat-card" delay={0.06}>
          <span className="live-stat-icon" style={{ color: 'var(--accent)', background: 'rgba(16,185,129,.14)' }}><FiDollarSign size={20} /></span>
          <div><strong>{formatCurrency(totalRevenue)}</strong><span>Total revenue</span></div>
        </GlassCard>
        <GlassCard className="live-stat-card" delay={0.12}>
          <span className="live-stat-icon" style={{ color: 'var(--warning)', background: 'rgba(245,158,11,.14)' }}><FiClock size={20} /></span>
          <div><strong>{history.length ? formatDuration(avgStayMins) : '—'}</strong><span>Avg. stay</span></div>
        </GlassCard>
      </div>

      <div className="history-toolbar">
        <div className="search-input-wrap">
          <FiSearch size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by vehicle number, owner, or slot…"
          />
        </div>
        <button className="btn btn-primary" onClick={exportPdf} disabled={!filtered.length}>
          <FiDownload size={16} /> Export PDF
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="popover-empty" style={{ padding: 'var(--space-6) 0' }}>
          {history.length === 0
            ? 'No visits recorded yet — this fills in automatically as vehicles exit.'
            : `No matches for "${query}".`}
        </p>
      ) : (
        <div className="history-table-wrap card border-0 shadow-sm">
          <table className="history-table table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Owner</th>
                <th>Type</th>
                <th>Floor / Slot</th>
                <th>Arrival</th>
                <th>Exit</th>
                <th>Duration</th>
                <th>Amount</th>
                <th>Handled By</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((h) => (
                <tr key={h.id}>
                  <td>{h.vehicleNumber}</td>
                  <td>{h.owner}</td>
                  <td>{h.vehicleType}</td>
                  <td>{h.floorLabel} · {h.slotCode}</td>
                  <td>{formatDate(h.arrivalTime)}, {formatTime(h.arrivalTime)}</td>
                  <td>{formatDate(h.exitTime)}, {formatTime(h.exitTime)}</td>
                  <td>{formatDuration(h.durationMins)}</td>
                  <td>{formatCurrency(h.amount)}</td>
                  <td>{employeeName(h.employeeId)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
