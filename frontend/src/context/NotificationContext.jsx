// ============================================================================
// context/NotificationContext.jsx
// ----------------------------------------------------------------------------
// Owns two related but distinct pieces of state:
//   1. `notifications` — a persistent list (bell icon / notifications page)
//      of things that happened (vehicle entered, VIP reservation, etc).
//   2. `toasts` — short-lived pop-up banners shown briefly and then auto-
//      dismissed, usually triggered by the same event that added a
//      notification.
// This is the THIRD provider in AppProviders.jsx (nested inside Auth+Theme,
// wrapping Parking+Simulation+UI). It MUST wrap ParkingProvider because
// ParkingContext calls `useNotifications()` internally — every parking
// action (assign/reserve/exit/etc.) raises a notification+toast, so the
// notify function needs to already exist by the time ParkingProvider's
// component body runs.
//
// WHERE IT'S USED: app/AppProviders.jsx wraps the app in
// <NotificationProvider>. `useNotifications()` is called by
// context/ParkingContext.jsx (to call `notify()` after state changes),
// context/SimulationContext.jsx (silent notifications for presentation
// mode start/stop), pages/NotificationsPage.jsx (full notification list +
// mark read/clear), components/dashboard/RecentActivity.jsx,
// components/layout/Topbar.jsx (bell icon/badge), and
// components/common/Toast.jsx (renders the live `toasts` array).
// ============================================================================

import { createContext, useContext, useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { generateId } from '../utils/id';
import { initialNotifications } from '../data/notificationsSeed';
import { loadState, saveState } from '../utils/storage';
import { STORAGE_KEYS } from '../constants';
// notify() checks the user's per-category notifPrefs (entry/exit/vip/capacity)
// before recording+toasting a notification. ThemeProvider is an ancestor of
// NotificationProvider in app/AppProviders.jsx, so this hook call is safe.
import { useTheme } from './ThemeContext';

const NotificationContext = createContext(null);

// Caps how many notifications are kept in the persisted list — old ones
// are dropped off the end once this limit is exceeded, so localStorage
// doesn't grow unbounded over a long demo session.
const MAX_NOTIFICATIONS = 60;

/**
 * Provides notification-list state and toast-popup state/actions to the
 * whole app.
 */
export function NotificationProvider({ children }) {
  // Per-category notification toggles (entry/exit/vip/capacity) from the
  // Settings page — see ThemeContext.jsx's DEFAULT_SETTINGS.notifPrefs.
  const { settings } = useTheme();
  // Load persisted notifications if present, otherwise fall back to the
  // canned `initialNotifications()` seed list (see data/notificationsSeed.js).
  const [notifications, setNotifications] = useState(() => loadState(STORAGE_KEYS.NOTIFICATIONS, null) || initialNotifications());
  // Toasts are intentionally NOT persisted — they're ephemeral UI state
  // that should reset to empty on every page load.
  const [toasts, setToasts] = useState([]);
  // Keeps a map of toast id -> its setTimeout handle, so a toast can be
  // dismissed early (e.g. manually closed) and its pending auto-dismiss
  // timer cancelled to avoid a double-dismiss/no-op later.
  const toastTimers = useRef({});

  // Persist notifications to localStorage every time the list changes.
  useEffect(() => {
    saveState(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }, [notifications]);

  // On unmount, clear any still-pending toast auto-dismiss timers so they
  // don't fire and try to update state after the provider is gone.
  useEffect(() => () => {
    Object.values(toastTimers.current).forEach(clearTimeout);
  }, []);

  /** Removes a toast from the visible list (by id) and cancels its pending auto-dismiss timer, if any. Safe to call more than once for the same id. */
  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastTimers.current[id]) {
      clearTimeout(toastTimers.current[id]);
      delete toastTimers.current[id];
    }
  }, []);

  /** Adds a new toast popup and schedules it to auto-dismiss after `toast.duration` ms (default 4800ms / ~4.8s) if not dismissed manually first. */
  const pushToast = useCallback((toast) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, ...toast }]);
    toastTimers.current[id] = setTimeout(() => dismissToast(id), toast.duration || 4800);
  }, [dismissToast]);

  /**
   * The main entry point other contexts/components use to report an event.
   * Adds a new record to the top of the notifications list (most recent
   * first), trims the list to MAX_NOTIFICATIONS, and — unless `silent` is
   * passed — also fires a toast popup with the same title/message. `silent`
   * is used by SimulationContext for presentation-mode start/stop, where a
   * bell-list entry is wanted but a distracting toast is not.
   *
   * CATEGORY FILTERING: if `entry.type` matches one of the keys in
   * settings.notifPrefs ('entry' | 'exit' | 'vip' | 'capacity') and that
   * category is switched OFF on the Settings page, the notification is
   * dropped entirely (no bell entry, no toast) and `notify()` returns null.
   * Types that aren't a recognized category (e.g. 'system', used for plain
   * reservation/cancellation messages) are never filtered, since there's no
   * toggle for them — they always go through.
   * Returns the created record (or null if suppressed by a preference).
   */
  const notify = useCallback((entry, { silent = false } = {}) => {
    const prefs = settings.notifPrefs || {};
    const isKnownCategory = Object.prototype.hasOwnProperty.call(prefs, entry.type);
    if (isKnownCategory && prefs[entry.type] === false) {
      return null; // user turned this notification category off in Settings
    }
    const record = { id: generateId('ntf'), read: false, timestamp: new Date().toISOString(), ...entry };
    setNotifications((prev) => [record, ...prev].slice(0, MAX_NOTIFICATIONS));
    if (!silent) {
      pushToast({ type: entry.type, title: entry.title, message: entry.message });
    }
    return record;
  }, [pushToast, settings.notifPrefs]);

  /** Marks every notification as read (e.g. "mark all as read" button). */
  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  /** Marks a single notification as read by id. */
  const markRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  /** Empties the entire notification list. */
  const clearAll = useCallback(() => setNotifications([]), []);

  // Derived value recomputed only when `notifications` changes — powers the
  // unread badge count shown on the bell icon.
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value = useMemo(
    () => ({ notifications, toasts, notify, pushToast, dismissToast, markAllRead, markRead, clearAll, unreadCount }),
    [notifications, toasts, notify, pushToast, dismissToast, markAllRead, markRead, clearAll, unreadCount]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

/** Hook for consuming NotificationContext; throws if called outside a NotificationProvider. */
export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
