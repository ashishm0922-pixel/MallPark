/**
 * ProtectedRoute
 * ---------------------------------------------------------------------------
 * Route guard component implementing this app's role-based access control
 * (RBAC). It wraps a route's element (`children`) and only renders it if the
 * current user is both logged in AND has one of the allowed roles for that
 * route. Note: this is a CLIENT-SIDE-ONLY guard appropriate for a hackathon
 * demo — since there is no backend/API, there's no server enforcing these
 * rules; a determined user could bypass this by manipulating client state.
 * It's sufficient here to drive the correct UI/UX per role, not as a real
 * security boundary.
 *
 * Used by: src/App.jsx — wraps every route group:
 *   - <ProtectedRoute allowedRoles={['employee', 'manager']}><AppLayout /></ProtectedRoute>
 *   - nested employee-only routes: allowedRoles={['employee']}
 *   - nested manager-only routes: allowedRoles={['manager']}
 *   - <ProtectedRoute allowedRoles={['customer']}><CustomerLayout /></ProtectedRoute>
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  // Access-control check #1: must be logged in at all.
  // If not authenticated, bounce to "/" — the landing page, which is also
  // where sign-in now happens (see components/landing/HeroLoginPanel.jsx;
  // there is no separate "/login" route anymore). We stash the attempted
  // destination in router state (`from: location`) so HeroLoginPanel's
  // redirectAfterLogin() can send the user back to where they were headed
  // once they actually sign in successfully.
  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Access-control check #2: role must be permitted for this route.
  // `allowedRoles` is optional — if a route doesn't specify it, any
  // authenticated user (regardless of role) may access it. If it IS
  // specified and the current user's role isn't in the list, redirect them
  // to their own role's home page instead of showing an error page — this
  // keeps a manager who wrongly hits an employee-only URL (or vice versa)
  // gracefully routed to somewhere valid for them.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = user.role === 'customer' ? '/customer/overview' : user.role === 'manager' ? '/app/analytics' : '/app/dashboard';
    return <Navigate to={fallback} replace />;
  }

  // Both checks passed: render the protected route's actual content.
  return children;
}
