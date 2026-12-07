import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export const isConfigured = /^https:\/\/.+/.test(url) && anonKey.length > 20 && !url.includes('YOUR-PROJECT-REF');
export const SUPABASE_URL = url;
export const SUPABASE_ANON_KEY = anonKey;

// Only the public anon key is ever used in the browser. All authorization
// is enforced in the database through Row Level Security.
export const supabase: SupabaseClient = createClient(
  isConfigured ? url : 'https://placeholder.supabase.co',
  isConfigured ? anonKey : 'placeholder-anon-key-placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);

export function errorMessage(err: unknown): string {
  if (!err) return 'Something went wrong.';
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message;
  if (typeof err === 'object' && err && 'message' in err) return String((err as { message: unknown }).message);
  return 'Something went wrong.';
}
