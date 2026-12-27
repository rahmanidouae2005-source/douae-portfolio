import type { SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;
let pendingPromise: Promise<SupabaseClient | null> | null = null;

/**
 * Dynamically imports @supabase/supabase-js ONLY when VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY are configured, keeping the initial visitor bundle lean.
 */
export async function getSupabaseClientAsync(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null;
  if (client) return client;
  if (!pendingPromise) {
    pendingPromise = import('@supabase/supabase-js')
      .then(({ createClient }) => {
        client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
          },
          realtime: {
            params: {
              eventsPerSecond: 5,
            },
          },
        });
        return client;
      })
      .catch(() => null);
  }
  return pendingPromise;
}

export function getSupabaseClient(): SupabaseClient | null {
  return client;
}
