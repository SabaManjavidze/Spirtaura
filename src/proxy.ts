import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import { isSupabaseConfigured } from './lib/supabase/config';
import { updateSupabaseSession } from './lib/supabase/middleware';

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const response = intlMiddleware(request);

  // Keep Supabase auth sessions fresh (no-op when unconfigured).
  if (isSupabaseConfigured()) {
    try {
      await updateSupabaseSession(request, response);
    } catch (err) {
      console.error('[proxy] supabase session refresh failed:', err);
    }
  }

  return response;
}

export const config = {
  // Skip API routes, auth callbacks, Next internals, and files.
  matcher: ['/((?!api|auth|_next|_vercel|.*\\..*).*)'],
};
