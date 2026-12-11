import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";
import { cleanSearch, getAllTags } from "@/lib/data";
import { tagSlug } from "@/lib/discover";
import { hydrateGuides } from "@/lib/guides";
import { plural } from "@/lib/format";
import { GuideCard } from "@/components/guides/guide-card";
import { IconPlus } from "@/components/ui/icons";
import { FilterButtons } from "@/components/ui/filter-buttons";
import { PageHeader } from "@/components/ui/page-header";
import { SearchField } from "@/components/ui/search-field";
import { btn, pageBody } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Guides" };

export default async function GuidesPage({ searchParams }: PageProps<"/guides">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const sort = sp.sort === "newest" ? "newest" : "upvoted";
  const tagParam = typeof sp.tag === "string" ? sp.tag : "";
  const supabase = await createClient();
  const [userId, allTags, { data: tagRows }] = await Promise.all([
    getUserId(),
    getAllTags(),
    supabase.from("guide_tags").select("guide_id, tag_id"),
  ]);
  const uses = (id: string) => (tagRows ?? []).filter((r) => r.tag_id === id).length;
  const usedTags = allTags.filter((t) => uses(t.id) > 0).sort((a, b) => uses(b.id) - uses(a.id) || a.name.localeCompare(b.name));
  const activeTag = usedTags.find((t) => tagSlug(t.name) === tagParam);
  let query = supabase.from("guides").select("*");
  const term = cleanSearch(q);
  if (term) query = query.or(`title.ilike.%${term}%,body.ilike.%${term}%`);
  if (activeTag) query = query.in("id", (tagRows ?? []).filter((r) => r.tag_id === activeTag.id).map((r) => r.guide_id));
  query = sort === "newest" ? query.order("created_at", { ascending: false }) : query.order("upvote_count", { ascending: false });
  const { data } = await query.limit(50);
  const guides = await hydrateGuides(data ?? []);

  const featured = guides.length > 1 ? guides.reduce((a, b) => (b.upvoteCount > a.upvoteCount ? b : a)) : null;

  const activeSlug = activeTag ? tagSlug(activeTag.name) : "";
  const href = (o: { sort?: string; tag?: string }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if ((o.sort ?? sort) !== "upvoted") p.set("sort", o.sort ?? sort);
    if (o.tag ?? activeSlug) p.set("tag", o.tag ?? activeSlug);
    return `/guides${p.size ? `?${p}` : ""}`;
  };
  const keep = (...pairs: [string, string][]) => pairs.filter(([, v]) => v);

  return (
    <main id="main" tabIndex={-1}>
      <PageHeader
        title="Guides"
        summary={[
          "Each guide is a fix that worked, written out step by step by someone who had the same problem.",
          "Found a step that's wrong or out of date? Open the guide and choose “Suggest an edit”.",
          "Fixed something yourself? Write it up so the next person can follow along.",
        ]}
        wide
      >
        <Link href={userId ? "/guides/new" : "/sign-in?next=/guides/new"} className={btn.primary}>
          <IconPlus size={18} />
          Write a guide
        </Link>
      </PageHeader>
      <div className={pageBody}>
      <div>
        {sp.deleted ? (
          <p role="status" className="mb-lg rounded-sm bg-cerulean-mist px-md py-sm">
            <span aria-hidden="true">✓ </span>Guide deleted.
          </p>
        ) : null}

        <div className="flex flex-wrap items-end gap-x-xl gap-y-md">
          <form role="search" action="/guides" className="min-w-0 flex-1 basis-80">
            {keep(["sort", sort === "upvoted" ? "" : sort], ["tag", activeSlug]).map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
            <SearchField key={q} id="guide-search" label="Search guides" defaultValue={q} placeholder="e.g. bigger text" />
          </form>
          <FilterButtons
            action="/guides"
            name="sort"
            label="Sort:"
            tall
            current={sort}
            hidden={keep(["q", q], ["tag", activeSlug])}
            options={[
              { value: "upvoted", label: "Most upvoted", href: href({ sort: "upvoted" }), say: "Sorted by most upvoted" },
              { value: "newest", label: "Newest", href: href({ sort: "newest" }), say: "Sorted by newest" },
            ]}
          />
        </div>

        {usedTags.length ? (
          <FilterButtons
            action="/guides"
            name="tag"
            label="Show:"
            current={activeSlug}
            hidden={keep(["q", q], ["sort", sort === "upvoted" ? "" : sort])}
            className="mt-md"
            limit={7}
            moreLabel="More tags"
            lessLabel="Fewer tags"
            options={[
              { value: "", label: "All", href: href({ tag: "" }), say: "Showing all guides" },
              ...usedTags.map((t) => ({
                value: tagSlug(t.name),
                label: t.name,
                href: href({ tag: tagSlug(t.name) }),
                say: `Showing guides about ${t.name}`,
              })),
            ]}
          />
        ) : null}

        <p className="mt-lg text-soil" role="status">
          {q ? `${plural(guides.length, "guide")} for “${q}”` : plural(guides.length, "guide")}
        </p>

      {guides.length ? (
        <ul className="mt-md grid gap-lg pr-[9px] pb-[9px] md:grid-cols-2">
          {[...(featured ? [featured] : []), ...guides.filter((g) => g !== featured)].map((g) => (
            <li key={g.id} className={g === featured ? "md:col-span-2" : undefined}>
              <GuideCard guide={g} signedIn={Boolean(userId)} headingLevel="h2" featured={g === featured} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-md rounded-sm bg-wood-soft px-lg py-xl">
          <p>{q ? "No guides match that search yet." : "No guides yet."}</p>
          <p className="mt-sm">
            Guides often start from a solved question. <Link href="/discover?status=solved">See solved questions</Link>.
          </p>
        </div>
      )}
      </div>
      </div>
    </main>
  );
}
