import Form from "next/form";
import type { FilterTag, Filters } from "@/lib/discover";
import { IconSearch } from "@/components/ui/icons";
import { btn, input } from "@/components/ui/styles";
import { AppliedInputs } from "./applied-inputs";

/** Search on the Discover page itself, filled in with the current search so it's easy to change. */
export function DiscoverSearch({ filters, tags }: { filters: Filters; tags: FilterTag[] }) {
  return (
    <Form action="/discover" role="search" aria-label="Search posts" className="flex flex-col gap-sm">
      <AppliedInputs filters={filters} tags={tags} omit={["q"]} />
      <label htmlFor="discover-q" className="font-semibold">
        Describe the problem in your own words
      </label>
      <div className="flex flex-wrap gap-sm">
        <input
          id="discover-q"
          name="q"
          type="search"
          defaultValue={filters.q}
          placeholder="e.g. text too small in my banking app"
          className={`${input} min-w-0 flex-1 basis-64`}
        />
        <button type="submit" className={btn.primary}>
          <IconSearch size={18} />
          Search
        </button>
      </div>
    </Form>
  );
}
