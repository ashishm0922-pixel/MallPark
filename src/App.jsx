// App.jsx
// Sets up client-side routing for MallPark. Dashboard, Parking and Reports
// are all protected and require a logged-in staff session.

import { Routes, Route } from 'react-router-dom';
import LoginPage from './Pages/LoginPage';
import Dashboard from './Pages/Dashboard';
import ParkingManagement from './Pages/ParkingManagement';
import Reports from './Pages/Reports';
import ProtectedRoute from './Components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/parking"
        element={
          <ProtectedRoute>
            <ParkingManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Reports />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
