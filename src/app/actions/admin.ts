"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";

/** Admin decision on a reported post or comment: keep it ("approved") or remove it ("removed"). */
export async function resolveReports(itemType: "post" | "comment", itemId: string, status: "approved" | "removed") {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) redirect("/");
  const supabase = await createClient();
  const { error } = await supabase.rpc("resolve_reports", { p_item_type: itemType, p_item_id: itemId, p_status: status });
  if (error) redirect("/admin/reports?error=1");
  revalidatePath("/", "layout");
  redirect(`/admin/reports?done=${status === "removed" ? "removed" : "kept"}`);
}
