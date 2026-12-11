import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";
import { getAllTags, type MemberRole, type Tag } from "@/lib/data";
import type { Database } from "@/lib/supabase/database.types";

export type GuideRow = Database["public"]["Tables"]["guides"]["Row"];

export type GuideCardData = {
  id: string;
  title: string;
  excerpt: string;
  steps: string[];
  authorId: string | null;
  authorName: string;
  authorRole: MemberRole | null;
  tags: Tag[];
  tagIds: string[];
  upvoteCount: number;
  upvoted: boolean;
  saved: boolean;
  createdAt: string;
  updatedAt: string;
  sourcePostId: string | null;
};

export async function hydrateGuides(rows: GuideRow[]): Promise<GuideCardData[]> {
  if (!rows.length) return [];
  const ids = rows.map((g) => g.id);
  const authorIds = [...new Set(rows.map((g) => g.author_id).filter((x): x is string => Boolean(x)))];
  const supabase = await createClient();
  const userId = await getUserId();
  const [tags, { data: gt }, { data: profiles }, { data: roles }, { data: votes }, { data: saves }] = await Promise.all([
    getAllTags(),
    supabase.from("guide_tags").select("guide_id, tag_id").in("guide_id", ids),
    authorIds.length ? supabase.from("profiles").select("id, display_name").in("id", authorIds) : Promise.resolve({ data: [] as { id: string; display_name: string }[] }),
    authorIds.length ? supabase.from("profile_roles").select("profile_id, role").in("profile_id", authorIds) : Promise.resolve({ data: [] as { profile_id: string; role: MemberRole }[] }),
    userId ? supabase.from("upvotes").select("item_id").eq("profile_id", userId).eq("item_type", "guide").in("item_id", ids) : Promise.resolve({ data: [] as { item_id: string }[] }),
    userId ? supabase.from("saved_items").select("item_id").eq("profile_id", userId).eq("item_type", "guide").in("item_id", ids) : Promise.resolve({ data: [] as { item_id: string }[] }),
  ]);
  const tagById = new Map(tags.map((t) => [t.id, t]));
  const nameOf = new Map((profiles ?? []).map((p) => [p.id, p.display_name]));
  const roleOf = new Map<string, MemberRole>();
  for (const r of roles ?? []) if (!roleOf.has(r.profile_id)) roleOf.set(r.profile_id, r.role);
  const voted = new Set((votes ?? []).map((v) => v.item_id));
  const saved = new Set((saves ?? []).map((v) => v.item_id));
  return rows.map((g) => {
    const tagIds = (gt ?? []).filter((x) => x.guide_id === g.id).map((x) => x.tag_id);
    const body = g.body.replace(/\s+/g, " ").trim();
    return {
      id: g.id,
      title: g.title,
      excerpt: body.length > 220 ? `${body.slice(0, 217)}…` : body,
      steps: g.body.split("\n").flatMap((line) => line.match(/^\s*\d+[.)]\s+(.*\S)/)?.[1] ?? []),
      authorId: g.author_id,
      authorName: g.author_id ? nameOf.get(g.author_id) ?? "Former member" : "Former member",
      authorRole: g.author_id ? roleOf.get(g.author_id) ?? null : null,
      tags: tagIds.map((id) => tagById.get(id)).filter((t): t is Tag => Boolean(t)),
      tagIds,
      upvoteCount: g.upvote_count,
      upvoted: voted.has(g.id),
      saved: saved.has(g.id),
      createdAt: g.created_at,
      updatedAt: g.updated_at,
      sourcePostId: g.source_post_id,
    };
  });
}
