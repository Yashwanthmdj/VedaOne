import '@/services/webCrypto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { readPublicEnv } from '@/config/env';
import { createSessionStorage } from '@/services/sessionStorage';

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const env = readPublicEnv();
  if (!env.supabaseConfigured || !env.EXPO_PUBLIC_SUPABASE_URL || !env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return null;
  }
  if (!client) {
    client = createClient(env.EXPO_PUBLIC_SUPABASE_URL, env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        storage: createSessionStorage(),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: 'pkce',
      },
    });
  }
  return client;
}
