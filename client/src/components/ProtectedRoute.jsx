import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { consumePendingRedirect } from '../services/authService';

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <Loader2 size={28} className="spin" />
        <p>Checking your session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const pendingRedirect = consumePendingRedirect();
  const currentFullPath = `${location.pathname}${location.search || ''}`;
  if (pendingRedirect && pendingRedirect !== currentFullPath) {
    return <Navigate to={pendingRedirect} replace />;
  }

  return <Outlet />;
}
