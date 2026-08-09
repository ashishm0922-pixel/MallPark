// ============================================================================
// app/AppProviders.jsx
// ----------------------------------------------------------------------------
// The single composition root that wires up all 6 of Smartpark's React
// Context providers around the rest of the app. Exists so main.jsx doesn't
// need to know about — or manually nest — every individual context; it just
// wraps <App /> in one <AppProviders> component.
//
// WHERE IT'S USED: src/main.jsx renders <AppProviders><App /></AppProviders>
// as the very root of the React tree (inside <BrowserRouter>, outside
// <StrictMode> wrapping). Every page/component in the app that calls
// useAuth/useTheme/useNotifications/useParking/useSimulation/useUI is
// implicitly relying on this file having mounted the matching provider
// somewhere above it in the tree.
// ============================================================================

import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { NotificationProvider } from '../context/NotificationContext';
import { ParkingProvider } from '../context/ParkingContext';
import { SimulationProvider } from '../context/SimulationContext';
import { UIProvider } from '../context/UIContext';

/**
 * Central composition root for every context provider in Smartpark.
 * Order matters: Notification must wrap Parking (parking actions raise
 * notifications), and Parking must wrap Simulation (the simulation engine
 * drives parking state).
 *
 * Full reasoning for the nesting order, outermost to innermost:
 *   1. AuthProvider     — knows nothing about any other context; must be
 *                          available first since routing/redirects depend
 *                          on the logged-in user's role.
 *   2. ThemeProvider     — independent of Auth; app-wide display prefs.
 *   3. NotificationProvider — must be OUTSIDE (wrap around) ParkingProvider
 *                          because ParkingContext calls `useNotifications()`
 *                          internally (every parking action raises a
 *                          notification/toast). If NotificationProvider
 *                          were nested INSIDE ParkingProvider instead,
 *                          that useNotifications() call would fail (no
 *                          provider found above it).
 *   4. ParkingProvider   — must be OUTSIDE (wrap around) SimulationProvider
 *                          because SimulationContext calls `useParking()`
 *                          internally (the simulation engine reads/writes
 *                          parking state via assignVehicle/markExit/
 *                          recommendSlot). Same reasoning as above, one
 *                          level deeper.
 *   5. SimulationProvider — depends on both Parking and Notifications
 *                          existing above it; doesn't need to wrap anything
 *                          below it for consumers.
 *   6. UIProvider (innermost) — purely cosmetic/interaction state (sidebar,
 *                          command palette) that nothing else depends on,
 *                          so it can safely sit as the innermost layer.
 *
 * In short: if context B's provider calls `useX()` for context A inside its
 * own component body, then A's provider MUST be an ancestor of B's provider
 * in this tree — that's the rule driving this exact order.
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
