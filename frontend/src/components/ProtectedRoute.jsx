import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Spinner from './ui/Spinner';

/**
 * Guards a branch of the route tree. Redirects unauthenticated users to
 * /login, and users with the wrong role to their own home. Backend still
 * enforces authorization on every request — this is UX only.
 */
export default function ProtectedRoute({ role }) {
  const { isAuthenticated, user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <Spinner large label="Loading…" />;
  }

  if (!isAuthenticated) {
    // Send to the landing page and auto-open the auth modal.
    return <Navigate to="/?signin=1" replace state={{ from: location }} />;
  }

  if (role && user.role !== role) {
    // Signed in but wrong area — send to their correct landing page.
    const home = user.role === 'admin' ? '/admin' : '/shop';
    return <Navigate to={home} replace />;
  }

  return <Outlet />;
}
