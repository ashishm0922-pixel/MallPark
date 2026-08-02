// ProtectedRoute.jsx
// Wraps a page and redirects to the login page if no staff member is logged in.

import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '../Utils/auth';

export default function ProtectedRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/" replace />;
}
