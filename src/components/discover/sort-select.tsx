import Form from "next/form";
import { SORTS, type FilterTag, type Filters, type SortKey } from "@/lib/discover";
import { btn, input } from "@/components/ui/styles";
import { AppliedInputs } from "./applied-inputs";

/**
 * Sort menu with its own button. It only re-sorts when you press Sort, so arrowing
 * through the options with a keyboard never reloads the page, and it never applies
 * filter ticks you haven't applied yet.
 */
export function SortSelect({
  filters,
  tags,
  options = SORTS,
  action = "/discover",
  defaultSort = "updated",
  extra = {},
}: {
  filters: Filters;
  tags: FilterTag[];
  options?: { value: SortKey; label: string }[];
  action?: string;
  defaultSort?: SortKey;
  extra?: Record<string, string>;
}) {
  return (
    <Form action={action} className="flex w-full items-center gap-sm sm:w-auto">
      <AppliedInputs filters={filters} tags={tags} omit={["sort"]} defaultSort={defaultSort} extra={extra} />
      <label htmlFor="sort-by" className="shrink-0 font-semibold">
        Sort by
      </label>
      <select id="sort-by" name="sort" defaultValue={filters.sort} className={`${input.replace("w-full", "")} min-w-0 flex-1 sm:w-56 sm:flex-none`}>
        {options.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      <button type="submit" className={btn.secondary}>
        Sort
      </button>
    </Form>
  );
}
