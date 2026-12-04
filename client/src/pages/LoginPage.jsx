import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Loader2,
  Lock,
  Network,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePwaInstall } from '../hooks/usePwaInstall';
import LinqoraLogo from '../components/landing/LinqoraLogo';
import ThemeToggle from '../components/ThemeToggle';

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const {
    signInWithGoogle,
    authActionLoading,
    authError,
    clearAuthError,
    isSupabaseConfigured,
  } = useAuth();
  const { canInstall, isInstalled, isIos, promptInstall } = usePwaInstall();
  const location = useLocation();
  const from = location.state?.from;
  const redirectPath = from
    ? `${from.pathname || '/'}${from.search || ''}`
    : '/';

  const handleGoogleLogin = () => {
    clearAuthError();
    signInWithGoogle(redirectPath);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div
          className="auth-brand"
          style={{
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <LinqoraLogo size={34} />
            <div className="brand-subtitle">Everything you save. Connected.</div>
          </div>
          <ThemeToggle />
        </div>

        <h1 className="auth-title">Sign in to your library</h1>
        <p className="auth-subtitle">
          Access your saved content, personal notes, tags, collections, and
          knowledge connections across devices.
        </p>

        {!isSupabaseConfigured && (
          <div className="alert alert-warning" role="alert">
            <AlertCircle size={18} />
            <div>
              <strong>Supabase configuration required:</strong> Set{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>{' '}
              in <code>client/.env</code> before signing in.
            </div>
          </div>
        )}

        {authError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <div>{authError}</div>
          </div>
        )}

        <button
          type="button"
          className="btn btn-google"
          onClick={handleGoogleLogin}
          disabled={authActionLoading || !isSupabaseConfigured}
        >
          {authActionLoading ? (
            <>
              <Loader2 size={18} className="spin" />
              <span>Redirecting to Google...</span>
            </>
          ) : (
            <>
              <GoogleLogo />
              <span>Continue with Google</span>
            </>
          )}
        </button>

        <div className="auth-features">
          <div className="auth-feature-item">
            <Lock size={15} />
            <span>Protected by Supabase Auth &amp; PostgreSQL Row-Level Security</span>
          </div>
          <div className="auth-feature-item">
            <ShieldCheck size={15} />
            <span>Your saved links and notes are strictly private to your account</span>
          </div>
          <div className="auth-feature-item">
            <Network size={15} />
            <span>Offline-ready local cache via IndexedDB (Dexie.js)</span>
          </div>
        </div>

        {!isInstalled && canInstall && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={promptInstall}
            style={{ width: '100%', marginTop: 18 }}
          >
            <Download size={16} />
            <span>Install Linqora App</span>
          </button>
        )}

        {!isInstalled && !canInstall && isIos && (
          <div className="auth-feature-item" style={{ marginTop: 16 }}>
            <Smartphone size={15} />
            <span>
              On iPhone/iPad Safari: tap <strong>Share</strong> then{' '}
              <strong>Add to Home Screen</strong> to install.
            </span>
          </div>
        )}

        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <Link to="/" className="item-detail-link">
            <ArrowLeft size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            Back to Linqora home
          </Link>
        </div>
      </div>
    </div>
  );
}
