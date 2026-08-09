/**
 * Sidebar
 * ---------------------------------------------------------------------------
 * Fixed-left navigation for the employee/manager app (as opposed to the
 * customer portal's CustomerSidebar). Two things make it more involved than
 * CustomerSidebar:
 *   1. Role-based filtering — NAV_ITEMS is filtered down to only the items
 *      the logged-in user's role is allowed to see (e.g. Analytics only for
 *      managers), so employees and managers see different nav sets.
 *   2. Collapse/expand — can shrink to an icon-only rail (84px) to save
 *      screen space, animated via Framer Motion.
 *
 * Used by: src/components/layout/AppLayout.jsx — rendered as the fixed left
 * nav for all employee/manager pages.
 */
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiGrid, FiLayout, FiSearch, FiBarChart2, FiUsers, FiBell, FiSettings, FiChevronsLeft, FiZap, FiClock,
} from 'react-icons/fi';
import { NAV_ITEMS } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';

// Maps the icon name string stored in each nav item's config to an actual icon component.
const ICONS = {
  Grid: FiGrid, Layout: FiLayout, Search: FiSearch, Chart: FiBarChart2,
  Users: FiUsers, Bell: FiBell, Settings: FiSettings, History: FiClock,
};

export default function Sidebar() {
  const { user } = useAuth();
  const { sidebarCollapsed, toggleSidebar, mobileSidebarOpen, closeMobileSidebar } = useUI();
  // Role-based access control for navigation visibility: each NAV_ITEMS entry
  // declares which roles can see it; only keep the ones matching this user's role.
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));
  // "Settings" is visually separated from the primary work items below a
  // divider, matching a standard app-shell nav pattern (primary nav on top,
  // account/config pinned near the bottom) instead of one undifferentiated list.
  const mainItems = items.filter((item) => item.id !== 'settings');
  const bottomItems = items.filter((item) => item.id === 'settings');

  return (
    <motion.aside
      className="app-sidebar bg-body-tertiary border-end"
      // Animate the sidebar's width between collapsed (icon rail) and expanded states
      animate={{ width: sidebarCollapsed ? 84 : 264 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      // data-open drives the mobile slide-in/out CSS transform
      data-open={mobileSidebarOpen}
      aria-label="Primary navigation"
    >
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">
          <FiZap size={18} />
        </div>
        {/* Hide the text brand name/subtitle entirely when collapsed to icon-only rail */}
        {!sidebarCollapsed && (
          <div className="sidebar-brand-text">
            <strong>Smartpark</strong>
            <span>Digital Twin</span>
          </div>
        )}
      </div>

      <nav className="sidebar-nav nav nav-pills flex-column" role="navigation">
        {mainItems.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <NavLink
              key={item.id}
              to={item.path}
              // Auto-close the mobile overlay sidebar after navigating
              onClick={closeMobileSidebar}
              // NavLink's render-prop form supplies isActive to toggle Bootstrap's real .active pill class
              className={({ isActive }) => `sidebar-link nav-link${isActive ? ' active' : ''}`}
              // When collapsed to icons-only, fall back to a native tooltip (title attr)
              // so the label is still discoverable on hover
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon size={19} />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {bottomItems.length > 0 && (
        <nav className="sidebar-nav sidebar-nav-bottom nav nav-pills flex-column" role="navigation">
          <div className="sidebar-divider" role="separator" />
          {bottomItems.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={closeMobileSidebar}
                className={({ isActive }) => `sidebar-link nav-link${isActive ? ' active' : ''}`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon size={19} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      )}

      <button
        className="btn btn-ghost sidebar-collapse-btn"
        onClick={toggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {/* Rotate the chevron 180deg when collapsed so it points the opposite direction (expand vs collapse affordance) */}
        <motion.span animate={{ rotate: sidebarCollapsed ? 180 : 0 }} style={{ display: 'flex' }}>
          <FiChevronsLeft size={18} />
        </motion.span>
        {!sidebarCollapsed && <span>Collapse</span>}
      </button>
    </motion.aside>
  );
}
