import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./database.types";
import { getSupabaseEnv, hasSupabaseEnv } from "./env";

/**
 * Refreshes the signed-in user's session (if any) on every request and
 * passes the updated auth cookies on to both the page and the browser.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Until .env.local is filled in, let the site run without Supabase.
  if (!hasSupabaseEnv()) return response;

  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Don't put code between createServerClient and getClaims():
  // this call is what refreshes an expiring session.
  await supabase.auth.getClaims();

  return response;
}
