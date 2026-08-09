// ============================================================================
// constants/index.js
// ----------------------------------------------------------------------------
// Central "config" module for Smartpark. It holds all the hard-coded,
// rarely-changing values that many parts of the app need to agree on: the
// list of floors, how many rows/slots exist, the vocabulary of slot statuses,
// vehicle types, user roles, pricing, navigation menus, chart colors, and the
// localStorage key names used for persistence.
//
// WHY THIS FILE EXISTS: without a single source of truth, every component
// would hard-code its own copy of "floor ids" or "hourly rate", and changing
// one thing (e.g. adding a floor) would require hunting through the whole
// codebase. Everything here is imported, never computed at runtime.
//
// WHERE IT'S USED (non-exhaustive, confirmed via repo-wide search):
// - context/ParkingContext.jsx, context/SimulationContext.jsx,
//   context/AuthContext.jsx, context/ThemeContext.jsx,
//   context/NotificationContext.jsx — read STORAGE_KEYS, SLOT_STATUS,
//   MAX_OCCUPANCY_RATIO for persistence keys and business rules.
// - data/parkingSeed.js — uses FLOORS, ROWS, SLOTS_PER_ROW, SLOT_STATUS,
//   MAX_OCCUPANCY_RATIO, RESERVED_SHARE to generate the mock parking layout.
// - components/layout/Sidebar.jsx, CustomerSidebar.jsx, AppLayout.jsx,
//   CustomerLayout.jsx, common/CommandPalette.jsx — use NAV_ITEMS /
//   CUSTOMER_NAV_ITEMS to render navigation menus.
// - components/parking/* (grid, legend, modals) and
//   components/common/StatusBadge.jsx — use SLOT_STATUS / SLOT_STATUS_META
//   to color and label slots.
// - components/charts/* — use CHART_COLORS / CHART_PALETTE for Recharts
//   series colors.
// - utils/format.js — uses HOURLY_RATE / ADDITIONAL_HOURLY_RATE to compute
//   parking fees.
// ============================================================================

export const FLOORS = [
  { id: 'ground', label: 'Ground Floor', short: 'G', level: 0 },
  { id: 'p1', label: 'Level P1', short: 'P1', level: 1 },
  { id: 'p2', label: 'Level P2', short: 'P2', level: 2 },
  { id: 'p3', label: 'Level P3', short: 'P3', level: 3 },
];

// Row letters used on every floor (A-D), and how many numbered slots exist
// per row. Together with FLOORS these define the shape of the whole parking
// grid: 4 floors x 4 rows x 25 slots = 400 total slots.
export const ROWS = ['A', 'B', 'C', 'D'];
export const SLOTS_PER_ROW = 25;

// The finite set of states a single parking slot can be in. Using an object
// of string constants (instead of raw strings scattered everywhere) avoids
// typos like 'occupeid' silently breaking comparisons.
export const SLOT_STATUS = {
  AVAILABLE: 'available',
  OCCUPIED: 'occupied',
  RESERVED: 'reserved',
  ACCESSIBLE: 'accessible',
  EV: 'ev',
  CYCLE: 'cycle',
};

// Display metadata (label / CSS color variable / badge class) keyed by
// SLOT_STATUS value. Components look up `SLOT_STATUS_META[slot.status]`
// instead of hard-coding label/color pairs in JSX.
export const SLOT_STATUS_META = {
  available: { label: 'Available', color: 'var(--slot-available)', badge: 'badge-available' },
  occupied: { label: 'Occupied', color: 'var(--slot-occupied)', badge: 'badge-occupied' },
  reserved: { label: 'Reserved', color: 'var(--slot-reserved)', badge: 'badge-reserved' },
  accessible: { label: 'Accessible', color: 'var(--slot-accessible)', badge: 'badge-accessible' },
  ev: { label: 'EV Charging', color: 'var(--slot-ev)', badge: 'badge-ev' },
  // Dedicated bicycle parking — see CYCLE_SLOTS_PER_GROUND_FLOOR below and
  // data/parkingSeed.js's slotType() for where these 20 slots actually get
  // carved out on the ground floor. Free of charge — see utils/format.js's
  // calculateFee(), which returns 0 whenever vehicleType === 'Cycle'.
  cycle: { label: 'Cycle Parking (Free)', color: 'var(--slot-cycle)', badge: 'badge-cycle' },
};

