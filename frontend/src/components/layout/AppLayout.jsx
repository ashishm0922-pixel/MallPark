/**
 * AppLayout
 * ---------------------------------------------------------------------------
 * Shared page shell for the employee/manager side of the app: sidebar +
 * topbar + main content area, plus global overlays (toasts, command
 * palette, presentation-mode banner). Renders whichever nested route is
 * active via React Router's <Outlet />, so individual pages only need to
 * provide their own content.
 *
 * Used by: src/App.jsx — wraps all "/app/*" routes, gated behind
 * <ProtectedRoute allowedRoles={['employee', 'manager']}>.
 */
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
  // Match the current URL against the nav config to find a human-readable
  // title for the Topbar (e.g. "/app/dashboard" -> "Dashboard").
  const activeItem = NAV_ITEMS.find((item) => location.pathname.startsWith(item.path));

  return (
    <div className="app-shell">
      {/* Accessibility: lets keyboard users jump straight past the sidebar/topbar to the page content */}
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Sidebar />
      {/* On mobile, the sidebar becomes an overlay; this backdrop closes it when tapped outside */}
      {mobileSidebarOpen && <div className="mobile-sidebar-backdrop" onClick={closeMobileSidebar} />}
      <div className="app-main">
        <Topbar title={activeItem?.label} />
        {/* Shows a banner only while presentation/demo mode is active (see SimulationContext) */}
        <PresentationBanner />
        <main className="app-content scrollbar-thin" id="main-content" tabIndex={-1}>
          {/* Outlet renders whichever child route matched (Dashboard, ParkingLayoutPage, etc.) */}
          <Outlet />
        </main>
      </div>
      {/* Global overlays that any page can trigger, mounted once here rather than per-page */}
      <ToastContainer />
      <CommandPalette />
    </div>
  );
}
