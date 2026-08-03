import { createContext, useContext, useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { generateId } from '../utils/id';
import { initialNotifications } from '../data/notificationsSeed';
import { loadState, saveState } from '../utils/storage';
import { STORAGE_KEYS } from '../constants';

const NotificationContext = createContext(null);

const MAX_NOTIFICATIONS = 60;

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => loadState(STORAGE_KEYS.NOTIFICATIONS, null) || initialNotifications());
  const [toasts, setToasts] = useState([]);
  const toastTimers = useRef({});

  useEffect(() => {
    saveState(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }, [notifications]);

  useEffect(() => () => {
    Object.values(toastTimers.current).forEach(clearTimeout);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastTimers.current[id]) {
      clearTimeout(toastTimers.current[id]);
      delete toastTimers.current[id];
    }
  }, []);

  const pushToast = useCallback((toast) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, ...toast }]);
    toastTimers.current[id] = setTimeout(() => dismissToast(id), toast.duration || 4800);
  }, [dismissToast]);

  const notify = useCallback((entry, { silent = false } = {}) => {
    const record = { id: generateId('ntf'), read: false, timestamp: new Date().toISOString(), ...entry };
    setNotifications((prev) => [record, ...prev].slice(0, MAX_NOTIFICATIONS));
    if (!silent) {
      pushToast({ type: entry.type, title: entry.title, message: entry.message });
    }
    return record;
  }, [pushToast]);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const clearAll = useCallback(() => setNotifications([]), []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value = useMemo(
    () => ({ notifications, toasts, notify, pushToast, dismissToast, markAllRead, markRead, clearAll, unreadCount }),
    [notifications, toasts, notify, pushToast, dismissToast, markAllRead, markRead, clearAll, unreadCount]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
