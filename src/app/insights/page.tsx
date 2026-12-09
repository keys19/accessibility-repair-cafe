import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAllTags } from "@/lib/data";
import { pageMain } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Insights" };

export default async function InsightsPage() {
  const supabase = await createClient();
  const count = { count: "exact", head: true } as const;
  const [posts, solved, unanswered, guides, groups, members, { data: tagRows }, tags] = await Promise.all([
    supabase.from("posts_public").select("id", count),
    supabase.from("posts_public").select("id", count).eq("status", "solved"),
    supabase.from("posts_public").select("id", count).eq("comment_count", 0),
    supabase.from("guides").select("id", count),
    supabase.from("communities").select("id", count),
    supabase.from("profiles").select("id", count),
    supabase.from("posts_public").select("tag_ids").limit(5000),
    getAllTags(),
  ]);

  const total = posts.count ?? 0;
  const solvedCount = solved.count ?? 0;
  const stats = [
    { label: "Questions asked", value: total },
    { label: "Solved", value: solvedCount, note: total ? `${Math.round((solvedCount / total) * 100)}% of questions` : null },
    { label: "Waiting for a first reply", value: unanswered.count ?? 0 },
    { label: "Guides", value: guides.count ?? 0 },
    { label: "Groups", value: groups.count ?? 0 },
    { label: "Members", value: members.count ?? 0 },
  ];

  const tagCount = new Map<string, number>();
  for (const r of tagRows ?? []) for (const id of r.tag_ids ?? []) tagCount.set(id, (tagCount.get(id) ?? 0) + 1);
  const tagById = new Map(tags.map((t) => [t.id, t]));
  const top = [...tagCount.entries()]
    .map(([id, n]) => ({ tag: tagById.get(id), n }))
    .filter((x): x is { tag: NonNullable<typeof x.tag>; n: number } => Boolean(x.tag))
    .sort((a, b) => b.n - a.n)
    .slice(0, 8);
  const max = top[0]?.n ?? 1;

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <h1 className="text-display">Insights</h1>
      <p className="mt-sm max-w-measure">
        How Common Ground is doing, counted live from the site. Nothing here is estimated.
      </p>

      <section aria-labelledby="numbers-title" className="mt-xl">
        <h2 id="numbers-title" className="text-section">
          In numbers
        </h2>
        <dl className="mt-md grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col rounded-sm border border-hairline bg-card px-lg py-md">
              <dt className="order-2 font-semibold">{s.label}</dt>
              <dd className="order-1 text-display tabular-nums">{s.value.toLocaleString("en-GB")}</dd>
              {s.note ? <dd className="order-3 text-soil">{s.note}</dd> : null}
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="topics-title" className="mt-xl max-w-measure">
        <h2 id="topics-title" className="text-section">
          Most asked about
        </h2>
        {top.length ? (
          <ol className="mt-md flex flex-col gap-sm">
            {top.map(({ tag, n }) => (
              <li key={tag.id}>
                <div className="flex items-baseline justify-between gap-md">
                  <Link href={`/discover?tag=${tag.id}`}>{tag.name}</Link>
                  <span className="tabular-nums">{n.toLocaleString("en-GB")} {n === 1 ? "post" : "posts"}</span>
                </div>
                <div aria-hidden="true" className="mt-xs h-2 bg-wood-soft">
                  <div className="h-full bg-cerulean" style={{ width: `${Math.max(4, (n / max) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-sm">
            No questions yet, so there&apos;s nothing to show here. <Link href="/ask">Ask the first one</Link>.
          </p>
        )}
      </section>
    </main>
  );
}
