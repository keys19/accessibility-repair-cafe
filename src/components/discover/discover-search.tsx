import Form from "next/form";
import type { FilterTag, Filters } from "@/lib/discover";
import { SearchField } from "@/components/ui/search-field";
import { AppliedInputs } from "./applied-inputs";

/** Search on the Discover page itself, filled in with the current search so it's easy to change. */
export function DiscoverSearch({ filters, tags }: { filters: Filters; tags: FilterTag[] }) {
  return (
    <Form action="/discover" role="search" aria-label="Search posts" >
      <AppliedInputs filters={filters} tags={tags} omit={["q"]} />
      <SearchField
        key={filters.q}
        id="discover-q"
        label="Describe the problem"
        defaultValue={filters.q}
        placeholder="e.g. text too small in my banking app"
      />
    </Form>
  );
}
