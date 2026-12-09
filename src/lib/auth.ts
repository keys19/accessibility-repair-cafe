import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type CurrentProfile = {
  id: string;
  display_name: string;
  is_admin: boolean;
};

/** The signed-in user's id, or null. Cached for the length of one request. */
export const getUserId = cache(async (): Promise<string | null> => {
  if (!hasSupabaseEnv()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return (data?.claims?.sub as string | undefined) ?? null;
});

/** The signed-in user's profile, or null. */
export const getCurrentProfile = cache(async (): Promise<CurrentProfile | null> => {
  const id = await getUserId();
  if (!id) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, is_admin")
    .eq("id", id)
    .maybeSingle();
  return data ?? null;
});

/** Use at the top of pages that need someone signed in. */
export async function requireProfile(nextPath: string): Promise<CurrentProfile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  return profile;
}

/** Only allow same-site paths after sign-in (blocks "//evil.com" and full URLs). */
export function safeNextPath(next: unknown, fallback = "/"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
