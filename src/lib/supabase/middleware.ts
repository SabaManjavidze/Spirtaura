import type { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { requireSupabaseEnv } from "./config";

/**
 * Refreshes the Supabase auth session in middleware so server components
 * always see a valid token. Refreshed cookies are attached to the response
 * next-intl already produced.
 */
export async function updateSupabaseSession(
  request: NextRequest,
  response: NextResponse,
): Promise<void> {
  const { url, anonKey } = requireSupabaseEnv();
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });
  // Triggers a token refresh when the access token is expired.
  await supabase.auth.getUser();
}
