"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const KEY = "cg-last-results-url";
const subscribe = () => () => {};

/** "Back to your results" keeps the filters and search you had on Discover. */
export function BackToResults() {
  const last = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(KEY),
    () => null,
  );
  const hasFilters = Boolean(last?.startsWith("/discover?"));
  return <Link href={hasFilters ? last! : "/discover"}>{hasFilters ? "Back to your results" : "Discover"}</Link>;
}
