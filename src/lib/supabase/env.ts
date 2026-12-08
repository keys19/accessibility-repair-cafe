/**
 * Reads the two public Supabase values from .env.local.
 * These are safe in the browser. Never put the service-role (secret) key here.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase isn't set up yet: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is empty. " +
        "Paste both values into .env.local (Supabase → Project Settings → API), then restart `npm run dev`.",
    );
  }

  return { url, anonKey };
}

/** True when both values are filled in. Used by the proxy to skip work until then. */
export function hasSupabaseEnv() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
