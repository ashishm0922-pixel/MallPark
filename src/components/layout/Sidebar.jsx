import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiGrid, FiLayout, FiSearch, FiMapPin, FiBarChart2, FiUsers, FiBell, FiSettings, FiHelpCircle, FiChevronsLeft, FiZap,
} from 'react-icons/fi';
import { NAV_ITEMS } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';

const ICONS = {
  Grid: FiGrid, Layout: FiLayout, Search: FiSearch, Locate: FiMapPin, Chart: FiBarChart2,
  Users: FiUsers, Bell: FiBell, Settings: FiSettings, Help: FiHelpCircle,
};

export default function Sidebar() {
  const { user } = useAuth();
  const { sidebarCollapsed, toggleSidebar, mobileSidebarOpen, closeMobileSidebar } = useUI();
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  return (
    <motion.aside
      className="app-sidebar glass"
      animate={{ width: sidebarCollapsed ? 84 : 264 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      data-open={mobileSidebarOpen}
      aria-label="Primary navigation"
    >
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">
          <FiZap size={18} />
        </div>
        {!sidebarCollapsed && (
          <div className="sidebar-brand-text">
            <strong>SmartPark AI</strong>
            <span>Digital Twin</span>
          </div>
        )}
      </div>

      <nav className="sidebar-nav" role="navigation">
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={closeMobileSidebar}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon size={19} />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <button
        className="btn btn-ghost sidebar-collapse-btn"
        onClick={toggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <motion.span animate={{ rotate: sidebarCollapsed ? 180 : 0 }} style={{ display: 'flex' }}>
          <FiChevronsLeft size={18} />
        </motion.span>
        {!sidebarCollapsed && <span>Collapse</span>}
      </button>
    </motion.aside>
  );
}
