import { Outlet, useLocation } from 'react-router-dom';
import CustomerSidebar from './CustomerSidebar';
import CustomerTopbar from './CustomerTopbar';
import { useUI } from '../../context/UIContext';
import { CUSTOMER_NAV_ITEMS } from '../../constants';

export default function CustomerLayout() {
  const location = useLocation();
  const { mobileSidebarOpen, closeMobileSidebar } = useUI();
  const activeItem = CUSTOMER_NAV_ITEMS.find((item) => location.pathname.startsWith(item.path));

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <CustomerSidebar />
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
