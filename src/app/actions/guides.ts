"use server";

import { capitalFirst } from "@/lib/format";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getUserId } from "@/lib/auth";
import type { FormState } from "@/components/ui/form-message";

const SIGNED_OUT = "You need to be signed in to do that. Sign in, then try again.";
const uuid = /^[0-9a-f-]{36}$/i;

function readGuide(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const tagIds = [...new Set(formData.getAll("tag").map(String).filter((t) => uuid.test(t)))];
  const sourcePostId = String(formData.get("source_post_id") ?? "");
  const fields: Record<string, string> = {};
  if (title.length < 3 || title.length > 200) fields.title = "Give the guide a title between 3 and 200 characters, like “Make text bigger on a Galaxy A54”.";
  if (body.length < 20) fields.body = "Write the steps. Put one step on each line so they're easy to follow.";
  return { title, body, tagIds, sourcePostId: uuid.test(sourcePostId) ? sourcePostId : null, fields, values: { title, body } };
}

async function setGuideTags(guideId: string, tagIds: string[]) {
  const supabase = await createClient();
  const { data: current } = await supabase.from("guide_tags").select("tag_id").eq("guide_id", guideId);
  const have = new Set((current ?? []).map((r) => r.tag_id));
  const want = new Set(tagIds);
  const remove = [...have].filter((t) => !want.has(t));
  const add = [...want].filter((t) => !have.has(t));
  if (remove.length) await supabase.from("guide_tags").delete().eq("guide_id", guideId).in("tag_id", remove);
  if (add.length) await supabase.from("guide_tags").insert(add.map((tag_id) => ({ guide_id: guideId, tag_id })));
}

export async function createGuide(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: SIGNED_OUT };
  const g = readGuide(formData);
  if (Object.keys(g.fields).length) return { status: "error", message: "A few things need fixing. See the messages in red.", fields: g.fields, values: g.values };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guides")
    .insert({ author_id: userId, title: g.title, body: g.body, source_post_id: g.sourcePostId })
    .select("id")
    .single();
  if (error || !data) return { status: "error", message: "Your guide didn't save. Please try again.", values: g.values };
  await setGuideTags(data.id, g.tagIds);
  revalidatePath("/guides");
  if (g.sourcePostId) revalidatePath(`/posts/${g.sourcePostId}`);
  redirect(`/guides/${data.id}?created=1`);
}

export async function updateGuide(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: SIGNED_OUT };
  const guideId = String(formData.get("guide_id") ?? "");
  const g = readGuide(formData);
  if (Object.keys(g.fields).length) return { status: "error", message: "A few things need fixing. See the messages in red.", fields: g.fields, values: g.values };
  const supabase = await createClient();
  const { error, count } = await supabase.from("guides").update({ title: g.title, body: g.body }, { count: "exact" }).eq("id", guideId);
  if (error || !count) return { status: "error", message: "Only the guide's author can edit it directly. Others can suggest an edit.", values: g.values };
  await setGuideTags(guideId, g.tagIds);
  revalidatePath(`/guides/${guideId}`);
  redirect(`/guides/${guideId}?edited=1`);
}

export async function deleteGuide(guideId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from("guides").delete().eq("id", guideId);
  revalidatePath("/guides");
  redirect("/guides?deleted=1");
}

export async function suggestEdit(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: SIGNED_OUT };
  const guideId = String(formData.get("guide_id") ?? "");
  const proposed = String(formData.get("proposed_body") ?? "").trim();
  const current = String(formData.get("current_body") ?? "").trim();
  if (proposed.length < 20) return { status: "error", message: "The suggested guide is too short. Keep the steps and change what needs fixing.", values: { proposed_body: proposed } };
  if (proposed === current) return { status: "error", message: "You haven't changed anything yet. Edit the steps, then send your suggestion.", values: { proposed_body: proposed } };
  const supabase = await createClient();
  const { error } = await supabase.from("guide_edits").insert({ guide_id: guideId, author_id: userId, proposed_body: proposed });
  if (error) return { status: "error", message: "Your suggestion didn't send. Please try again.", values: { proposed_body: proposed } };
  revalidatePath(`/guides/${guideId}`);
  return { status: "success", message: "Thanks! The guide's author will see your suggestion and can accept it." };
}

/** The guide's author (or an admin) accepts or rejects a suggested edit. Accepting copies it into the guide. */
export async function decideEdit(editId: string, guideId: string, status: "accepted" | "rejected"): Promise<void> {
  const supabase = await createClient();
  await supabase.from("guide_edits").update({ status }).eq("id", editId).eq("status", "pending");
  revalidatePath(`/guides/${guideId}`);
  redirect(`/guides/${guideId}?edit=${status}`);
}

// ---------------------------------------------------------------------
// Groups (admins create and edit them)
// ---------------------------------------------------------------------

function readGroup(formData: FormData) {
  const name = capitalFirst(String(formData.get("name") ?? "").trim().slice(0, 80));
  const type = formData.get("type") === "local" ? "local" : "topic";
  const description = String(formData.get("description") ?? "").trim() || null;
  const rules = String(formData.get("rules") ?? "").trim() || null;
  const start_guide = String(formData.get("start_guide") ?? "").trim() || null;
  return { name, type, description, rules, start_guide } as const;
}

export async function saveGroup(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) return { status: "error", message: "Only admins can create or change groups." };
  const group = readGroup(formData);
  if (!group.name) return { status: "error", message: "Give the group a name.", fields: { name: "Enter a name, like “Low vision”." } };
  const id = String(formData.get("community_id") ?? "");
  const supabase = await createClient();
  if (uuid.test(id)) {
    const { error } = await supabase.from("communities").update(group).eq("id", id);
    if (error) return { status: "error", message: "The group didn't save. Please try again." };
    revalidatePath(`/groups/${id}`);
    redirect(`/groups/${id}`);
  }
  const { data, error } = await supabase.from("communities").insert(group).select("id").single();
  if (error || !data) return { status: "error", message: "The group didn't save. Please try again." };
  revalidatePath("/groups");
  redirect(`/groups/${data.id}`);
}
