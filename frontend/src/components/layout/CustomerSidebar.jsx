/**
 * CustomerSidebar
 * ---------------------------------------------------------------------------
 * Fixed-width navigation sidebar for the customer portal. Renders one link
 * per entry in CUSTOMER_NAV_ITEMS (e.g. Availability/Charges, Find My Car),
 * highlighting whichever route is currently active. Simpler than the
 * employee Sidebar — no collapse/expand behavior, no role filtering (every
 * customer sees the same nav).
 *
 * Used by: src/components/layout/CustomerLayout.jsx — rendered as the fixed
 * left nav for all customer-portal pages.
 */
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLayers, FiMapPin, FiTag, FiZap } from 'react-icons/fi';
import { CUSTOMER_NAV_ITEMS } from '../../constants';
import { useUI } from '../../context/UIContext';

// Maps the icon name string stored in each nav item's config to an actual icon component.
const ICONS = { Layers: FiLayers, Locate: FiMapPin, Ticket: FiTag };

export default function CustomerSidebar() {
  const { mobileSidebarOpen, closeMobileSidebar } = useUI();

  return (
    // data-open drives the mobile slide-in/out CSS transform; aria-label describes this landmark for screen readers
    <aside className="app-sidebar bg-body-tertiary border-end" style={{ width: 264 }} data-open={mobileSidebarOpen} aria-label="Customer navigation">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark"><FiZap size={18} /></div>
        <div className="sidebar-brand-text">
          <strong>Smartpark</strong>
          <span>Customer Portal</span>
        </div>
      </div>
      <nav className="sidebar-nav nav nav-pills flex-column">
        {CUSTOMER_NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <NavLink
              key={item.id}
              to={item.path}
              // Close the mobile sidebar overlay automatically after navigating,
              // so it doesn't stay open covering the new page on small screens.
              onClick={closeMobileSidebar}
              // NavLink's render-prop form gives us isActive so we can append
              // Bootstrap's real .active pill class for the current route's highlight.
              className={({ isActive }) => `sidebar-link nav-link${isActive ? ' active' : ''}`}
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
