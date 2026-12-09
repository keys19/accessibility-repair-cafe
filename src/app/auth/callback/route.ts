import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/auth";

/**
 * The link in the sign-in email, and the return from Google, land here.
 * Handles both the default "?code=" link and the "?token_hash=&type=" link
 * (if the email template is changed later).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();
  let userId: string | null = null;

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) userId = data.user?.id ?? null;
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) userId = data.user?.id ?? null;
  }

  if (!userId) {
    // Google sends ?error= when someone cancels or something goes wrong there
    const fromGoogle = searchParams.has("error") || searchParams.has("error_description");
    return NextResponse.redirect(`${origin}/sign-in?error=${fromGoogle ? "google" : "link"}&next=${encodeURIComponent(next)}`);
  }

  // First time with Google: the account has no chosen name yet, so ask for one before carrying on.
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle();
  if (profile?.display_name === "New member") {
    return NextResponse.redirect(`${origin}/welcome?next=${encodeURIComponent(next)}`);
  }
  return NextResponse.redirect(`${origin}${next}`);
}
