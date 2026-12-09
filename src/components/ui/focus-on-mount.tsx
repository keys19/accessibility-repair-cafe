"use client";

import { useEffect, useRef } from "react";

/**
 * A heading that takes focus when the results change (e.g. after applying filters),
 * so screen reader users hear the new result count. It never takes focus on the
 * first visit to a page.
 */
export function FocusHeading({
  as: Tag = "h2",
  className,
  children,
}: {
  as?: "h1" | "h2";
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const key = "cg-last-results-url";
    const previous = sessionStorage.getItem(key);
    const current = location.pathname + location.search;
    const samePage = previous?.split("?")[0] === location.pathname;
    if (samePage && previous !== current) ref.current?.focus();
    sessionStorage.setItem(key, current);
  }, []);
  return (
    <Tag ref={ref} tabIndex={-1} className={className}>
      {children}
    </Tag>
  );
}
