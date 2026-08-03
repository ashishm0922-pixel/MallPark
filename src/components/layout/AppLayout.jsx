import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import ToastContainer from '../common/Toast';
import CommandPalette from '../common/CommandPalette';
import PresentationBanner from '../common/PresentationBanner';
import { useUI } from '../../context/UIContext';
import { NAV_ITEMS } from '../../constants';

export default function AppLayout() {
  const location = useLocation();
  const { mobileSidebarOpen, closeMobileSidebar } = useUI();
  const activeItem = NAV_ITEMS.find((item) => location.pathname.startsWith(item.path));

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Sidebar />
      {mobileSidebarOpen && <div className="mobile-sidebar-backdrop" onClick={closeMobileSidebar} />}
      <div className="app-main">
        <Topbar title={activeItem?.label} />
        <PresentationBanner />
        <main className="app-content scrollbar-thin" id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <ToastContainer />
      <CommandPalette />
    </div>
  );
}
