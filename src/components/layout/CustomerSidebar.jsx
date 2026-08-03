import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiGrid, FiCreditCard, FiMapPin, FiTag, FiClock, FiMap, FiZap } from 'react-icons/fi';
import { CUSTOMER_NAV_ITEMS } from '../../constants';
import { useUI } from '../../context/UIContext';

const ICONS = { Grid: FiGrid, Wallet: FiCreditCard, Locate: FiMapPin, Ticket: FiTag, Clock: FiClock, Map: FiMap };

export default function CustomerSidebar() {
  const { mobileSidebarOpen, closeMobileSidebar } = useUI();

  return (
    <aside className="app-sidebar glass" style={{ width: 264 }} data-open={mobileSidebarOpen} aria-label="Customer navigation">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark"><FiZap size={18} /></div>
        <div className="sidebar-brand-text">
          <strong>SmartPark AI</strong>
          <span>Customer Portal</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {CUSTOMER_NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={closeMobileSidebar}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
