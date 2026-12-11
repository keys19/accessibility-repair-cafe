"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/posts/badges";

export function LiveStatusBadge({ status }: { status: "open" | "solved" }) {
  const [seen, setSeen] = useState(status);
  const [changed, setChanged] = useState(false);
  if (status !== seen) {
    setSeen(status);
    setChanged(true);
  }
  return <StatusBadge status={status} drawn={changed} />;
}
