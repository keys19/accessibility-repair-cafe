"use server";

import { capitalFirst } from "@/lib/format";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";
import type { FormState } from "@/components/ui/form-message";
import type { ActionResult } from "./engage";

const SIGNED_OUT = "You need to be signed in to do that. Sign in, then try again.";
const SECTIONS = ["talk", "fix", "resources"] as const;
type Section = (typeof SECTIONS)[number];

/** Count one view. Called once per post per browser session. */
export async function recordView(postId: string) {
  const supabase = await createClient();
  await supabase.rpc("increment_post_view", { p_post_id: postId });
}

export async function addComment(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: SIGNED_OUT };

  const postId = String(formData.get("post_id") ?? "");
  const parentId = String(formData.get("parent_id") ?? "") || null;
  const sectionRaw = String(formData.get("section") ?? "talk");
  // Replies to a reply are always conversation, so follow-up questions never count as fixes.
  const section: Section = parentId ? "talk" : (SECTIONS as readonly string[]).includes(sectionRaw) ? (sectionRaw as Section) : "talk";
  const body = String(formData.get("body") ?? "").trim();
  const isAnonymous = formData.get("is_anonymous") === "on";

  if (!body) {
    return { status: "error", message: "Your reply is empty. Write something, then post it.", fields: { body: "Write your reply here." } };
  }
  if (body.length > 10000) {
    return { status: "error", message: "That reply is too long. Keep it under 10,000 characters, or split it into two replies.", values: { body } };
  }

  const supabase = await createClient();
  const newId = crypto.randomUUID();
  const { error } = await supabase.from("comments").insert({
      id: newId,
      post_id: postId,
      parent_id: parentId,
      author_id: userId,
      section,
      body,
      is_anonymous: isAnonymous,
    });
  if (error) return { status: "error", message: "Your reply didn't post. Please try again in a moment.", values: { body } };

  revalidatePath(`/posts/${postId}`);
  return {
    status: "success",
    message: isAnonymous ? "Your reply is posted anonymously." : "Your reply is posted.",
    data: { id: newId, section },
  };
}

export async function deleteComment(commentId: string, postId: string): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const supabase = await createClient();
  const { error } = await supabase.from("comments").delete().eq("id", commentId);
  if (error) return { ok: false, message: "We couldn't delete that reply. Please try again." };
  revalidatePath(`/posts/${postId}`);
  return { ok: true, data: undefined };
}

/** The post's author marks a reply as the fix (or unmarks it). Marking sets the post to solved. */
export async function markAsFix(postId: string, commentId: string | null): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("posts")
    .update({ answer_id: commentId, status: commentId ? "solved" : "open" }, { count: "exact" })
    .eq("id", postId)
    .eq("author_id", userId);
  if (error || !count) return { ok: false, message: "Only the person who asked can mark the fix. If that's you, please try again." };
  revalidatePath(`/posts/${postId}`);
  revalidatePath("/discover");
  return { ok: true, data: undefined };
}

export async function setPostStatus(postId: string, status: "open" | "solved"): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const supabase = await createClient();
  const update = status === "open" ? { status, answer_id: null } : { status };
  const { error } = await supabase.from("posts").update(update).eq("id", postId).eq("author_id", userId);
  if (error) return { ok: false, message: "We couldn't change the status. Please try again." };
  revalidatePath(`/posts/${postId}`);
  return { ok: true, data: undefined };
}

export async function reportItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: SIGNED_OUT };
  const itemType = formData.get("item_type") === "comment" ? "comment" : "post";
  const itemId = String(formData.get("item_id") ?? "");
  const reason = String(formData.get("reason") ?? "");
  const details = String(formData.get("details") ?? "").trim().slice(0, 1000);
  if (!reason) return { status: "error", message: "Choose a reason so an admin knows what to look for." };

  const supabase = await createClient();
  const { error } = await supabase.from("reports").insert({
    reporter_id: userId,
    item_type: itemType,
    item_id: itemId,
    reason: details ? `${reason}: ${details}` : reason,
  });
  if (error?.code === "23505") {
    return { status: "success", message: "You've already reported this. An admin will look at it. Thank you." };
  }
  if (error) return { status: "error", message: "Your report didn't send. Please try again." };
  return { status: "success", message: "Thanks. An admin will look at it. You won't be named to the person who posted it." };
}

