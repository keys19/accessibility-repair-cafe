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
  const roles = formData.getAll("role").map(String).filter((r): r is (typeof ROLES)[number] => (ROLES as readonly string[]).includes(r));

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ display_name: name }).eq("id", userId);
  if (error) return { status: "error", message: "Your name didn't save. Please try again.", values: { display_name: name } };

  const { data: current } = await supabase.from("profile_roles").select("role").eq("profile_id", userId);
  const have = new Set((current ?? []).map((r) => r.role));
  const remove = [...have].filter((r) => !roles.includes(r));
  const add = roles.filter((r) => !have.has(r));
  if (remove.length) await supabase.from("profile_roles").delete().eq("profile_id", userId).in("role", remove);
  if (add.length) await supabase.from("profile_roles").insert(add.map((role) => ({ profile_id: userId, role })));

  revalidatePath("/", "layout");
  return { status: "success", message: "Your profile is saved." };
}

export async function updateInterests(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: "You need to be signed in to change your interests." };
  const wanted = new Set(formData.getAll("tag").map(String).filter((t) => /^[0-9a-f-]{36}$/i.test(t)));
  const supabase = await createClient();
  const { data: current } = await supabase.from("tag_follows").select("tag_id").eq("profile_id", userId);
  const have = new Set((current ?? []).map((r) => r.tag_id));
  const remove = [...have].filter((t) => !wanted.has(t));
  const add = [...wanted].filter((t) => !have.has(t));
  if (remove.length) await supabase.from("tag_follows").delete().eq("profile_id", userId).in("tag_id", remove);
  if (add.length) {
    const { error } = await supabase.from("tag_follows").insert(add.map((tag_id) => ({ profile_id: userId, tag_id })));
    if (error) return { status: "error", message: "Your interests didn't save. Please try again." };
  }
  revalidatePath("/");
  return { status: "success", message: "Your interests are saved. Recommendations on your home page will use them." };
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
