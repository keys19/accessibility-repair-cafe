"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getUserId, safeNextPath } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PREFS_COOKIE, normalizePrefs } from "@/lib/prefs";
import type { FormState } from "@/components/ui/form-message";

const ROLES = ["lived_experience", "supporter", "tech_helper"] as const;

/** Save reading settings: always in a browser cookie, and in the database when signed in. */
export async function saveReadingPrefs(_prev: FormState, formData: FormData): Promise<FormState> {
  const prefs = normalizePrefs({
        text_size: formData.get("text_size"),
        font: formData.get("font"),
        line_spacing: formData.get("line_spacing"),
        contrast: formData.get("contrast"),
        theme: formData.get("theme"),
    reduce_motion: formData.get("reduce_motion"),
  });

  const cookieStore = await cookies();
  cookieStore.set(PREFS_COOKIE, JSON.stringify(prefs), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: false,
  });

  const userId = await getUserId();
  if (userId) {
    const supabase = await createClient();
    const { error } = await supabase.from("profile_prefs").upsert({ profile_id: userId, ...prefs });
    if (error) {
      return { status: "error", message: "Your settings are saved in this browser, but didn't save to your account. Try again to use them on other devices." };
    }
  }
  revalidatePath("/", "layout");
  return {
    status: "success",
    message: userId
        ? "Saved. Your settings now apply on every device you sign in on."
        : "Saved in this browser. Sign in to use them on your other devices too.",
  };
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: "You need to be signed in to change your profile." };
  const name = String(formData.get("display_name") ?? "").trim();
  if (!name || name.length > 50) {
    return { status: "error", message: "Your name needs 1 to 50 characters.", fields: { display_name: "Enter a name others will see, up to 50 characters." }, values: { display_name: name } };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ display_name: name }).eq("id", userId);
  if (error) return { status: "error", message: "Your name didn't save. Please try again.", values: { display_name: name } };

  revalidatePath("/", "layout");
  return { status: "success", message: "Your name is saved." };
}

export type ToggleResult = { ok: true } | { ok: false; message: string };

/** "How you take part": saves one tick as soon as it's pressed. */
export async function setRole(role: string, on: boolean): Promise<ToggleResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: "You've been signed out. Sign in again, then try again." };
  if (!(ROLES as readonly string[]).includes(role)) return { ok: false, message: "That choice didn't save. Reload the page and try again." };
  const supabase = await createClient();
  const r = role as (typeof ROLES)[number];
  const { error } = on
    ? await supabase.from("profile_roles").upsert({ profile_id: userId, role: r }, { onConflict: "profile_id,role", ignoreDuplicates: true })
    : await supabase.from("profile_roles").delete().eq("profile_id", userId).eq("role", r);
  if (error) return { ok: false, message: "That didn't save. Check your internet and try again." };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** "Your interests": saves one tick as soon as it's pressed. */
export async function setInterest(tagId: string, on: boolean): Promise<ToggleResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: "You've been signed out. Sign in again, then try again." };
  if (!/^[0-9a-f-]{36}$/i.test(tagId)) return { ok: false, message: "That choice didn't save. Reload the page and try again." };
  const supabase = await createClient();
  const { error } = on
    ? await supabase.from("tag_follows").upsert({ profile_id: userId, tag_id: tagId }, { onConflict: "profile_id,tag_id", ignoreDuplicates: true })
    : await supabase.from("tag_follows").delete().eq("profile_id", userId).eq("tag_id", tagId);
  if (error) return { ok: false, message: "That didn't save. Check your internet and try again." };
  revalidatePath("/");
  return { ok: true };
}

/** First sign-in with Google: pick the name other people will see, then carry on. */
export async function chooseName(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: "You've been signed out. Please sign in again." };
  const name = String(formData.get("display_name") ?? "").trim();
  const next = safeNextPath(formData.get("next"));
  if (!name || name.length > 50) {
    return { status: "error", message: "Your name needs 1 to 50 characters.", fields: { display_name: "Enter a name others will see, up to 50 characters. A nickname is fine." }, values: { display_name: name } };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ display_name: name }).eq("id", userId);
  if (error) return { status: "error", message: "Your name didn't save. Please try again.", values: { display_name: name } };
  revalidatePath("/", "layout");
  redirect(next);
}
