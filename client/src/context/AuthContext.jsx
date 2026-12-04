import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import {
  clearAuthParamsFromUrl,
  fetchUserProfile,
  getCurrentSession,
  parseOAuthCallbackError,
  signInWithGoogleOAuth,
  signOutUser,
  updateUserProfile,
} from '../services/authService';

export const AuthContext = createContext(null);

function buildFallbackProfile(user) {
  if (!user) return null;
  const meta = user.user_metadata || {};
  return {
    id: user.id,
    full_name: meta.full_name || meta.name || user.email?.split('@')[0] || 'User',
    email: user.email || '',
    avatar_url: meta.avatar_url || meta.picture || '',
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authActionLoading, setAuthActionLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  const loadProfileForUser = useCallback(async (authUser) => {
    if (!authUser) {
      setProfile(null);
      return;
    }

    const fallback = buildFallbackProfile(authUser);
    try {
      const { profile: dbProfile, error } = await fetchUserProfile(authUser.id);
      if (error || !dbProfile) {
        setProfile(fallback);
        return;
      }
      setProfile({
        ...fallback,
        ...dbProfile,
        full_name: dbProfile.full_name || fallback.full_name,
        avatar_url: dbProfile.avatar_url || fallback.avatar_url,
      });
    } catch {
      setProfile(fallback);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const urlError = parseOAuthCallbackError();
    if (urlError) {
      setAuthError(urlError);
      clearAuthParamsFromUrl();
    }

    async function initAuth() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) {
          setLoading(false);
        }
        return;
      }

      try {
        const { session: initialSession, error } = await getCurrentSession();
        if (!active) return;

        if (error) {
          setAuthError(error.message || 'Failed to restore session.');
        }

        const nextUser = initialSession?.user ?? null;
        setSession(initialSession);
        setUser(nextUser);
        await loadProfileForUser(nextUser);
      } catch (err) {
        if (active) {
          setAuthError(err?.message || 'Unable to verify authentication session.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initAuth();

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;

      const nextUser = nextSession?.user ?? null;
      setSession(nextSession);
      setUser(nextUser);

      if (event === 'SIGNED_IN') {
        setAuthError(null);
      }
      if (event === 'SIGNED_OUT') {
        setProfile(null);
      } else if (nextUser) {
        loadProfileForUser(nextUser);
      }

      setLoading(false);
    });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [loadProfileForUser]);

  const signInWithGoogle = useCallback(async (redirectPath = '/') => {
    setAuthError(null);
    setAuthActionLoading(true);
    try {
      const { error } = await signInWithGoogleOAuth(redirectPath);
      if (error) {
        setAuthError(error.message || 'Google sign-in failed.');
        setAuthActionLoading(false);
      }
    } catch (err) {
      setAuthError(err?.message || 'Unable to start Google sign-in.');
      setAuthActionLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    setAuthActionLoading(true);
    try {
      const { error } = await signOutUser();
      if (error) {
        setAuthError(error.message || 'Sign out failed.');
        return { error };
      }
      setSession(null);
      setUser(null);
      setProfile(null);
      return { error: null };
    } catch (err) {
      const message = err?.message || 'Unable to sign out.';
      setAuthError(message);
      return { error: new Error(message) };
    } finally {
      setAuthActionLoading(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) return { error: new Error('Not authenticated.') };
      const { profile: updated, error } = await updateUserProfile(user.id, updates);
      if (!error && updated) {
        setProfile((prev) => ({ ...prev, ...updated }));
      }
      return { profile: updated, error };
    },
    [user]
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      loading,
      authActionLoading,
      authError,
      isAuthenticated: Boolean(session && user),
      isSupabaseConfigured,
      signInWithGoogle,
      signOut,
      updateProfile,
      clearAuthError,
    }),
    [
      session,
      user,
      profile,
      loading,
      authActionLoading,
      authError,
      signInWithGoogle,
      signOut,
      updateProfile,
      clearAuthError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
