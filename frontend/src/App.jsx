// ============================================================================
// App.jsx
// ----------------------------------------------------------------------------
// Defines every URL route in Smartpark and which component renders for
// each one. Splits into 3 top-level zones: (1) the public landing page at
// "/" — no auth required, and it's ALSO where sign-in happens now (see
// components/landing/HeroLoginPanel.jsx, rendered inside Hero — there is
// intentionally no separate "/login" route/page anymore), (2) the staff app
// under /app/* (employees and managers, wrapped in ProtectedRoute +
// AppLayout, with some routes further restricted to a single role), and
// (3) the customer portal under /customer/* (wrapped in ProtectedRoute +
// CustomerLayout). A catch-all route renders a 404 page for anything else.
//
// WHERE IT'S USED: src/main.jsx renders <App /> inside <AppProviders> inside
// <BrowserRouter> — this is the top-level routing component for the entire
// application.
// ============================================================================

import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import ParkingLayoutPage from './pages/ParkingLayoutPage';
import VehicleSearchPage from './pages/VehicleSearchPage';
import AnalyticsPage from './pages/AnalyticsPage';
import EmployeesPage from './pages/EmployeesPage';
import CustomerHistoryPage from './pages/CustomerHistoryPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import AppLayout from './components/layout/AppLayout';
import CustomerLayout from './components/layout/CustomerLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AvailabilityChargesPage from './pages/customer/AvailabilityChargesPage';
import FindCarPage from './pages/customer/FindCarPage';
import TicketPage from './pages/customer/TicketPage';
import { useAuth } from './context/AuthContext';

/** Simple fallback UI for any URL that doesn't match a defined route (the catch-all `path="*"` route below). Plain inline styles since this is a rarely-seen, standalone page. */
function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: '2rem' }}>404 — Page not found</h1>
      <a href="/" className="btn btn-primary">Back home</a>
    </div>
  );
}

/** Landing spot for bare "/app" — sends employees to their dashboard and managers straight to analytics. */
function AppIndexRedirect() {
  const { user } = useAuth();
  // Managers don't have a dedicated "Dashboard" nav item (see NAV_ITEMS in
  // constants/index.js — 'dashboard' is employee-only), so bare "/app" sends
  // them straight to Analytics instead; everyone else (employees) lands on
  // the dashboard.
  return <Navigate to={user?.role === 'manager' ? 'analytics' : 'dashboard'} replace />;
}

/**
 * Root routing component. Structure:
 *
 * - `/` — public, no auth required (LandingPage). Sign-in also happens here now,
 *   inside the Hero section's HeroLoginPanel — there's no separate "/login" route.
 *
 * - `/app/*` — the staff (employee/manager) app. The parent route is
 *   wrapped in <ProtectedRoute allowedRoles={['employee','manager']}> so
 *   any non-staff user (or logged-out visitor) gets redirected before
 *   AppLayout (the shared sidebar/topbar shell) even renders. Individual
 *   child routes add a SECOND, more specific <ProtectedRoute> layer where
 *   needed:
 *     - `dashboard` is wrapped again with allowedRoles={['employee']} —
 *       only employees see it (a manager hitting this URL gets bounced by
 *       ProtectedRoute's fallback logic to /app/analytics).
 *     - `employees` and `history` are wrapped with allowedRoles={['manager']} —
 *       only managers can manage staff or see the exportable customer history log.
 *     - `parking`, `search`, `analytics`, `notifications`, `settings` have
 *       no extra wrapper, so both employees and managers (anyone who
 *       already passed the outer /app guard) can see them.
 *   The bare `index` route (exact "/app") renders AppIndexRedirect, which
 *   picks a role-appropriate default landing page.
 *
 * - `/customer/*` — the customer portal, wrapped in
 *   <ProtectedRoute allowedRoles={['customer']}> around CustomerLayout.
 *   The bare index route redirects straight to "overview" (there's no
 *   separate landing page needed since customers have exactly 3 simple
 *   destinations).
 *
 * - `*` (catch-all) — anything not matched above renders NotFound.
 */
function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute allowedRoles={['employee', 'manager']}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AppIndexRedirect />} />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute allowedRoles={['employee']}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="parking" element={<ParkingLayoutPage />} />
        <Route path="search" element={<VehicleSearchPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route
          path="employees"
          element={
            <ProtectedRoute allowedRoles={['manager']}>
              <EmployeesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="history"
          element={
            <ProtectedRoute allowedRoles={['manager']}>
              <CustomerHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route
        path="/customer"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<AvailabilityChargesPage />} />
        <Route path="find" element={<FindCarPage />} />
        <Route path="ticket" element={<TicketPage />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
