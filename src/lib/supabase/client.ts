'use client';

import { createBrowserClient } from '@supabase/ssr';
import { requireSupabaseEnv } from './config';

/**
 * Browser Supabase client (anon key, RLS enforced).
 * Singleton — createBrowserClient dedupes internally, but keep one export
 * path so components never construct clients ad hoc.
 */
export function createSupabaseBrowserClient() {
  const { url, anonKey } = requireSupabaseEnv();
  return createBrowserClient(url, anonKey);
}