/** Delete a post (author or admin). Replies go with it. The screenshot file is removed too. */
export async function deletePost(postId: string) {
  const userId = await getUserId();
  if (!userId) redirect(`/sign-in?next=/posts/${postId}`);
  const supabase = await createClient();
  const { data: post } = await supabase.from("posts").select("screenshot_url").eq("id", postId).maybeSingle();
  const { error } = await supabase.from("posts").delete().eq("id", postId);
  if (error) redirect(`/posts/${postId}?error=delete`);
  const path = post?.screenshot_url?.split("/storage/v1/object/public/screenshots/")[1];
  if (path) await supabase.storage.from("screenshots").remove([decodeURIComponent(path)]);
  revalidatePath("/discover");
  redirect("/discover?deleted=1");
}

// ---------------------------------------------------------------------
// Ask a question / edit a post
// ---------------------------------------------------------------------

type PostInput = {
  title: string;
  body: string;
  communityId: string | null;
  isAnonymous: boolean;
  screenshotUrl: string | null;
  screenshotAlt: string | null;
  tagIds: string[];
};

function readPostForm(formData: FormData): { input: PostInput; fields: Record<string, string> } {
  const uuid = /^[0-9a-f-]{36}$/i;
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const communityRaw = String(formData.get("community_id") ?? "");
  const screenshotUrl = String(formData.get("screenshot_url") ?? "").trim() || null;
  const screenshotAlt = String(formData.get("screenshot_alt") ?? "").trim() || null;
  const tagIds = [...new Set(formData.getAll("tag").map(String).filter((t) => uuid.test(t)))];

  const fields: Record<string, string> = {};
  if (title.length < 3) fields.title = "Write a short sentence about what's going wrong (at least 3 characters).";
  if (title.length > 200) fields.title = "Keep this part under 200 characters. Put the rest in the details box.";
  if (body.length > 20000) fields.body = "That's very long. Keep it under 20,000 characters.";
  if (screenshotUrl && !screenshotAlt) fields.screenshot_alt = "Describe the screenshot in a few words, so people using screen readers know what it shows.";
  if (screenshotAlt && screenshotAlt.length > 300) fields.screenshot_alt = "Keep the description under 300 characters.";
  if (screenshotUrl && !screenshotUrl.includes("/storage/v1/object/public/screenshots/")) fields.screenshot_alt = "That screenshot didn't upload properly. Remove it and try again.";

  return {
    input: {
      title,
      body,
      communityId: uuid.test(communityRaw) ? communityRaw : null,
      isAnonymous: formData.get("is_anonymous") === "on",
      screenshotUrl,
      screenshotAlt: screenshotUrl ? screenshotAlt : null,
      tagIds,
    },
    fields,
  };
}

function formValues(formData: FormData) {
  return {
    title: String(formData.get("title") ?? ""),
    body: String(formData.get("body") ?? ""),
    screenshot_alt: String(formData.get("screenshot_alt") ?? ""),
  };
}

/** Selecting "Android 15" also tags the post "Android phone", so parent filters find it. */
async function withParentTags(tagIds: string[]) {
  if (!tagIds.length) return tagIds;
  const supabase = await createClient();
  const { data } = await supabase.from("tags").select("id, parent_id").in("id", tagIds);
  const all = new Set(tagIds);
  for (const t of data ?? []) if (t.parent_id) all.add(t.parent_id);
  return [...all];
}

