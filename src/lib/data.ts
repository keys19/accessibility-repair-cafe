import { capitalFirst } from "@/lib/format";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";
import type { Database } from "@/lib/supabase/database.types";

export type Tag = Database["public"]["Tables"]["tags"]["Row"];
export type TagKind = Database["public"]["Enums"]["tag_kind"];
export type Community = Database["public"]["Tables"]["communities"]["Row"];
export type PostRow = Database["public"]["Views"]["posts_public"]["Row"];
export type MemberRole = Database["public"]["Enums"]["member_role"];

/** Filter groups, in the order they appear in the Discover panel. */
export const TAG_GROUPS: { kind: TagKind; label: string }[] = [
  { kind: "device", label: "Device and system" },
  { kind: "topic", label: "Topics" },
  { kind: "need", label: "Who it helps" },
  { kind: "app", label: "Apps" },
  { kind: "place", label: "Places" },
];

export const getAllTags = cache(async (): Promise<Tag[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("tags").select("*").order("name");
  // Shown with a capital first letter, even if someone typed it in lower case
  return (data ?? []).map((t) => ({ ...t, name: capitalFirst(t.name) }));
});

export const getCommunities = cache(async (): Promise<Community[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("communities").select("*").order("name");
  return data ?? [];
});

/** Everything a post card needs, already looked up. */
export type PostCardData = {
  id: string;
  title: string;
  excerpt: string;
  status: "open" | "solved";
  type: string;
  authorName: string;
  authorRole: MemberRole | null;
  communityId: string | null;
  communityName: string | null;
  tags: Tag[];
  upvoteCount: number;
  commentCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  hasGuide: boolean;
  /** Top-level replies shared as a fix */
  fixCount: number;
  /** The asker chose one of the replies as the fix */
  hasChosenFix: boolean;
  upvoted: boolean;
  saved: boolean;
};

export type ViewerState = { signedIn: boolean };

/** Look up tags, groups, author roles, guides and the viewer's upvotes/saves for a list of posts. */
export async function hydratePosts(rows: PostRow[]): Promise<PostCardData[]> {
  const posts = rows.filter((r): r is PostRow & { id: string } => Boolean(r.id));
  if (!posts.length) return [];
  const ids = posts.map((p) => p.id);
  const authorIds = [...new Set(posts.map((p) => p.author_id).filter((x): x is string => Boolean(x)))];

  const supabase = await createClient();
  const userId = await getUserId();

  const [tags, communities, rolesRes, guidesRes, upvotesRes, savedRes, fixesRes] = await Promise.all([
    getAllTags(),
    getCommunities(),
    authorIds.length
      ? supabase.from("profile_roles").select("profile_id, role").in("profile_id", authorIds)
      : Promise.resolve({ data: [] as { profile_id: string; role: MemberRole }[] }),
    supabase.from("guides").select("source_post_id").in("source_post_id", ids),
    userId
      ? supabase.from("upvotes").select("item_id").eq("profile_id", userId).eq("item_type", "post").in("item_id", ids)
      : Promise.resolve({ data: [] as { item_id: string }[] }),
    userId
      ? supabase.from("saved_items").select("item_id").eq("profile_id", userId).eq("item_type", "post").in("item_id", ids)
      : Promise.resolve({ data: [] as { item_id: string }[] }),
    supabase.from("comments_public").select("post_id").in("post_id", ids).eq("section", "fix").is("parent_id", null),
  ]);

  const tagById = new Map(tags.map((t) => [t.id, t]));
  const communityById = new Map(communities.map((c) => [c.id, c]));
  const roleOrder: MemberRole[] = ["lived_experience", "supporter", "tech_helper"];
  const roleByAuthor = new Map<string, MemberRole>();
  for (const r of rolesRes.data ?? []) {
    const current = roleByAuthor.get(r.profile_id);
    if (!current || roleOrder.indexOf(r.role) < roleOrder.indexOf(current)) roleByAuthor.set(r.profile_id, r.role);
  }
  const withGuide = new Set((guidesRes.data ?? []).map((g) => g.source_post_id));
  const upvoted = new Set((upvotesRes.data ?? []).map((u) => u.item_id));
  const saved = new Set((savedRes.data ?? []).map((s) => s.item_id));
  const fixes = new Map<string, number>();
  for (const f of fixesRes.data ?? []) if (f.post_id) fixes.set(f.post_id, (fixes.get(f.post_id) ?? 0) + 1);

  return posts.map((p) => {
    const postTags = (p.tag_ids ?? [])
      .map((id) => tagById.get(id))
      .filter((t): t is Tag => Boolean(t))
      .sort((a, b) => TAG_GROUPS.findIndex((g) => g.kind === a.kind) - TAG_GROUPS.findIndex((g) => g.kind === b.kind));
    const body = (p.body ?? "").replace(/\s+/g, " ").trim();
    return {
      id: p.id,
      title: p.title ?? "Untitled",
      excerpt: body.length > 220 ? `${body.slice(0, 217)}…` : body,
      status: (p.status ?? "open") as "open" | "solved",
      type: p.type ?? "question",
      authorName: p.author_name ?? "Former member",
      authorRole: p.author_id ? roleByAuthor.get(p.author_id) ?? null : null,
      communityId: p.community_id,
      communityName: p.community_id ? communityById.get(p.community_id)?.name ?? null : null,
      tags: postTags,
      upvoteCount: p.upvote_count ?? 0,
      commentCount: p.comment_count ?? 0,
      viewCount: p.view_count ?? 0,
      createdAt: p.created_at ?? new Date().toISOString(),
      updatedAt: p.updated_at ?? p.created_at ?? new Date().toISOString(),
      hasGuide: withGuide.has(p.id),
      fixCount: fixes.get(p.id) ?? 0,
      hasChosenFix: Boolean(p.answer_id),
      upvoted: upvoted.has(p.id),
      saved: saved.has(p.id),
    };
  });
}

/** Fetch posts by id and return them in the same order as the ids. */
export async function getPostCardsByIds(ids: string[]): Promise<PostCardData[]> {
  if (!ids.length) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("posts_public").select("*").in("id", ids);
  const cards = await hydratePosts(data ?? []);
  const order = new Map(ids.map((id, i) => [id, i]));
  return cards.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

/** Clean text before using it in a PostgREST ilike filter. */
export async function getRelatedPosts(tagIds: string[], excludeId?: string) {
  if (!tagIds.length) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("posts_public")
    .select("id, title, status")
    .overlaps("tag_ids", tagIds)
    .order("upvote_count", { ascending: false })
    .limit(5);
  return (data ?? [])
    .filter((r) => r.id && r.id !== excludeId)
    .slice(0, 4)
    .map((r) => ({ id: r.id!, title: r.title ?? "", status: (r.status ?? "open") as "open" | "solved" }));
}

export function cleanSearch(q: string | undefined | null): string {
  return (q ?? "").replace(/[%_,()*\\"'.:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}
