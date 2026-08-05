import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ParkingLayoutPage from './pages/ParkingLayoutPage';
import VehicleSearchPage from './pages/VehicleSearchPage';
import AnalyticsPage from './pages/AnalyticsPage';
import EmployeesPage from './pages/EmployeesPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import AppLayout from './components/layout/AppLayout';
import CustomerLayout from './components/layout/CustomerLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AvailabilityChargesPage from './pages/customer/AvailabilityChargesPage';
import FindCarPage from './pages/customer/FindCarPage';
import TicketPage from './pages/customer/TicketPage';
import { useAuth } from './context/AuthContext';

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
  return <Navigate to={user?.role === 'manager' ? 'analytics' : 'dashboard'} replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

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
