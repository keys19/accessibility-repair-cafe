"use client";

import { useEffect } from "react";
import { recordView } from "@/app/actions/posts";

/** Counts one view per post per browser session (refreshing doesn't add more). */
export function ViewCounter({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `cg-viewed-${postId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void recordView(postId);
  }, [postId]);
  return null;
}
