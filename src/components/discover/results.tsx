import Link from "next/link";
import { IconSearch } from "@/components/ui/icons";
import { getPostCardsByIds, type Tag } from "@/lib/data";
import {
  applyFilters,
  discoverHref,
  PAGE_SIZE,
  sortCandidates,
  SORTS,
  tagSlug,
  STATUS_OPTIONS,
  tagGroups,
  type Candidate,
  type Filters,
} from "@/lib/discover";
import { PostCard, rowList } from "@/components/posts/post-card";
import { FilterButtons } from "@/components/ui/filter-buttons";
import { FocusHeading } from "@/components/ui/focus-on-mount";
import { IconClose, IconHide, IconPlus } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/pagination";
import { btn } from "@/components/ui/styles";
import { plural } from "@/lib/format";

function askHref(filters: Filters) {
  const p = new URLSearchParams();
  for (const t of filters.tags) p.append("tag", t);
  if (filters.q) p.set("title", filters.q);
  const s = p.toString();
  return s ? `/ask?${s}` : "/ask";
}

export async function DiscoverResults({
  filters,
  candidates,
  tags,
  signedIn,
  partial = false,
}: {
  filters: Filters;
  candidates: Candidate[];
  tags: Tag[];
  signedIn: boolean;
  /** The search found no post with every word, so these have only some of them */
  partial?: boolean;
}) {
  const tagById = new Map(tags.map((t) => [t.id, t]));
  const filtered = sortCandidates(applyFilters(candidates, filters, tags), filters.sort);
  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const ids = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((c) => c.id);
  const cards = await getPostCardsByIds(ids);

  const matched = new Set<string>();
  for (const set of tagGroups(filters.tags, tags).values()) for (const id of set) matched.add(id);

  const hasFilters = filters.tags.length > 0 || filters.hide.length > 0 || filters.status !== "all";

  return (
    <div className="flex flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-x-lg gap-y-sm">
      <FocusHeading className="font-normal text-soil">
        {total === 0
          ? candidates.length === 0 && !filters.q
            ? "Nobody has posted yet"
            : filters.q && !hasFilters
              ? <>No posts found for “{filters.q}”</>
              : <>No posts match your filters{filters.q ? <> and “{filters.q}”</> : null}</>
          : partial
            ? <>No post has all the words in “{filters.q}”. {plural(total, "post")} {total === 1 ? "has" : "have"} some of them</>
            : filters.q && !hasFilters
              ? <>{plural(total, "post")} found for “{filters.q}”</>
              : hasFilters
                ? <>{plural(total, "post")} {total === 1 ? "matches" : "match"} your filters{filters.q ? <> and “{filters.q}”</> : null}</>
                : `Showing all ${plural(total, "post")}`}
      </FocusHeading>
      {total > 0 ? (
        <FilterButtons
          action="/discover"
          name="sort"
          label="Sort:"
          compact
          current={filters.sort}
          hidden={[
            ...(filters.q ? [["q", filters.q] as [string, string]] : []),
            ...filters.tags.map((t): [string, string] => ["tag", tagSlug(tagById.get(t)?.name ?? t)]),
            ...filters.hide.map((t): [string, string] => ["hide", tagSlug(tagById.get(t)?.name ?? t)]),
            ...(filters.status !== "all" ? [["status", filters.status] as [string, string]] : []),
          ]}
          options={SORTS.filter((s) => s.value !== "replies").map((s) => ({
            value: s.value,
            label: s.label,
            href: discoverHref({ ...filters, sort: s.value, page: 1 }),
            say: `Sorted by ${s.label.toLowerCase()}`,
          }))}
        />
      ) : null}
      </div>

      {hasFilters || filters.q ? (
        <ul className="flex flex-wrap gap-sm" aria-label="Active filters">
          {filters.q ? (
            <li>
              <Link
                href={discoverHref({ ...filters, q: "", page: 1 })}
                className="inline-flex min-h-target items-center gap-sm rounded-sm bg-cerulean px-md text-label text-on-cerulean no-underline"
                aria-label={`Clear search: ${filters.q}`}
              >
                Search: “{filters.q}”
                <IconClose size={14} />
              </Link>
            </li>
          ) : null}
          {filters.tags.map((id) => {
            const name = tagById.get(id)?.name ?? "Tag";
            return (
              <li key={id}>
                <Link
                  href={discoverHref({ ...filters, tags: filters.tags.filter((t) => t !== id), page: 1 })}
                  aria-label={`Remove filter: ${name}`}
                  className="inline-flex min-h-target items-center gap-sm rounded-sm bg-cerulean px-md text-label text-on-cerulean no-underline"
                >
                  {name}
                  <IconClose size={14} />
                </Link>
              </li>
            );
          })}
          {filters.hide.map((id) => {
            const name = tagById.get(id)?.name ?? "Tag";
            return (
              <li key={id}>
                <Link
                  href={discoverHref({ ...filters, hide: filters.hide.filter((t) => t !== id), page: 1 })}
                  aria-label={`Stop hiding: ${name}`}
                  className="inline-flex min-h-target items-center gap-sm rounded-sm border border-sceptre bg-card px-md text-label text-ink no-underline"
                >
                  <IconHide size={14} />
                  Hiding {name}
                  <IconClose size={14} />
                </Link>
              </li>
            );
          })}
          {filters.status !== "all" ? (
            <li>
              <Link
                href={discoverHref({ ...filters, status: "all", page: 1 })}
                aria-label={`Remove filter: ${STATUS_OPTIONS.find((o) => o.value === filters.status)?.chip}`}
                className="inline-flex min-h-target items-center gap-sm rounded-sm bg-cerulean px-md text-label text-on-cerulean no-underline"
              >
                {STATUS_OPTIONS.find((o) => o.value === filters.status)?.chip}
                <IconClose size={14} />
              </Link>
            </li>
          ) : null}
        </ul>
      ) : null}

      {filters.q ? (
        <p>
          Looking for a step-by-step guide? <Link href={`/guides?q=${encodeURIComponent(filters.q)}`}>Search guides for “{filters.q}”</Link>
        </p>
      ) : null}

      {total === 0 ? (
        <EmptyState filters={filters} candidates={candidates} tags={tags} />
      ) : (
        <>
          <ul className={rowList}>
            {cards.map((post) => (
              <li key={post.id}>
                <PostCard post={post} matched={matched} signedIn={signedIn} />
              </li>
            ))}
          </ul>
          {pageCount > 1 ? (
            <p className="text-meta text-soil">
              Page {page} of {pageCount}, showing posts {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
            </p>
          ) : null}
          <Pagination page={page} pageCount={pageCount} href={(p) => discoverHref({ ...filters, page: p })} />
        </>
      )}
    </div>
  );
}

function EmptyState({ filters, candidates, tags }: { filters: Filters; candidates: Candidate[]; tags: Tag[] }) {
  const tagById = new Map(tags.map((t) => [t.id, t]));
  const suggestions: { label: string; href: string; count: number; detail: string }[] = [];
  for (const id of filters.tags) {
    const rest = filters.tags.filter((t) => t !== id);
    const count = applyFilters(candidates, { ...filters, tags: rest }, tags).length;
    if (count > 0) {
      const restNames = rest.map((r) => tagById.get(r)?.name).filter(Boolean);
      suggestions.push({
        label: `Remove ${tagById.get(id)?.name ?? "this tag"}`,
        href: discoverHref({ ...filters, tags: rest, page: 1 }),
        count,
        detail: restNames.length ? `about ${restNames.join(" and ")}` : "",
      });
    }
  }
  if (filters.status !== "all") {
    const count = applyFilters(candidates, { ...filters, status: "all" }, tags).length;
    if (count > 0) suggestions.push({ label: "Show open and solved", href: discoverHref({ ...filters, status: "all", page: 1 }), count, detail: "" });
  }
  for (const id of filters.hide) {
    const count = applyFilters(candidates, { ...filters, hide: filters.hide.filter((h) => h !== id) }, tags).length;
    if (count > 0) suggestions.push({ label: `Stop hiding ${tagById.get(id)?.name ?? "tag"}`, href: discoverHref({ ...filters, hide: filters.hide.filter((h) => h !== id), page: 1 }), count, detail: "" });
  }
  suggestions.sort((a, b) => b.count - a.count);

  const n = filters.tags.length;
  const heading =
    candidates.length === 0 && !filters.q
      ? "No posts yet"
      : n >= 2
        ? `No posts match all ${n === 2 ? "both" : n === 3 ? "three" : n} tags yet`
        : filters.q
          ? `No posts match “${filters.q}” yet`
          : "No posts match yet";

  return (
    <div className="rounded-sm bg-wood-soft px-lg py-xl">
      <span aria-hidden="true" className="mb-sm flex size-10 items-center justify-center rounded-full bg-card text-soil">
        <IconSearch />
      </span>
      <h3 className="text-section">{heading}</h3>
      <p className="mt-sm">
        {candidates.length === 0 && !filters.q
          ? "Nobody has asked anything here yet. You could be the first."
          : suggestions.length
            ? "You might be the first to ask. Or remove a filter to see related posts:"
            : "You might be the first to ask."}
      </p>
      {suggestions.length ? (
        <ul className="mt-sm flex flex-col gap-xs">
          {suggestions.slice(0, 4).map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="font-semibold">
                {s.label}
              </Link>{" "}
              <span className="text-soil">
                ({plural(s.count, "post")} {s.detail})
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-lg flex flex-wrap gap-md">
        <Link href={askHref(filters)} className={btn.primary}>
          <IconPlus size={18} />
          {filters.tags.length || filters.q ? "Ask this question" : "Ask a question"}
        </Link>
        {filters.tags.length || filters.hide.length || filters.status !== "all" || filters.q ? (
          <Link href="/discover" className={btn.secondary}>
            Clear all filters
          </Link>
        ) : null}
      </div>
      {filters.tags.length ? <p className="mt-sm text-soil">Your tags are already filled in when you ask.</p> : null}
    </div>
  );
}
