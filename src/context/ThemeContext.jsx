import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { loadState, saveState } from '../utils/storage';
import { STORAGE_KEYS } from '../constants';

const ThemeContext = createContext(null);

const DEFAULT_SETTINGS = {
  theme: 'dark', // 'dark' | 'light'
  highContrast: false,
  fontScale: 'normal', // 'normal' | 'large' | 'larger'
  reduceMotion: false,
  language: 'en',
};

export function ThemeProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...loadState(STORAGE_KEYS.SETTINGS, {}) }));

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme);
    root.setAttribute('data-contrast', settings.highContrast ? 'high' : 'normal');
    root.setAttribute('data-font-scale', settings.fontScale);
    root.style.setProperty(
      '--user-font-scale',
      settings.fontScale === 'large' ? '1.08' : settings.fontScale === 'larger' ? '1.18' : '1'
    );
    saveState(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  const toggleTheme = useCallback(() => {
    setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const value = useMemo(() => ({ settings, toggleTheme, updateSettings }), [settings, toggleTheme, updateSettings]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
