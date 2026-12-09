"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";

export async function joinGroup(communityId: string): Promise<void> {
  const userId = await getUserId();
  if (!userId) redirect(`/sign-in?next=/groups/${communityId}`);
  const supabase = await createClient();
  await supabase.from("memberships").upsert({ profile_id: userId, community_id: communityId }, { ignoreDuplicates: true });
  revalidatePath(`/groups/${communityId}`);
  revalidatePath("/groups");
  revalidatePath("/");
}

export async function leaveGroup(communityId: string): Promise<void> {
  const userId = await getUserId();
  if (!userId) return;
  const supabase = await createClient();
  await supabase.from("memberships").delete().eq("profile_id", userId).eq("community_id", communityId);
  revalidatePath(`/groups/${communityId}`);
  revalidatePath("/groups");
  revalidatePath("/");
}

/** Mark a group as seen, so "N new" on Home counts from now. */
export async function markGroupSeen(communityId: string): Promise<void> {
  const userId = await getUserId();
  if (!userId) return;
  const supabase = await createClient();
  await supabase.from("memberships").update({ last_seen_at: new Date().toISOString() }).eq("profile_id", userId).eq("community_id", communityId);
}
