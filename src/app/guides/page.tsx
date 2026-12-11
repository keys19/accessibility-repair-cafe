import { rowList } from "@/components/posts/post-card";
import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";
import { cleanSearch } from "@/lib/data";
import { hydrateGuides } from "@/lib/guides";
import { plural } from "@/lib/format";
import { GuideCard } from "@/components/guides/guide-card";
import { IconPlus, IconSearch } from "@/components/ui/icons";
import { btn, input, pageMain } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Guides" };

export default async function GuidesPage({ searchParams }: PageProps<"/guides">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const sort = sp.sort === "newest" ? "newest" : "upvoted";
  const supabase = await createClient();
  const userId = await getUserId();
  let query = supabase.from("guides").select("*");
  const term = cleanSearch(q);
  if (term) query = query.or(`title.ilike.%${term}%,body.ilike.%${term}%`);
  query = sort === "newest" ? query.order("created_at", { ascending: false }) : query.order("upvote_count", { ascending: false });
  const { data } = await query.limit(50);
  const guides = await hydrateGuides(data ?? []);

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="max-w-narrow">
      <div className="flex flex-wrap items-end justify-between gap-md">
        <h1 className="text-display">Guides</h1>
        <Link href={userId ? "/guides/new" : "/sign-in?next=/guides/new"} className={btn.primary}>
          <IconPlus size={18} />
          Write a guide
        </Link>
      </div>
      <p className="mt-sm max-w-measure">
        Step-by-step fixes written by people who&apos;ve solved the problem. Anyone can suggest improvements. Guides are free
        to use and share.
      </p>
      {sp.deleted ? (
        <p role="status" className="mt-md rounded-sm bg-cerulean-mist px-md py-sm">
          <span aria-hidden="true">✓ </span>Guide deleted.
        </p>
      ) : null}

      <form role="search" action="/guides" className="mt-lg flex flex-wrap items-end gap-sm">
        <div className="min-w-56 flex-1">
          <label htmlFor="guide-search" className="font-semibold">
            Search guides
          </label>
          <input id="guide-search" name="q" type="search" defaultValue={q} placeholder="e.g. bigger text" className={`${input} mt-sm`} />
        </div>
        <button type="submit" className={btn.secondary}>
          <IconSearch size={18} />
          Search
        </button>
      </form>

      <div className="mt-lg flex flex-wrap items-center justify-between gap-md">
        <p className="text-soil" role="status">
          {q ? `${plural(guides.length, "guide")} for “${q}”` : plural(guides.length, "guide")}
        </p>
        <nav aria-label="Sort guides">
          <ul className="flex gap-xs rounded-sm bg-wood-soft p-xs">
            {(
              [
                ["upvoted", "Most upvoted"],
                ["newest", "Newest"],
              ] as const
            ).map(([v, label]) => {
              const p = new URLSearchParams();
              if (q) p.set("q", q);
              if (v !== "upvoted") p.set("sort", v);
              return (
                <li key={v}>
                  <Link href={`/guides${p.size ? `?${p}` : ""}`} aria-current={sort === v ? "page" : undefined} className={`flex min-h-target items-center rounded-sm px-md no-underline transition-colors duration-150 ${sort === v ? "bg-card font-semibold text-ink shadow-[0_1px_2px_rgb(35_24_21/0.12)]" : "text-soil hover:text-ink"}`}>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {guides.length ? (
        <ul className={`mt-md ${rowList}`}>
          {guides.map((g) => (
            <li key={g.id}>
              <GuideCard guide={g} signedIn={Boolean(userId)} headingLevel="h2" />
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
    </main>
  );
}
