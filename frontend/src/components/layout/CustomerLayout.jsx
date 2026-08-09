/**
 * CustomerLayout
 * ---------------------------------------------------------------------------
 * Page shell for the customer-facing portal, mirroring AppLayout but with a
 * simpler customer-specific sidebar/topbar and no employee-only overlays
 * (no toasts, command palette, or presentation banner). Renders the active
 * nested customer route via <Outlet />.
 *
 * Used by: src/App.jsx — wraps all "/customer/*" routes, gated behind
 * <ProtectedRoute allowedRoles={['customer']}>.
 */
import { Outlet, useLocation } from 'react-router-dom';
import CustomerSidebar from './CustomerSidebar';
import CustomerTopbar from './CustomerTopbar';
import { useUI } from '../../context/UIContext';
import { CUSTOMER_NAV_ITEMS } from '../../constants';

export default function CustomerLayout() {
  const location = useLocation();
  const { mobileSidebarOpen, closeMobileSidebar } = useUI();
  // Match the current URL against the customer nav config to get a page title for the topbar.
  const activeItem = CUSTOMER_NAV_ITEMS.find((item) => location.pathname.startsWith(item.path));

  return (
    <div className="app-shell">
      {/* Accessibility: keyboard users can skip straight to the main content */}
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <CustomerSidebar />
      {/* Mobile-only overlay backdrop that closes the sidebar when tapped */}
      {mobileSidebarOpen && <div className="mobile-sidebar-backdrop" onClick={closeMobileSidebar} />}
      <div className="app-main">
        <CustomerTopbar title={activeItem?.label} />
        <main className="app-content scrollbar-thin" id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
