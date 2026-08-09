// ============================================================================
// utils/format.js
// ----------------------------------------------------------------------------
// Grab-bag of small, pure formatting/calculation helpers used throughout the
// UI: currency/number/date/time display strings, elapsed-time math, and the
// parking fee formula. Exists so every screen displays money/time the same
// way instead of each component calling Intl/Date APIs slightly differently.
//
// WHERE IT'S USED: context/ParkingContext.jsx (calculateFee, minutesSince —
// core billing logic when a vehicle exits), and many presentational
// components/pages such as pages/DashboardPage.jsx, pages/AnalyticsPage.jsx,
// pages/VehicleSearchPage.jsx, pages/customer/*, components/parking/*,
// components/charts/RevenueBarChart.jsx, components/landing/LiveStats.jsx,
// components/layout/Topbar.jsx (formatting stats/timestamps/prices for
// display).
// ============================================================================

import { HOURLY_RATE, ADDITIONAL_HOURLY_RATE } from '../constants';

/** Formats a number as Indian Rupees (e.g. 1250 -> "₹1,250"), no decimals. Falls back to 0 if amount is falsy/undefined. */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

/** Formats a large number compactly using Indian grouping (e.g. 125000 -> "1.25L"). Used for stat tiles where space is tight. */
export function formatCompactNumber(n) {
  return new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
}

/** Formats an ISO timestamp string as a localized clock time (e.g. "4:32 PM"). Returns an em-dash placeholder if no timestamp is given. */
export function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}

/** Formats an ISO timestamp string as a localized calendar date (e.g. "07 Aug 2026"). Returns an em-dash placeholder if no timestamp is given. */
export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Returns the whole number of minutes elapsed between the given ISO
 * timestamp and "now". Used to compute how long a vehicle has been parked.
 * Clamped to 0 so slightly-in-the-future timestamps (clock drift) never
 * produce a negative duration.
 */
export function minutesSince(iso) {
  if (!iso) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
}

/** Converts a raw minute count into a human-readable "Xh Ym" string (or just "Ym" if under an hour). */
export function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `${m}m`;
  return `${h}h ${m}m`;
}

/**
 * Calculates the parking fee owed for a vehicle that arrived at `arrivalIso`
 * and is being billed "now". Pricing model: the first hour (or any part of
 * it) costs HOURLY_RATE; each additional hour (or part of it) costs
 * ADDITIONAL_HOURLY_RATE. Minutes are rounded UP to the next whole hour via
 * Math.ceil so a 61-minute stay is billed as 2 hours, matching how real
 * parking lots typically charge.
 *
 * `vehicleType` is optional (existing callers that don't pass it keep
 * working exactly as before) — but if it's `'Cycle'`, this always returns 0.
 * Cycle parking is free, full stop, regardless of how long it's been
 * parked; this is the one place that rule is enforced, so every caller
 * (ParkingContext's markExit, SlotDetailsPanel's running-fee display, the
 * customer charges calculator) gets it consistently just by passing
 * vehicleType through.
 */
export function calculateFee(arrivalIso, vehicleType) {
  if (vehicleType === 'Cycle') return 0;
  const mins = minutesSince(arrivalIso);
  const hours = Math.max(1, Math.ceil(mins / 60)); // at least 1 hour is always charged
  if (hours <= 1) return HOURLY_RATE;
  return HOURLY_RATE + (hours - 1) * ADDITIONAL_HOURLY_RATE;
}

/** Builds up-to-2-letter initials from a full name (e.g. "Aarav Sharma" -> "AS"), used for avatar placeholders. */
export function initials(name = '') {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
