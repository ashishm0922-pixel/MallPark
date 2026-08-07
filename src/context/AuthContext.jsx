// ============================================================================
// context/AuthContext.jsx
// ----------------------------------------------------------------------------
// Provides fake (client-only) authentication for Smartpark. There's no
// real backend, so "login" just checks a username/password/role combo
// against a hard-coded seed file (data/users.json) and stores the matched
// user's session in React state + localStorage. This is the FIRST provider
// in the AppProviders.jsx nesting order (outermost), because nothing else
// in the app needs to know who's logged in before Auth itself is ready —
// and other providers don't depend on Auth's hooks.
//
// WHERE IT'S USED: app/AppProviders.jsx wraps the whole app in
// <AuthProvider>. `useAuth()` is called by App.jsx (role-based redirect
// logic), components/layout/ProtectedRoute.jsx (route gating),
// components/landing/HeroLoginPanel.jsx (calling login/loginAsGuestCustomer), and various
// layout/topbar components (Sidebar.jsx, CommandPalette.jsx,
// CustomerTopbar.jsx, SettingsPage.jsx, DashboardPage.jsx, Topbar.jsx) to
// display the current user's name/avatar and offer logout.
// ============================================================================

import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import usersSeed from '../data/users.json';
import { loadState, saveState, clearState } from '../utils/storage';
import { STORAGE_KEYS } from '../constants';

// The React Context object itself. Initialized to `null` so useAuth() can
// detect (and error loudly) if it's ever called outside an AuthProvider.
const AuthContext = createContext(null);

/**
 * Provides authentication state (`user`) and actions (`login`, `logout`,
 * `loginAsGuestCustomer`) to the whole app via React Context.
 */
export function AuthProvider({ children }) {
  // Lazily initialize from localStorage so a page refresh keeps the user
  // logged in instead of bouncing them back to the login screen.
  const [user, setUser] = useState(() => loadState(STORAGE_KEYS.AUTH, null));

  /**
   * Attempts to log in with a username/password/role combination. Looks for
   * an exact (case-insensitive username, exact password) match with the
   * given role in the seeded users list. On success, stores a trimmed-down
   * "session" object (no password) in state and localStorage. Returns a
   * `{ success, message? }` result object rather than throwing, so the
   * login form can show an inline error message.
   */
  const login = useCallback((username, password, role) => {
    const match = usersSeed.find(
      (u) => u.role === role && u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );
    if (!match) {
      return { success: false, message: 'Invalid credentials. Try the demo credentials shown below.' };
    }
    // Deliberately omit the password field from the stored session — only
    // the fields the UI actually needs are kept.
    const session = { id: match.id, name: match.name, username: match.username, role: match.role, avatarColor: match.avatarColor };
    setUser(session);
    saveState(STORAGE_KEYS.AUTH, session);
    return { success: true };
  }, []);

  /**
   * Skips the login form entirely and signs in as the first seeded
   * 'customer' user — lets the customer portal be demoed with a single
   * click ("Continue as Guest") instead of requiring credentials.
   */
  const loginAsGuestCustomer = useCallback(() => {
    const guest = usersSeed.find((u) => u.role === 'customer');
    const session = { id: guest.id, name: guest.name, username: guest.username, role: guest.role, avatarColor: guest.avatarColor };
    setUser(session);
    saveState(STORAGE_KEYS.AUTH, session);
    return session;
  }, []);

  /** Clears the current session from both React state and localStorage, sending the user back to a logged-out state. */
  const logout = useCallback(() => {
    setUser(null);
    clearState(STORAGE_KEYS.AUTH);
  }, []);

  // Bundles state + actions into the context value. Memoized so consumers
  // relying on reference equality (e.g. dependency arrays) don't re-render
  // unnecessarily when unrelated parent re-renders happen.
  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, logout, loginAsGuestCustomer }),
    [user, login, logout, loginAsGuestCustomer]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook for consuming AuthContext. Throws a clear error if used outside an
 * AuthProvider, instead of silently returning `null` and causing a
 * confusing "cannot read property of null" error deeper in a component.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
