// ============================================================================
// context/UIContext.jsx
// ----------------------------------------------------------------------------
// Holds purely cosmetic/interaction UI state that doesn't belong to any
// business-data context: whether the sidebar is collapsed, whether the
// mobile sidebar drawer is open, and whether the command palette (Cmd/Ctrl+K
// quick-search) is open. None of this is persisted to localStorage — it's
// meant to reset to sensible defaults on every page load. This is the LAST
// (innermost) provider in AppProviders.jsx's nesting, since nothing else in
// the app depends on it — it's a pure "leaf" concern.
//
// WHERE IT'S USED: app/AppProviders.jsx wraps the app in <UIProvider>.
// `useUI()` is called by components/layout/Sidebar.jsx, CustomerSidebar.jsx,
// AppLayout.jsx, CustomerLayout.jsx, CustomerTopbar.jsx, Topbar.jsx (sidebar
// collapse/expand, mobile drawer toggling), and
// components/common/CommandPalette.jsx (open/close state).
// ============================================================================

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

const UIContext = createContext(null);

/**
 * Provides layout/interaction UI state (sidebar, mobile drawer, command
 * palette) and the actions to toggle them.
 */
export function UIProvider({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  /** Toggles the desktop sidebar between expanded and collapsed. */
  const toggleSidebar = useCallback(() => setSidebarCollapsed((c) => !c), []);
  /** Toggles the mobile sidebar drawer open/closed (used on small screens where the sidebar overlays instead of sitting inline). */
  const toggleMobileSidebar = useCallback(() => setMobileSidebarOpen((c) => !c), []);
  /** Force-closes the mobile sidebar drawer (e.g. after navigating to a new page on mobile). */
  const closeMobileSidebar = useCallback(() => setMobileSidebarOpen(false), []);
  /** Opens the command palette overlay. */
  const openCommandPalette = useCallback(() => setCommandPaletteOpen(true), []);
  /** Closes the command palette overlay. */
  const closeCommandPalette = useCallback(() => setCommandPaletteOpen(false), []);

  // Global keyboard shortcut listener: Ctrl/Cmd+K toggles the command
  // palette from anywhere in the app, and Escape always closes it. Attached
  // once on mount (empty dependency array) and cleaned up on unmount.
  useEffect(() => {
    function handleKeydown(e) {
      const isMeta = e.metaKey || e.ctrlKey; // Cmd on Mac, Ctrl on Windows/Linux
      if (isMeta && e.key.toLowerCase() === 'k') {
        e.preventDefault(); // stop the browser's own Ctrl/Cmd+K (e.g. address bar search) from firing
        setCommandPaletteOpen((open) => !open);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, []);

  const value = useMemo(
    () => ({
      sidebarCollapsed,
      toggleSidebar,
      mobileSidebarOpen,
      toggleMobileSidebar,
      closeMobileSidebar,
      commandPaletteOpen,
      openCommandPalette,
      closeCommandPalette,
    }),
    [sidebarCollapsed, toggleSidebar, mobileSidebarOpen, toggleMobileSidebar, closeMobileSidebar, commandPaletteOpen, openCommandPalette, closeCommandPalette]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

/** Hook for consuming UIContext; throws if called outside a UIProvider. */
export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}
