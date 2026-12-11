"use client";

import { useState, type ReactNode } from "react";
import { IconToggleCheck } from "@/components/ui/icons";
import { btn } from "@/components/ui/styles";

type Filter = "all" | "topic" | "local";

export function GroupFilter({ counts, children }: { counts: Record<Filter, number>; children: ReactNode }) {
  const [filter, setFilter] = useState<Filter>("all");
  const options: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "topic", label: "Topics and devices" },
    { value: "local", label: "Local" },
  ];
  return (
    <>
      <div role="group" aria-label="Show groups" className="flex flex-wrap justify-center gap-sm">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={filter === o.value}
            onClick={() => setFilter(o.value)}
            className={btn.filter}
          >
            {filter === o.value ? <IconToggleCheck /> : null}
            {o.label}
            <span className="font-normal"> ({counts[o.value]})</span>
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        Showing {counts[filter]} {counts[filter] === 1 ? "group" : "groups"}
      </p>
      <ul data-filter={filter} className="group-grid mt-lg grid gap-lg pr-[9px] pb-[9px] sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </ul>
    </>
  );
}
