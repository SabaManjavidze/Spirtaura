import { createClient } from '@supabase/supabase-js';
import { getSupabaseUrl } from './config';

/**
 * Service-role Supabase client — BYPASSES RLS. Server-only.
 *
 * Use exclusively for trusted server work: creating orders, decrementing
 * stock, validating discount codes, payment webhooks, email capture.
 * Never import from client components; never expose the key.
 */
export function createSupabaseAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('createSupabaseAdminClient must never run in the browser');
  }
  const url = getSupabaseUrl();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      'Supabase admin client requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see .env.example).',
    );
  }
  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
