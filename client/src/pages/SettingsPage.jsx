import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  HardDrive,
  LogOut,
  Moon,
  Save,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
} from 'lucide-react';
import { checkLocalDbHealth, clearUserLocalData } from '../db/dexieDb';
import { useAuth } from '../hooks/useAuth';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { useTheme } from '../hooks/useTheme';

export default function SettingsPage() {
  const { user, profile, updateProfile, signOut, authActionLoading } = useAuth();
  const { canInstall, isInstalled, isIos, promptInstall } = usePwaInstall();
  const { theme, setTheme } = useTheme();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState(null);
  const [localStats, setLocalStats] = useState({ itemCount: 0, pendingSyncCount: 0 });
  const [clearingCache, setClearingCache] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name || '');
  }, [profile?.full_name]);

  useEffect(() => {
    let active = true;
    async function loadStats() {
      const stats = await checkLocalDbHealth(user?.id ?? null);
      if (active && stats.ok) {
        setLocalStats({
          itemCount: stats.itemCount ?? 0,
          pendingSyncCount: stats.pendingSyncCount ?? 0,
        });
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileNotice(null);
    setSavingProfile(true);

    const { error } = await updateProfile({ full_name: fullName });
    setSavingProfile(false);

    if (error) {
      setProfileNotice({ type: 'error', text: error.message });
      return;
    }

    setProfileNotice({ type: 'success', text: 'Profile updated in Supabase.' });
  };

  const handleClearLocalCache = async () => {
    if (!user?.id) return;
    setClearingCache(true);
    try {
      await clearUserLocalData(user.id);
      const refreshed = await checkLocalDbHealth(user.id);
      if (refreshed.ok) {
        setLocalStats({
          itemCount: refreshed.itemCount ?? 0,
          pendingSyncCount: refreshed.pendingSyncCount ?? 0,
        });
      }
      setProfileNotice({
        type: 'success',
        text: 'Cleared locally cached IndexedDB records for this account.',
      });
    } catch (err) {
      setProfileNotice({
        type: 'error',
        text: err?.message || 'Failed to clear local cache.',
      });
    } finally {
      setClearingCache(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your Linqora profile, Google OAuth session, and offline IndexedDB cache.
          </p>
        </div>
      </div>

      {profileNotice && (
        <div
          className={`alert ${
            profileNotice.type === 'error' ? 'alert-error' : 'alert-success'
          }`}
          role="status"
          style={{ marginBottom: 20 }}
        >
          {profileNotice.type === 'error' ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          <span>{profileNotice.text}</span>
        </div>
      )}

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Profile</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="form-stack">
            <div className="form-group">
              <label htmlFor="settings-email">Google Account Email</label>
              <input
                id="settings-email"
                type="email"
                className="input"
                value={profile?.email || user?.email || ''}
                disabled
              />
            </div>

            <div className="form-group">
              <label htmlFor="settings-name">Display Name</label>
              <input
                id="settings-name"
                type="text"
                className="input"
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>

            <div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingProfile}
              >
                <Save size={16} />
                <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Session &amp; Offline Storage</h2>
          </div>

          <div className="status-list">
            <div className="status-row">
              <div>
                <div className="status-row-title">Appearance</div>
                <div className="status-row-desc">
                  Choose between Dark and Light mode across Linqora.
                </div>
              </div>
              <div className="theme-segmented" role="group" aria-label="Theme selection">
                <button
                  type="button"
                  className={`theme-segment-btn ${theme === 'dark' ? 'active' : ''}`}
                  onClick={() => setTheme('dark')}
                >
                  <Moon size={14} />
                  <span>Dark</span>
                </button>
                <button
                  type="button"
                  className={`theme-segment-btn ${theme === 'light' ? 'active' : ''}`}
                  onClick={() => setTheme('light')}
                >
                  <Sun size={14} />
                  <span>Light</span>
                </button>
              </div>
            </div>

            <div className="status-row">
              <div>
                <div className="status-row-title">
                  <ShieldCheck size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                  Authenticated User ID
                </div>
                <div className="status-row-desc">
                  <code>{user?.id}</code>
                </div>
              </div>
              <span className="badge badge-success">RLS Active</span>
            </div>

            <div className="status-row">
              <div>
                <div className="status-row-title">
                  <HardDrive size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                  Local IndexedDB Cache
                </div>
                <div className="status-row-desc">
                  {localStats.itemCount} cached items, {localStats.pendingSyncCount} pending
                  syncs
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearLocalCache}
                disabled={clearingCache}
              >
                <Trash2 size={15} />
                <span>{clearingCache ? 'Clearing...' : 'Clear Cache'}</span>
              </button>
            </div>

            <div className="status-row">
              <div>
                <div className="status-row-title">
                  <Smartphone size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                  Mobile &amp; Desktop App (PWA)
                </div>
                <div className="status-row-desc">
                  {isInstalled
                    ? 'Linqora is running in installed app mode.'
                    : canInstall
                      ? 'Ready to install for home-screen access and Web Share Target.'
                      : isIos
                        ? 'In Safari, tap Share then "Add to Home Screen" to install.'
                        : 'Open the browser menu (⋮) and choose "Install app" or "Add to Home screen".'}
                </div>
              </div>
              {isInstalled ? (
                <span className="badge badge-success">Installed</span>
              ) : canInstall ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={promptInstall}
                >
                  <Download size={15} />
                  <span>Install App</span>
                </button>
              ) : (
                <span className="badge badge-info">PWA Ready</span>
              )}
            </div>

            <div className="status-row">
              <div>
                <div className="status-row-title">Sign Out</div>
                <div className="status-row-desc">
                  End your active Supabase session on this browser.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={signOut}
                disabled={authActionLoading}
              >
                <LogOut size={15} />
                <span>{authActionLoading ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
