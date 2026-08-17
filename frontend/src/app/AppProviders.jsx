import { useState, useEffect } from 'react';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { NotificationProvider } from '../context/NotificationContext';
import { ParkingProvider } from '../context/ParkingContext';
import { SimulationProvider } from '../context/SimulationContext';
import { UIProvider } from '../context/UIContext';
import LoadingScreen3D from '../components/parking3d/LoadingScreen3D';

/**
 * Central composition root for every context provider in MallPark.
 * Includes 3D loading screen preloader on initial page load.
 */
export function AppProviders({ children }) {
  const [loading, setLoading] = useState(true);

  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <ParkingProvider>
            <SimulationProvider>
              <UIProvider>
                {loading && <LoadingScreen3D onComplete={() => setLoading(false)} />}
                {children}
              </UIProvider>
            </SimulationProvider>
          </ParkingProvider>
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
