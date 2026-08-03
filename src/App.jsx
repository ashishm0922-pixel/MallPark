import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ParkingLayoutPage from './pages/ParkingLayoutPage';
import VehicleSearchPage from './pages/VehicleSearchPage';
import FindVehiclePage from './pages/FindVehiclePage';
import AnalyticsPage from './pages/AnalyticsPage';
import EmployeesPage from './pages/EmployeesPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import HelpPage from './pages/HelpPage';
import AppLayout from './components/layout/AppLayout';
import CustomerLayout from './components/layout/CustomerLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AvailabilityPage from './pages/customer/AvailabilityPage';
import ChargesPage from './pages/customer/ChargesPage';
import FindCarPage from './pages/customer/FindCarPage';
import TicketPage from './pages/customer/TicketPage';
import HistoryPage from './pages/customer/HistoryPage';
import NavigationPage from './pages/customer/NavigationPage';

function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: '2rem' }}>404 — Page not found</h1>
      <a href="/" className="btn btn-primary">Back home</a>
    </div>
  );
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
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="parking" element={<ParkingLayoutPage />} />
        <Route path="search" element={<VehicleSearchPage />} />
        <Route path="find" element={<FindVehiclePage />} />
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
        <Route path="help" element={<HelpPage />} />
      </Route>

      <Route
        path="/customer"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="availability" replace />} />
        <Route path="availability" element={<AvailabilityPage />} />
        <Route path="charges" element={<ChargesPage />} />
        <Route path="find" element={<FindCarPage />} />
        <Route path="ticket" element={<TicketPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="navigation" element={<NavigationPage />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