export async function createPost(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: SIGNED_OUT };
  const { input, fields } = readPostForm(formData);
  if (Object.keys(fields).length) {
    return { status: "error", message: "A few things need fixing before you post. See the messages in red.", fields, values: formValues(formData) };
  }

  const supabase = await createClient();
  const { data: post, error } = await supabase
    .from("posts")
    .insert({
      author_id: userId,
      title: input.title,
      body: input.body,
      community_id: input.communityId,
      is_anonymous: input.isAnonymous,
      screenshot_url: input.screenshotUrl,
      screenshot_alt: input.screenshotAlt,
    })
    .select("id")
    .single();
  if (error || !post) {
    return { status: "error", message: "Your question didn't post. Nothing was lost: please try again in a moment.", values: formValues(formData) };
  }

  const tagIds = await withParentTags(input.tagIds);
  if (tagIds.length) {
    await supabase.from("post_tags").insert(tagIds.map((tag_id) => ({ post_id: post.id, tag_id })));
  }
  revalidatePath("/discover");
  revalidatePath("/");
  redirect(`/posts/${post.id}?posted=1`);
}

export async function updatePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) return { status: "error", message: SIGNED_OUT };
  const postId = String(formData.get("post_id") ?? "");
  const { input, fields } = readPostForm(formData);
  if (Object.keys(fields).length) {
    return { status: "error", message: "A few things need fixing before you save. See the messages in red.", fields, values: formValues(formData) };
  }

  const supabase = await createClient();
  const { data: before } = await supabase.from("posts").select("screenshot_url").eq("id", postId).eq("author_id", userId).maybeSingle();
  if (!before) return { status: "error", message: "Only the person who asked can edit this post." };

  const { error } = await supabase
    .from("posts")
    .update({
      title: input.title,
      body: input.body,
      community_id: input.communityId,
      is_anonymous: input.isAnonymous,
      screenshot_url: input.screenshotUrl,
      screenshot_alt: input.screenshotAlt,
    })
    .eq("id", postId);
  if (error) return { status: "error", message: "Your changes didn't save. Please try again.", values: formValues(formData) };

  // Replace tags
  const wanted = new Set(await withParentTags(input.tagIds));
  const { data: current } = await supabase.from("post_tags").select("tag_id").eq("post_id", postId);
  const have = new Set((current ?? []).map((r) => r.tag_id));
  const remove = [...have].filter((t) => !wanted.has(t));
  const add = [...wanted].filter((t) => !have.has(t));
  if (remove.length) await supabase.from("post_tags").delete().eq("post_id", postId).in("tag_id", remove);
  if (add.length) await supabase.from("post_tags").insert(add.map((tag_id) => ({ post_id: postId, tag_id })));

  // Old screenshot replaced or removed: delete the file
  if (before.screenshot_url && before.screenshot_url !== input.screenshotUrl) {
    const path = before.screenshot_url.split("/storage/v1/object/public/screenshots/")[1];
    if (path) await supabase.storage.from("screenshots").remove([decodeURIComponent(path)]);
  }

  revalidatePath(`/posts/${postId}`);
  revalidatePath("/discover");
  redirect(`/posts/${postId}?edited=1`);
}

/** Add a new tag (e.g. a phone model that isn't listed yet). Returns the existing one if it's already there. */
export async function createTag(
  name: string,
  kind: "device" | "app" | "topic" | "need" | "place",
): Promise<ActionResult<{ id: string; name: string; kind: string; parent_id: string | null }>> {
  const userId = await getUserId();
  if (!userId) return { ok: false, message: SIGNED_OUT };
  const clean = capitalFirst(name.replace(/\s+/g, " ").trim());
  if (clean.length < 2 || clean.length > 60) return { ok: false, message: "Tag names need 2 to 60 characters, like “Galaxy A54”." };
  const supabase = await createClient();
  const { data: existing } = await supabase.from("tags").select("id, name, kind, parent_id").eq("kind", kind).ilike("name", clean).maybeSingle();
  if (existing) return { ok: true, data: { ...existing, name: capitalFirst(existing.name) } };
  const { data, error } = await supabase.from("tags").insert({ name: clean, kind }).select("id, name, kind, parent_id").single();
  if (error || !data) return { ok: false, message: "We couldn't add that tag. Please try again." };
  revalidatePath("/discover");
  return { ok: true, data };
}
