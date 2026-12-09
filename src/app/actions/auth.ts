"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/auth";
import type { FormState } from "@/components/ui/form-message";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function siteOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function friendlyAuthError(message: string, status?: number): string {
  if (status === 429 || /rate limit|too many/i.test(message)) {
    return "Too many sign-in emails have been sent in a short time. Please wait a few minutes, then try again.";
  }
  if (/signups not allowed|user not found/i.test(message)) {
    return "We couldn't find an account with that email. Check the spelling, or create an account instead.";
  }
  if (/invalid.*email/i.test(message)) {
    return "That email address doesn't look right. Check it and try again.";
  }
  return "We couldn't send the sign-in email just now. Please try again in a minute.";
}

export async function sendSignInLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const next = safeNextPath(formData.get("next"));

  if (!EMAIL_RE.test(email)) {
    return { status: "error", message: "Enter your email address, like name@example.com.", fields: { email: "Enter a full email address, like name@example.com." }, values: { email } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) return { status: "error", message: friendlyAuthError(error.message, error.status), values: { email } };
  return {
    status: "success",
    message: "Check your email. We've sent you a link to sign in. It works once and lasts one hour. Open it on this device.",
  };
}

export async function sendSignUpLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const displayName = String(formData.get("display_name") ?? "").trim();
  const next = safeNextPath(formData.get("next"));

  const fields: Record<string, string> = {};
  if (displayName.length < 1) fields.display_name = "Enter the name other people will see. It can be a nickname.";
  else if (displayName.length > 50) fields.display_name = "Use 50 characters or fewer.";
  if (!EMAIL_RE.test(email)) fields.email = "Enter a full email address, like name@example.com.";
  if (Object.keys(fields).length) {
    return { status: "error", message: "Some details need fixing. See the messages below each box.", fields, values: { email, display_name: displayName } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: { display_name: displayName },
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) return { status: "error", message: friendlyAuthError(error.message, error.status), values: { email, display_name: displayName } };
  return {
    status: "success",
    message: "Check your email. We've sent you a link to finish creating your account. It lasts one hour. Open it on this device.",
  };
}

/** Start "Continue with Google". Supabase sends the person to Google, then back to /auth/callback. */
export async function signInWithGoogle(formData: FormData) {
  const next = safeNextPath(formData.get("next"));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) redirect(`/sign-in?error=google&next=${encodeURIComponent(next)}`);
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
