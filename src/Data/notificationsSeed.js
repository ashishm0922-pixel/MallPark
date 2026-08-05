import { generateId } from '../utils/id';

export const NOTIFICATION_TYPES = {
  ENTRY: 'entry',
  EXIT: 'exit',
  VIP: 'vip',
  EV: 'ev',
  CAPACITY: 'capacity',
  EMERGENCY: 'emergency',
  SYSTEM: 'system',
};

export const NOTIFICATION_META = {
  entry: { label: 'Vehicle Entered', color: 'var(--accent)', icon: 'ArrowDownCircle' },
  exit: { label: 'Vehicle Exited', color: 'var(--primary)', icon: 'ArrowUpCircle' },
  vip: { label: 'VIP Reservation', color: 'var(--warning)', icon: 'Star' },
  ev: { label: 'EV Charging', color: 'var(--purple)', icon: 'Zap' },
  capacity: { label: 'Capacity Alert', color: 'var(--danger)', icon: 'AlertTriangle' },
  emergency: { label: 'Emergency Alert', color: 'var(--danger)', icon: 'Siren' },
  system: { label: 'System', color: 'var(--text-secondary)', icon: 'Info' },
};

function minsAgo(mins) {
  return new Date(Date.now() - mins * 60000).toISOString();
}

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
