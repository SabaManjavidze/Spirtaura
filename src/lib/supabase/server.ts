import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { requireSupabaseEnv } from './config';

/**
 * Server Supabase client for Server Components, Server Actions, and Route
 * Handlers. Uses the anon key + the caller's auth cookies, so RLS applies
 * exactly as it would in the browser.
 */
export async function createSupabaseServerClient() {
  const { url, anonKey } = requireSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component (read-only cookies) — session
          // refresh cookies are set by middleware instead. Safe to ignore.
        }
      },
    },
  });
}
