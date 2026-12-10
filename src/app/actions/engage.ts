"use server";

import { capitalFirst } from "@/lib/format";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";

type VoteItem = "post" | "comment" | "guide";
type SaveItem = "post" | "guide";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; message: string };

const SIGNED_OUT = "You need to be signed in to do that. Sign in, then try again.";

export async function toggleUpvote(itemType: VoteItem, itemId: string): Promise<ActionResult<{ upvoted: boolean; count: number }>> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("upvotes")
    .select("item_id")
    .eq("profile_id", userId)
    .eq("item_type", itemType)
    .eq("item_id", itemId)
    .maybeSingle();

  const { error } = existing
    ? await supabase.from("upvotes").delete().eq("profile_id", userId).eq("item_type", itemType).eq("item_id", itemId)
    : await supabase.from("upvotes").insert({ profile_id: userId, item_type: itemType, item_id: itemId });
  if (error) return { ok: false, message: "Your upvote didn't save. Please try again." };

  const { data } =
    itemType === "post"
      ? await supabase.from("posts_public").select("upvote_count").eq("id", itemId).maybeSingle()
      : itemType === "comment"
        ? await supabase.from("comments_public").select("upvote_count").eq("id", itemId).maybeSingle()
        : await supabase.from("guides").select("upvote_count").eq("id", itemId).maybeSingle();
  if (itemType === "post") revalidatePath(`/posts/${itemId}`);
  return { ok: true, data: { upvoted: !existing, count: data?.upvote_count ?? 0 } };
}

export type SaveState = {
  savedItemId: string | null;
  folders: { id: string; name: string; checked: boolean }[];
};

async function loadSaveState(userId: string, itemType: SaveItem, itemId: string): Promise<SaveState> {
  const supabase = await createClient();
  const [{ data: item }, { data: folders }] = await Promise.all([
    supabase.from("saved_items").select("id").eq("profile_id", userId).eq("item_type", itemType).eq("item_id", itemId).maybeSingle(),
    supabase.from("saved_folders").select("id, name").eq("profile_id", userId).order("created_at"),
  ]);
  let inFolders = new Set<string>();
  if (item) {
    const { data } = await supabase.from("saved_folder_items").select("folder_id").eq("saved_item_id", item.id);
    inFolders = new Set((data ?? []).map((r) => r.folder_id));
  }
  return {
    savedItemId: item?.id ?? null,
    folders: (folders ?? []).map((f) => ({ id: f.id, name: f.name, checked: inFolders.has(f.id) })),
  };
}

/** Save (if not already saved) and return the folder list for the "Save to a folder" sheet. */
export async function saveItem(itemType: SaveItem, itemId: string): Promise<ActionResult<SaveState>> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const supabase = await createClient();
  const { error } = await supabase
    .from("saved_items")
    .upsert({ profile_id: userId, item_type: itemType, item_id: itemId }, { onConflict: "profile_id,item_type,item_id", ignoreDuplicates: true });
  if (error) return { ok: false, message: "We couldn't save that. Please try again." };
  revalidatePath("/saved");
  return { ok: true, data: await loadSaveState(userId, itemType, itemId) };
}

export async function unsaveItem(itemType: SaveItem, itemId: string): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const supabase = await createClient();
  const { error } = await supabase.from("saved_items").delete().eq("profile_id", userId).eq("item_type", itemType).eq("item_id", itemId);
  if (error) return { ok: false, message: "We couldn't unsave that. Please try again." };
  revalidatePath("/saved");
  return { ok: true, data: undefined };
}

export async function setFolderMembership(savedItemId: string, folderId: string, inFolder: boolean): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const supabase = await createClient();
  const { error } = inFolder
    ? await supabase.from("saved_folder_items").upsert({ folder_id: folderId, saved_item_id: savedItemId }, { ignoreDuplicates: true })
    : await supabase.from("saved_folder_items").delete().eq("folder_id", folderId).eq("saved_item_id", savedItemId);
  if (error) return { ok: false, message: "That folder change didn't save. Please try again." };
  revalidatePath("/saved");
  return { ok: true, data: undefined };
}

export async function createFolder(name: string, addSavedItemId?: string | null): Promise<ActionResult<{ id: string; name: string }>> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const clean = capitalFirst(name.trim());
  if (!clean) return { ok: false, message: "Type a name for the folder first, like “Banking help”." };
  if (clean.length > 60) return { ok: false, message: "Folder names can be up to 60 characters. Try a shorter name." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("saved_folders").insert({ profile_id: userId, name: clean }).select("id, name").single();
  if (error || !data) return { ok: false, message: "We couldn't create that folder. Please try again." };
  if (addSavedItemId) {
    await supabase.from("saved_folder_items").insert({ folder_id: data.id, saved_item_id: addSavedItemId });
  }
  revalidatePath("/saved");
  return { ok: true, data };
}

export async function renameFolder(folderId: string, formData: FormData): Promise<void> {
  const userId = await getUserId();
  if (!userId) return;
  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  if (!name) return;
  const supabase = await createClient();
  await supabase.from("saved_folders").update({ name }).eq("id", folderId).eq("profile_id", userId);
  revalidatePath("/saved");
}

/** Deleting a folder keeps the posts in All saved (only the folder links go). */
export async function deleteFolder(folderId: string): Promise<void> {
  const userId = await getUserId();
  if (!userId) return;
  const supabase = await createClient();
  await supabase.from("saved_folders").delete().eq("id", folderId).eq("profile_id", userId);
  revalidatePath("/saved");
  redirect("/saved?folder_deleted=1");
}

export async function createFolderForm(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "");
  const res = await createFolder(name);
  if (res.ok) {
    redirect(`/saved?folder=${res.data.id}`);
  }
}
