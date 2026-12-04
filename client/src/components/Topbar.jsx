import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download,
  Menu,
  Plus,
  Search,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useLibrary } from '../hooks/useLibrary';
import { usePwaInstall } from '../hooks/usePwaInstall';

export default function Topbar({ onOpenMenu }) {
  const { profile, user } = useAuth();
  const { openCreateModal, pendingSyncCount } = useLibrary();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState('');
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    navigate(trimmed ? `/saved?q=${encodeURIComponent(trimmed)}` : '/saved');
  };

  const firstName =
    (profile?.full_name || user?.email || 'Account').split(/[\s@]/)[0] || 'Account';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-only"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <form onSubmit={handleSearchSubmit} className="search-box" role="search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search titles, notes, or tags..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search saved content"
          />
        </form>
      </div>

      <div className="topbar-actions">
        {pendingSyncCount > 0 && (
          <span className="badge badge-warning" title="Offline changes waiting to sync">
            {pendingSyncCount} pending
          </span>
        )}

        <span className={`badge ${isOnline ? 'badge-success' : 'badge-warning'}`}>
          {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
          {isOnline ? 'Online' : 'Offline'}
        </span>

        {canInstall && !isInstalled && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={promptInstall}
            title="Install LinkLater as an app"
          >
            <Download size={15} />
            <span>Install</span>
          </button>
        )}

        <Link to="/settings" className="btn btn-secondary topbar-user-pill">
          <UserCheck size={15} />
          <span>{firstName}</span>
        </Link>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openCreateModal()}
        >
          <Plus size={16} />
          <span>Save Content</span>
        </button>
      </div>
    </header>
  );
}
