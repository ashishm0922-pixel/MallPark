import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { NotificationProvider } from '../context/NotificationContext';
import { ParkingProvider } from '../context/ParkingContext';
import { SimulationProvider } from '../context/SimulationContext';
import { UIProvider } from '../context/UIContext';

/**
 * Central composition root for every context provider in SmartPark AI.
 * Order matters: Notification must wrap Parking (parking actions raise
 * notifications), and Parking must wrap Simulation (the simulation engine
 * drives parking state).
 */
export function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <ParkingProvider>
            <SimulationProvider>
              <UIProvider>{children}</UIProvider>
            </SimulationProvider>
          </ParkingProvider>
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
