import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { LibraryProvider } from '../context/LibraryContext';
import AppLayout from '../layouts/AppLayout';
import LandingPage from '../pages/LandingPage';
import { consumePendingRedirect } from '../services/authService';

/**
 * Serves the public Linqora landing page on `/` for visitors, and seamlessly
 * renders the authenticated workspace shell when signed in (preserving
 * any pending OAuth redirect such as `/share?...`).
 */
export default function RootLandingOrApp() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <Loader2 size={28} className="spin" />
        <p>Loading Linqora...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  const pendingRedirect = consumePendingRedirect();
  if (pendingRedirect && pendingRedirect !== '/') {
    return <Navigate to={pendingRedirect} replace />;
  }

  return (
    <LibraryProvider>
      <AppLayout />
    </LibraryProvider>
  );
}
