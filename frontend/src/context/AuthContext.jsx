// ============================================================================
// context/AuthContext.jsx
// ----------------------------------------------------------------------------
// Authentication. `login` now tries the REAL backend first (see
// src/services/authService.js -> backend/controllers/authController.js,
// bcrypt-hashed passwords + JWT), and transparently falls back to the old
// local, hard-coded users.json check if the backend can't be reached or
// doesn't recognize the credentials — so the demo keeps working identically
// whether or not `backend/` is running. Both paths produce the exact same
// session shape ({ id, name, username, role, avatarColor }), so every other
// consumer of useAuth() needs zero changes.
//
// This is the FIRST provider in the AppProviders.jsx nesting order (outermost),
// because nothing else in the app needs to know who's logged in before Auth
// itself is ready — and other providers don't depend on Auth's hooks.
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
import * as authService from '../services/authService';

// The React Context object itself. Initialized to `null` so useAuth() can
// detect (and error loudly) if it's ever called outside an AuthProvider.
const AuthContext = createContext(null);

// Trims a seeded users.json record down to the same session shape the real
// backend's authService.login() resolves to, so both paths are interchangeable.
function localSessionFrom(match) {
  return { id: match.id, name: match.name, username: match.username, role: match.role, avatarColor: match.avatarColor };
}

// The old, fully-local credential check — now only used as a fallback when
// the real backend is unreachable or doesn't recognize the login, so the
// demo never breaks just because nobody started `backend/`.
function checkLocalCredentials(username, password, role) {
  const match = usersSeed.find(
    (u) => u.role === role && u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
  );
  return match ? localSessionFrom(match) : null;
}

/**
 * Provides authentication state (`user`) and actions (`login`, `logout`,
 * `loginAsGuestCustomer`, `register`) to the whole app via React Context.
 */
export function AuthProvider({ children }) {
  // Lazily initialize from localStorage so a page refresh keeps the user
  // logged in instead of bouncing them back to the login screen.
  const [user, setUser] = useState(() => loadState(STORAGE_KEYS.AUTH, null));

  /**
   * Attempts to log in with a username/password/role combination.
   * 1. Tries the real backend (POST /api/auth/login). If it responds and the
   *    returned account's role matches the selected `role` tab, that's the
   *    session used.
   * 2. If the backend call fails for ANY reason (not running, wrong
   *    credentials, role mismatch), falls back to the original local
   *    users.json check — this is what keeps the demo credentials shown in
   *    the UI working even with no backend started.
   * Returns a `{ success, message? }` result object rather than throwing, so
   * the login form can show an inline error message either way.
   */
  const login = useCallback(async (username, password, role) => {
    try {
      const backendUser = await authService.login(username, password);
      if (backendUser.role !== role) {
        throw new Error(`That account is registered as ${backendUser.role}, not ${role}.`);
      }
      setUser(backendUser);
      saveState(STORAGE_KEYS.AUTH, backendUser);
      return { success: true };
    } catch (backendError) {
      // Fall back to the local check (covers "backend not running" as well
      // as a role mismatch/invalid credentials against the backend).
      const localMatch = checkLocalCredentials(username, password, role);
      if (!localMatch) {
        return { success: false, message: 'Invalid credentials. Try the demo credentials shown below.' };
      }
      setUser(localMatch);
      saveState(STORAGE_KEYS.AUTH, localMatch);
      return { success: true };
    }
  }, []);

  /**
   * Self-registers a new account against the real backend (customer/employee
   * only — see authController.register). Not currently wired to a form in
   * the UI, but exposed here so one can be added without touching this
   * context again. Throws on failure (duplicate email/username, validation
   * error) so a calling form can catch and display the message.
   */
  const register = useCallback(async ({ name, username, email, password, phone, role }) => {
    const backendUser = await authService.register({ name, username, email, password, phone, role });
    setUser(backendUser);
    saveState(STORAGE_KEYS.AUTH, backendUser);
    return backendUser;
  }, []);

  /**
   * Skips the login form entirely and signs in as the first seeded
   * 'customer' user — lets the customer portal be demoed with a single
   * click ("Continue as Guest") instead of requiring credentials. Stays
   * local-only on purpose (guest mode has no password to check against the
   * backend with).
   */
  const loginAsGuestCustomer = useCallback(() => {
    const guest = usersSeed.find((u) => u.role === 'customer');
    const session = localSessionFrom(guest);
    setUser(session);
    saveState(STORAGE_KEYS.AUTH, session);
    return session;
  }, []);

  /** Clears the current session from both React state and localStorage (plus any backend JWT), sending the user back to a logged-out state. */
  const logout = useCallback(() => {
    setUser(null);
    clearState(STORAGE_KEYS.AUTH);
    authService.logout();
  }, []);

  // Bundles state + actions into the context value. Memoized so consumers
  // relying on reference equality (e.g. dependency arrays) don't re-render
  // unnecessarily when unrelated parent re-renders happen.
  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, logout, loginAsGuestCustomer, register }),
    [user, login, logout, loginAsGuestCustomer, register]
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
