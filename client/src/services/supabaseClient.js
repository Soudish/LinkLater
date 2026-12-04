import { createClient } from '@supabase/supabase-js';

const env = import.meta.env || {};
const supabaseUrl = env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const hasPlaceholderValues =
  !supabaseUrl ||
  !supabaseAnonKey ||
  supabaseUrl.includes('your-project-id') ||
  supabaseAnonKey.includes('your-supabase-anon-key');

export const isSupabaseConfigured = !hasPlaceholderValues;

/**
 * Shared Supabase client for Auth (Google OAuth) and PostgreSQL queries.
 * Returns null when environment variables are not yet configured so the
 * foundation shell renders cleanly without throwing at startup.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
