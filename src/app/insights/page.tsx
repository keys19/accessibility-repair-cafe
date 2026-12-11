import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAllTags } from "@/lib/data";
import { PageHeader } from "@/components/ui/page-header";
import { pageBody } from "@/components/ui/styles";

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
    <main id="main" tabIndex={-1}>
      <PageHeader
        title="Insights"
        lead="Curious how we're doing?"
        summary={[
          "Here's what people have been asking and how many problems we've fixed so far.",
          "The numbers update as it happens.",
        ]}
      />
      <div className={pageBody}>

      <section aria-labelledby="numbers-title">
        <h2 id="numbers-title" className="section-title text-left">
          So Far...
        </h2>
        <dl className="mt-lg grid grid-cols-1 gap-lg pr-[6px] pb-[6px] sm:grid-cols-2 lg:grid-cols-3">
          <div className="notice-card notice-card-featured flex flex-col justify-center px-lg py-lg sm:col-span-2 lg:row-span-2">
            <dt className="order-2 text-title">Solved</dt>
            <dd className="notice-num order-1">
              {total ? `${Math.round((solvedCount / total) * 100)}%` : solvedCount.toLocaleString("en-GB")}
            </dd>
            {total ? (
              <dd className="order-3 mt-xs">
                {solvedCount.toLocaleString("en-GB")} of {total.toLocaleString("en-GB")} {total === 1 ? "question" : "questions"}
              </dd>
            ) : null}
          </div>
          {stats.map((s) => (
            <div key={s.label} className="notice-card flex flex-col px-lg py-md">
              <dt className="order-2 font-semibold">{s.label}</dt>
              <dd className="notice-num order-1">{s.value.toLocaleString("en-GB")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="topics-title" className="mt-2xl">
        <h2 id="topics-title" className="section-title text-left">
          Popular Topics
        </h2>
        {top.length ? (
          <ol className="mt-lg flex flex-col gap-md pr-[6px]">
            {top.map(({ tag, n }) => (
              <li key={tag.id} className="flex flex-wrap items-center gap-x-md gap-y-xs">
                <div className="relative flex h-11 min-w-0 flex-1 basis-full items-center rounded-full border-2 border-ink bg-wood-soft sm:basis-0">
                  <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full">
                    <div className="bar-fill h-full min-w-10 rounded-r-full" style={{ width: `${(n / max) * 100}%` }} />
                  </div>
                  <Link
                    href={`/discover?tag=${tag.id}`}
                    className="relative flex h-full max-w-full items-center rounded-full px-md font-semibold text-ink no-underline hover:underline"
                  >
                    <span className="truncate">{tag.name}</span>
                  </Link>
                </div>
                <span className="tabular-nums sm:w-20 sm:text-right">
                  <span className="sr-only">, </span>
                  {n.toLocaleString("en-GB")} {n === 1 ? "post" : "posts"}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-sm">
            No questions yet, so there&apos;s nothing to show here. <Link href="/ask">Ask the first one</Link>.
          </p>
        )}
      </section>
      </div>
    </main>
  );
}
