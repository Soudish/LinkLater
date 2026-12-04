import { isSupabaseConfigured, supabase } from './supabaseClient';

/**
 * Extracts user-friendly OAuth error details if Supabase redirected back with an error.
 */
export function parseOAuthCallbackError() {
  if (typeof window === 'undefined') return null;

  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

  const errorCode = searchParams.get('error') || hashParams.get('error');
  const errorDesc =
    searchParams.get('error_description') || hashParams.get('error_description');

  if (!errorCode && !errorDesc) return null;

  return errorDesc
    ? decodeURIComponent(errorDesc.replace(/\+/g, ' '))
    : `Authentication failed (${errorCode}).`;
}

/**
 * Removes OAuth error params from the address bar after reading them.
 */
export function clearAuthParamsFromUrl() {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const keys = ['error', 'error_code', 'error_description'];
  let changed = false;

  for (const key of keys) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  }

  if (changed) {
    window.history.replaceState({}, document.title, url.pathname + url.search);
  }
}

export async function getCurrentSession() {
  if (!isSupabaseConfigured || !supabase) {
    return { session: null, error: null };
  }

  const { data, error } = await supabase.auth.getSession();
  return { session: data?.session ?? null, error };
}

const PENDING_REDIRECT_KEY = 'linklater_pending_redirect';

export function savePendingRedirect(pathWithQuery) {
  if (typeof sessionStorage === 'undefined' || !pathWithQuery) return;
  if (pathWithQuery.startsWith('/') && pathWithQuery !== '/login') {
    sessionStorage.setItem(PENDING_REDIRECT_KEY, pathWithQuery);
  }
}

export function consumePendingRedirect() {
  if (typeof sessionStorage === 'undefined') return null;
  const target = sessionStorage.getItem(PENDING_REDIRECT_KEY);
  if (target) {
    sessionStorage.removeItem(PENDING_REDIRECT_KEY);
  }
  return target;
}

export async function signInWithGoogleOAuth(redirectPath = '/') {
  if (!isSupabaseConfigured || !supabase) {
    return {
      error: new Error(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to client/.env.'
      ),
    };
  }

  const origin = window.location.origin;
  const safePath = redirectPath.startsWith('/') ? redirectPath : '/';
  savePendingRedirect(safePath);

  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/`,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });
}

export async function signOutUser() {
  if (!isSupabaseConfigured || !supabase) {
    return { error: null };
  }

  return supabase.auth.signOut();
}

export async function fetchUserProfile(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { profile: null, error: null };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, avatar_url, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  return { profile: data, error };
}

export async function updateUserProfile(userId, { full_name }) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { profile: null, error: new Error('Not authenticated.') };
  }

  const trimmedName = (full_name || '').trim();
  if (!trimmedName) {
    return { profile: null, error: new Error('Full name cannot be empty.') };
  }
  if (trimmedName.length > 100) {
    return {
      profile: null,
      error: new Error('Full name must be 100 characters or fewer.'),
    };
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ full_name: trimmedName })
    .eq('id', userId)
    .select('id, full_name, email, avatar_url, created_at, updated_at')
    .single();

  return { profile: data, error };
}
