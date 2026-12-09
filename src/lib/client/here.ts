"use client";

import { usePathname, useSearchParams } from "next/navigation";

/** The current page path with its query (and an optional #anchor), for sign-in "next" links. */
export function useHerePath(hash?: string) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  return `${pathname}${search ? `?${search}` : ""}${hash ? `#${hash}` : ""}`;
}

export function signInHref(next: string) {
  return `/sign-in?next=${encodeURIComponent(next)}`;
}

/** Move focus to an element once it appears (e.g. a reply that has just been posted). */
export function focusWhenReady(id: string, tries = 30) {
  const el = document.getElementById(id);
  if (el) {
    el.focus();
    // A brief warm highlight so people can see what just arrived (no motion with reduce motion on)
    el.classList.remove("cg-flash");
    void el.offsetWidth;
    el.classList.add("cg-flash");
    return;
  }
  if (tries > 0) requestAnimationFrame(() => focusWhenReady(id, tries - 1));
}
