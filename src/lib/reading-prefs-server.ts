import { cookies } from "next/headers";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";
import { PREFS_COOKIE, normalizePrefs, parsePrefsCookie, type ReadingPrefs } from "@/lib/prefs";

/** Reading settings for this visitor: from the database if signed in, otherwise from the browser cookie. */
export const getReadingPrefs = cache(async (): Promise<ReadingPrefs> => {
  const cookieStore = await cookies();
  const fromCookie = parsePrefsCookie(cookieStore.get(PREFS_COOKIE)?.value);
  const userId = await getUserId();
  if (!userId) return fromCookie;

  const supabase = await createClient();
  const { data } = await supabase
    .from("profile_prefs")
    .select("text_size, font, line_spacing, contrast, theme, reduce_motion")
    .eq("profile_id", userId)
    .maybeSingle();
  return data ? normalizePrefs(data) : fromCookie;
});
