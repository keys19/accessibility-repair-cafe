import { tagSlug, type FilterTag, type Filters, type SortKey } from "@/lib/discover";

type Key = "q" | "tags" | "hide" | "status" | "sort";

/** Hidden inputs that carry the filters already applied, so a small form (sort, search) keeps them. Tags use readable names. */
export function AppliedInputs({
  filters,
  tags,
  omit = [],
  defaultSort = "upvoted",
  extra = {},
}: {
  filters: Filters;
  tags: FilterTag[];
  omit?: Key[];
  defaultSort?: SortKey;
  extra?: Record<string, string>;
}) {
  const nameOf = new Map(tags.map((t) => [t.id, tagSlug(t.name)]));
  const has = (k: Key) => !omit.includes(k);
  return (
    <>
      {Object.entries(extra).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      {has("q") && filters.q ? <input type="hidden" name="q" value={filters.q} /> : null}
      {has("tags") ? filters.tags.map((t) => <input key={`t-${t}`} type="hidden" name="tag" value={nameOf.get(t) ?? t} />) : null}
      {has("hide") ? filters.hide.map((t) => <input key={`h-${t}`} type="hidden" name="hide" value={nameOf.get(t) ?? t} />) : null}
      {has("status") && filters.status !== "all" ? <input type="hidden" name="status" value={filters.status} /> : null}
      {has("sort") && filters.sort !== defaultSort ? <input type="hidden" name="sort" value={filters.sort} /> : null}
    </>
  );
}
