// ============================================================================
// data/notificationsSeed.js
// ----------------------------------------------------------------------------
// Defines the vocabulary of notification "types" (entry/exit/vip/ev/etc.),
// their display metadata (label/color/icon), and a factory for the initial
// set of demo notifications shown when the app first loads (before any real
// simulated activity has happened).
//
// WHERE IT'S USED: context/NotificationContext.jsx imports
// `initialNotifications` as the fallback seed when localStorage has no
// saved notifications yet. `NOTIFICATION_TYPES`/`NOTIFICATION_META` are
// consumed by pages/NotificationsPage.jsx, components/dashboard/
// RecentActivity.jsx, components/layout/Topbar.jsx, and
// components/common/Toast.jsx to render notification icons/colors/labels.
// ============================================================================

import { generateId } from '../utils/id';

// The categories a notification can belong to. Matches the `type` field
// staff actions (assignVehicle, markExit, reserveSlot, etc. in
// ParkingContext) pass to notify().
export const NOTIFICATION_TYPES = {
  ENTRY: 'entry',
  EXIT: 'exit',
  VIP: 'vip',
  EV: 'ev',
  CAPACITY: 'capacity',
  EMERGENCY: 'emergency',
  SYSTEM: 'system',
};

// Display metadata (label / CSS color variable / icon name) keyed by
// notification type, mirroring the pattern used by SLOT_STATUS_META in
// constants/index.js — UI components look this up instead of hard-coding.
export const NOTIFICATION_META = {
  entry: { label: 'Vehicle Entered', color: 'var(--accent)', icon: 'ArrowDownCircle' },
  exit: { label: 'Vehicle Exited', color: 'var(--primary)', icon: 'ArrowUpCircle' },
  vip: { label: 'VIP Reservation', color: 'var(--warning)', icon: 'Star' },
  ev: { label: 'EV Charging', color: 'var(--purple)', icon: 'Zap' },
  capacity: { label: 'Capacity Alert', color: 'var(--danger)', icon: 'AlertTriangle' },
  emergency: { label: 'Emergency Alert', color: 'var(--danger)', icon: 'Siren' },
  system: { label: 'System', color: 'var(--text-secondary)', icon: 'Info' },
};

// Helper to produce an ISO timestamp string for "N minutes before now" —
// used so the seeded demo notifications look like they happened recently
// and in a believable chronological order, rather than all sharing one
// identical timestamp.
function minsAgo(mins) {
  return new Date(Date.now() - mins * 60000).toISOString();
}

/**
 * Builds the default list of notifications shown on first load (or whenever
 * localStorage has no saved notifications). This is a function (not a plain
 * array) so every call generates fresh ids via generateId() and fresh
 * relative timestamps via minsAgo() — calling it lazily inside
 * NotificationContext avoids baking in a stale "now" from whenever the
 * module was first imported.
 */
export function initialNotifications() {
  return [
    {
      id: generateId('ntf'),
      type: 'capacity',
      title: 'Level P2 Running Busy',
      message: 'P2 has crossed 65% occupancy. Consider redirecting incoming vehicles to P1 or P3.',
      timestamp: minsAgo(6),
      read: false,
    },
    {
      id: generateId('ntf'),
      type: 'vip',
      title: 'VIP Reservation Confirmed',
      message: 'Slot A3 on Ground Floor reserved for a VIP guest arriving at 5:30 PM.',
      timestamp: minsAgo(22),
      read: false,
    },
    {
      id: generateId('ntf'),
      type: 'ev',
      title: 'EV Charging Started',
      message: 'Tata Nexon EV began charging at slot D24, Level P3.',
      timestamp: minsAgo(35),
      read: true,
    },
    {
      id: generateId('ntf'),
      type: 'entry',
      title: 'Vehicle Entered',
      message: 'MH12 AB 4521 checked in and assigned to slot B14, Ground Floor.',
      timestamp: minsAgo(48),
      read: true,
    },
    {
      id: generateId('ntf'),
      type: 'exit',
      title: 'Vehicle Exited',
      message: 'KA05 CD 8890 exited from slot C7, Level P1. Fee collected: ₹100.',
      timestamp: minsAgo(64),
      read: true,
    },
    {
      id: generateId('ntf'),
      type: 'system',
      title: 'Shift Handover',
      message: 'Morning shift handed over to afternoon team. 3 attendants now on duty.',
      timestamp: minsAgo(120),
      read: true,
    },
  ];
}
