// Central constants for SmartPark AI

export const FLOORS = [
  { id: 'ground', label: 'Ground Floor', short: 'G', level: 0 },
  { id: 'p1', label: 'Level P1', short: 'P1', level: 1 },
  { id: 'p2', label: 'Level P2', short: 'P2', level: 2 },
  { id: 'p3', label: 'Level P3', short: 'P3', level: 3 },
];

export const ROWS = ['A', 'B', 'C', 'D'];
export const SLOTS_PER_ROW = 25;

export const SLOT_STATUS = {
  AVAILABLE: 'available',
  OCCUPIED: 'occupied',
  RESERVED: 'reserved',
  ACCESSIBLE: 'accessible',
  EV: 'ev',
};

export const SLOT_STATUS_META = {
  available: { label: 'Available', color: 'var(--slot-available)', badge: 'badge-available' },
  occupied: { label: 'Occupied', color: 'var(--slot-occupied)', badge: 'badge-occupied' },
  reserved: { label: 'Reserved', color: 'var(--slot-reserved)', badge: 'badge-reserved' },
  accessible: { label: 'Accessible', color: 'var(--slot-accessible)', badge: 'badge-accessible' },
  ev: { label: 'EV Charging', color: 'var(--slot-ev)', badge: 'badge-ev' },
};

export const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Bike', 'Luxury', 'EV'];

export const ROLES = {
  EMPLOYEE: 'employee',
  MANAGER: 'manager',
  CUSTOMER: 'customer',
};

export const HOURLY_RATE = 40; // ₹ first hour
export const ADDITIONAL_HOURLY_RATE = 30; // ₹ every additional hour

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'Grid', path: '/app/dashboard', roles: ['employee', 'manager'] },
  { id: 'layout', label: 'Parking Layout', icon: 'Layout', path: '/app/parking', roles: ['employee', 'manager'] },
  { id: 'search', label: 'Vehicle Search', icon: 'Search', path: '/app/search', roles: ['employee', 'manager'] },
  { id: 'find', label: 'Find Vehicle', icon: 'Locate', path: '/app/find', roles: ['employee', 'manager'] },
  { id: 'analytics', label: 'Analytics', icon: 'Chart', path: '/app/analytics', roles: ['employee', 'manager'] },
  { id: 'employees', label: 'Employees', icon: 'Users', path: '/app/employees', roles: ['manager'] },
  { id: 'notifications', label: 'Notifications', icon: 'Bell', path: '/app/notifications', roles: ['employee', 'manager'] },
  { id: 'settings', label: 'Settings', icon: 'Settings', path: '/app/settings', roles: ['employee', 'manager'] },
  { id: 'help', label: 'Help', icon: 'Help', path: '/app/help', roles: ['employee', 'manager'] },
];

export const CUSTOMER_NAV_ITEMS = [
  { id: 'availability', label: 'Availability', icon: 'Grid', path: '/customer/availability' },
  { id: 'charges', label: 'Parking Charges', icon: 'Wallet', path: '/customer/charges' },
  { id: 'find', label: 'Find My Car', icon: 'Locate', path: '/customer/find' },
  { id: 'ticket', label: 'Digital Ticket', icon: 'Ticket', path: '/customer/ticket' },
  { id: 'history', label: 'Parking History', icon: 'Clock', path: '/customer/history' },
  { id: 'navigation', label: 'Mall Navigation', icon: 'Map', path: '/customer/navigation' },
];

export const CHART_COLORS = {
  primary: '#3B82F6',
  accent: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  purple: '#A855F7',
  cyan: '#22D3EE',
  muted: '#94A3B8',
};

export const CHART_PALETTE = ['#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#22D3EE', '#EF4444'];

export const STORAGE_KEYS = {
  AUTH: 'smartpark_auth',
  PARKING: 'smartpark_parking_state',
  NOTIFICATIONS: 'smartpark_notifications',
  THEME: 'smartpark_theme',
  SETTINGS: 'smartpark_settings',
};
