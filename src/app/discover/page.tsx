import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getAllTags, cleanSearch, type Tag } from "@/lib/data";
import { parseFilters, resolveTagRefs, searchWords, type Candidate } from "@/lib/discover";
import { getUserId } from "@/lib/auth";
import { FilterPanel } from "@/components/discover/filter-panel";
import { SortSelect } from "@/components/discover/sort-select";
import { DiscoverSearch } from "@/components/discover/discover-search";
import { DiscoverResults } from "@/components/discover/results";
import { PostListSkeleton } from "@/components/posts/post-card";
import { pageMain } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Discover" };

/**
 * Posts to filter. A search matches every word somewhere in the title, the question or the tags,
 * in any order, including common alternatives ("wifi" also finds "Wi-Fi"). If nothing matches
 * every word, it falls back to posts with some of the words, and says so.
 */
async function getCandidates(q: string, tags: Tag[]): Promise<{ candidates: Candidate[]; partial: boolean }> {
  const supabase = await createClient();
  const words = searchWords(cleanSearch(q));
  const variants = [...new Set(words.flat())];

  let query = supabase
    .from("posts_public")
    .select("id, tag_ids, status, upvote_count, comment_count, created_at, updated_at, title, body")
    .order("created_at", { ascending: false })
    .limit(2000);

  const tagsFor = (v: string) => tags.filter((t) => t.name.toLowerCase().includes(v)).map((t) => t.id);
  if (variants.length) {
    const tagIds = [...new Set(variants.flatMap(tagsFor))];
    const parts = variants.flatMap((v) => [`title.ilike.%${v}%`, `body.ilike.%${v}%`]);
    if (tagIds.length) parts.push(`tag_ids.ov.{${tagIds.join(",")}}`);
    query = query.or(parts.join(","));
  }

  const [{ data }, { data: fixRows }] = await Promise.all([
    query,
    supabase.from("comments_public").select("post_id").eq("section", "fix").is("parent_id", null).limit(10000),
  ]);
  const fixCount = new Map<string, number>();
  for (const r of fixRows ?? []) if (r.post_id) fixCount.set(r.post_id, (fixCount.get(r.post_id) ?? 0) + 1);

  const tagName = new Map(tags.map((t) => [t.id, t.name.toLowerCase()]));
  const rows = (data ?? []).flatMap((r) => {
    if (!r.id) return [];
    const text = `${r.title ?? ""} ${r.body ?? ""} ${(r.tag_ids ?? []).map((t) => tagName.get(t) ?? "").join(" ")}`.toLowerCase();
    const hits = words.filter((group) => group.some((v) => text.includes(v))).length;
    const candidate: Candidate = {
      id: r.id,
      tag_ids: r.tag_ids ?? [],
      status: (r.status ?? "open") as Candidate["status"],
      upvote_count: r.upvote_count ?? 0,
      comment_count: r.comment_count ?? 0,
      created_at: r.created_at ?? "",
      updated_at: r.updated_at ?? r.created_at ?? "",
      fix_count: fixCount.get(r.id) ?? 0,
    };
    return [{ candidate, hits }];
  });

  if (!words.length) return { candidates: rows.map((r) => r.candidate), partial: false };
  const full = rows.filter((r) => r.hits === words.length);
  if (full.length || words.length === 1) return { candidates: full.map((r) => r.candidate), partial: false };
  return { candidates: rows.filter((r) => r.hits > 0).map((r) => r.candidate), partial: true };
}

export default async function DiscoverPage({ searchParams }: PageProps<"/discover">) {
  const tags = await getAllTags();
  const filters = resolveTagRefs(parseFilters(await searchParams), tags);
  const [{ candidates, partial }, userId] = await Promise.all([getCandidates(filters.q, tags), getUserId()]);
  const filterTags = tags.map(({ id, name, kind, parent_id }) => ({ id, name, kind, parent_id }));
  const resultsKey = JSON.stringify(filters);

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="grid gap-x-xl gap-y-lg lg:grid-cols-[300px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <div className="flex flex-col gap-md lg:col-start-2 lg:row-start-1">
          <div className="flex flex-wrap items-end justify-between gap-md">
            <h1 className="text-display">Discover</h1>
            <SortSelect key={resultsKey} filters={filters} tags={filterTags} />
          </div>
          <DiscoverSearch key={`q-${resultsKey}`} filters={filters} tags={filterTags} />
        </div>

        <aside aria-label="Filters" className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <FilterPanel key={resultsKey} tags={filterTags} candidates={candidates} filters={filters} />
        </aside>

        <section data-discover-results aria-label="Posts" className="lg:col-start-2 lg:row-start-2">
          <Suspense key={resultsKey} fallback={<PostListSkeleton />}>
            <DiscoverResults filters={filters} candidates={candidates} tags={tags} signedIn={Boolean(userId)} partial={partial} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