// The vehicle categories the app understands, used in forms/dropdowns and
// in the random mock-data generators. 'Cycle' is free to park (see
// utils/format.js's calculateFee) and is routed by recommendSlot() toward
// the dedicated cycle bays on the ground floor (see CYCLE_SLOTS_PER_GROUND_FLOOR).
export const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Bike', 'Luxury', 'EV', 'Cycle'];

// How many slots on the Ground Floor are permanently carved out as
// free, dedicated cycle parking (see data/parkingSeed.js's slotType()).
export const CYCLE_SLOTS_PER_GROUND_FLOOR = 20;

// The three user roles the app supports. Roles gate which routes/nav items
// a logged-in user can see (see ProtectedRoute and NAV_ITEMS below).
export const ROLES = {
  EMPLOYEE: 'employee',
  MANAGER: 'manager',
  CUSTOMER: 'customer',
};

// Simple flat pricing model used by utils/format.js -> calculateFee():
// the first hour (or part of it) costs HOURLY_RATE, every additional hour
// costs ADDITIONAL_HOURLY_RATE.
export const HOURLY_RATE = 40; // ₹ first hour
export const ADDITIONAL_HOURLY_RATE = 30; // ₹ every additional hour

// Occupancy guardrails — the digital twin should always read as "busy but never full."
export const MAX_OCCUPANCY_RATIO = 0.7; // occupied slots never exceed 70% of a floor/the mall
export const RESERVED_SHARE = 0.06; // reserved stays a small, realistic slice (~6%)

// Percentage (0-100, matches stats.occupancyRate's units) at which
// ParkingContext fires a "capacity" notification warning that the mall is
// getting full. Set below MAX_OCCUPANCY_RATIO*100 (70) so the warning has
// room to show before the hard 70% ceiling is actually reached.
export const CAPACITY_ALERT_THRESHOLD = 65;

// Sidebar / command-palette navigation entries for the staff app (employees +
// managers). Each item's `roles` array is checked against the logged-in
// user's role so managers and employees see different menus from the same
// list (e.g. only managers see "Employees").
export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'Grid', path: '/app/dashboard', roles: ['employee'] },
  { id: 'layout', label: 'Parking Layout', icon: 'Layout', path: '/app/parking', roles: ['employee', 'manager'] },
  { id: 'search', label: 'Vehicle Search', icon: 'Search', path: '/app/search', roles: ['employee', 'manager'] },
  { id: 'analytics', label: 'Analytics', icon: 'Chart', path: '/app/analytics', roles: ['employee', 'manager'] },
  { id: 'employees', label: 'Employees', icon: 'Users', path: '/app/employees', roles: ['manager'] },
  { id: 'history', label: 'Customer History', icon: 'History', path: '/app/history', roles: ['manager'] },
  { id: 'notifications', label: 'Notifications', icon: 'Bell', path: '/app/notifications', roles: ['employee', 'manager'] },
  { id: 'settings', label: 'Settings', icon: 'Settings', path: '/app/settings', roles: ['employee', 'manager'] },
];

// Navigation entries for the customer-facing portal (a separate, simpler
// menu from NAV_ITEMS since customers don't need dashboards/employee tools).
export const CUSTOMER_NAV_ITEMS = [
  { id: 'overview', label: 'Availability & Charges', icon: 'Layers', path: '/customer/overview' },
  { id: 'find', label: 'Find My Car', icon: 'Locate', path: '/customer/find' },
  { id: 'ticket', label: 'Digital Ticket', icon: 'Ticket', path: '/customer/ticket' },
];

// Named colors handed to Recharts components (components/charts/*) so every
// chart in the app uses a consistent palette instead of ad-hoc hex codes.
export const CHART_COLORS = {
  primary: '#3B82F6',
  accent: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  purple: '#A855F7',
  cyan: '#22D3EE',
  muted: '#94A3B8',
};

// Ordered list version of the same palette, handy for charts that need to
// cycle through colors by array index (e.g. pie chart slices).
export const CHART_PALETTE = ['#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#22D3EE', '#EF4444'];

// The localStorage key names every context uses when calling
// loadState/saveState (utils/storage.js). Centralizing them here prevents
// two different contexts from accidentally colliding on the same key.
export const STORAGE_KEYS = {
  AUTH: 'smartpark_auth',
  PARKING: 'smartpark_parking_state',
  NOTIFICATIONS: 'smartpark_notifications',
  THEME: 'smartpark_theme',
  SETTINGS: 'smartpark_settings',
  // JWT issued by the real backend (see src/services/api.js) - separate from
  // AUTH above, which is the local "session" object used by the pre-existing
  // localStorage-only auth engine.
  API_TOKEN: 'smartpark_api_token',
};
