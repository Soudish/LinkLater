import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { consumePendingRedirect } from '../services/authService';

export default function PublicOnlyRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <Loader2 size={28} className="spin" />
        <p>Loading LinkLater...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    const from = location.state?.from;
    const stateDestination = from
      ? `${from.pathname || '/'}${from.search || ''}`
      : null;
    const destination = stateDestination || consumePendingRedirect() || '/';
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
