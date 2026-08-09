// ============================================================================
// context/ThemeContext.jsx
// ----------------------------------------------------------------------------
// Manages user-facing display preferences: dark/light theme, high-contrast
// mode, font scale, reduce-motion, and language. These aren't just React
// state — they're mirrored onto `<html>` element attributes/CSS variables so
// global CSS (index.css) can react to them via attribute selectors like
// [data-theme="light"]. This is the SECOND provider in AppProviders.jsx
// (nested inside Auth, outside Notification) — it doesn't depend on Auth,
// but nothing else needs to know about it either; its position mostly
// reflects that it's an independent, app-wide concern.
//
// WHERE IT'S USED: app/AppProviders.jsx wraps the app in <ThemeProvider>.
// `useTheme()` is called by pages/SettingsPage.jsx (the settings form that
// edits these values), components/layout/Topbar.jsx and CustomerTopbar.jsx
// (theme toggle button), and app/AppProviders.jsx itself is just the
// provider — actual consumers are the settings UI and topbars.
// ============================================================================

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { loadState, saveState } from '../utils/storage';
import { STORAGE_KEYS } from '../constants';

const ThemeContext = createContext(null);

// Fallback values used the very first time the app runs (before the user
// has changed or saved anything to localStorage).
const DEFAULT_SETTINGS = {
  theme: 'dark', // 'dark' | 'light'
  highContrast: false,
  fontScale: 'normal', // 'normal' | 'large' | 'larger'
  reduceMotion: false,
  language: 'en',
  // Per-category notification preferences, shown as toggles on
  // pages/SettingsPage.jsx. Read by context/NotificationContext.jsx's
  // notify() to decide whether a given notification `type` should actually
  // be recorded/toasted — so switching one of these off for real suppresses
  // that category, instead of being a disconnected placeholder UI.
  notifPrefs: { entry: true, exit: true, vip: true, capacity: true },
};

/**
 * Provides display-preference state (`settings`) and actions (`toggleTheme`,
 * `updateSettings`) to the whole app.
 */
export function ThemeProvider({ children }) {
  // Merge defaults with anything saved in localStorage, so newly-added
  // settings keys (added after a user already saved preferences) still get
  // a sensible default instead of being `undefined`.
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...loadState(STORAGE_KEYS.SETTINGS, {}) }));

  // Whenever settings change, push them onto the <html> element as data-*
  // attributes and a CSS custom property, and persist them. This is what
  // actually makes the theme "take effect" globally — global CSS selectors
  // like [data-theme="light"] or [data-contrast="high"] key off these.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme);
    // Keep Bootstrap's own dark/light mode (data-bs-theme, see index.html's initial value and
    // Bootstrap 5.3's color-mode support) in sync with our theme setting, so every Bootstrap
    // component (cards, modals, tables, form controls, etc.) switches shade along with the rest
    // of the app instead of needing two separate theme toggles.
    root.setAttribute('data-bs-theme', settings.theme);
    root.setAttribute('data-contrast', settings.highContrast ? 'high' : 'normal');
    root.setAttribute('data-font-scale', settings.fontScale);
    root.style.setProperty(
      '--user-font-scale',
      settings.fontScale === 'large' ? '1.08' : settings.fontScale === 'larger' ? '1.18' : '1'
    );
    saveState(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  /** Flips between 'dark' and 'light' theme, leaving all other settings untouched. */
  const toggleTheme = useCallback(() => {
    setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  /** Merges a partial settings object into the current settings (e.g. `updateSettings({ fontScale: 'large' })`), used by the Settings page form. */
  const updateSettings = useCallback((patch) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const value = useMemo(() => ({ settings, toggleTheme, updateSettings }), [settings, toggleTheme, updateSettings]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Hook for consuming ThemeContext; throws if called outside a ThemeProvider. */
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
