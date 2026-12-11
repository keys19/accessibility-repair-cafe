"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { IconToggleCheck } from "./icons";
import { btn } from "./styles";

export type FilterOption = { value: string; label: string; href: string; say: string };

export function FilterButtons({
  action,
  name,
  label,
  options,
  current,
  hidden = [],
  compact = false,
  tall = false,
  limit,
  moreLabel = "More",
  lessLabel = "Fewer",
  className = "",
}: {
  action: string;
  name: string;
  label: string;
  options: FilterOption[];
  current: string;
  hidden?: [string, string][];
  compact?: boolean;
  tall?: boolean;
  limit?: number;
  moreLabel?: string;
  lessLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const labelId = useId();
  const [pending, startTransition] = useTransition();
  const [picked, setPicked] = useState(current);
  const [message, setMessage] = useState("");
  const active = pending ? picked : current;
  const groupId = useId();
  const [open, setOpen] = useState(() => (limit ? options.findIndex((o) => o.value === current) >= limit : false));
  const shown = limit && !open ? options.slice(0, limit) : options;
  return (
    <form
      action={action}
      method="get"
      className={`flex flex-wrap items-center gap-sm ${className}`}
      onSubmit={(e) => {
        const value = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
        const option = options.find((o) => o.value === value);
        if (!option) return;
        e.preventDefault();
        setPicked(option.value);
        setMessage(option.say);
        startTransition(() => router.push(option.href, { scroll: false }));
      }}
    >
      {hidden.map(([k, v], i) => (
        <input key={`${k}-${i}`} type="hidden" name={k} value={v} />
      ))}
      <span id={labelId} className={compact ? "text-label font-semibold" : "font-semibold"}>
        {label}
      </span>
      <div id={groupId} role="group" aria-labelledby={labelId} className={`flex flex-wrap ${compact ? "gap-x-xs gap-y-sm" : "gap-sm"}`}>
        {shown.map((o) => (
          <button key={o.value} type="submit" name={name} value={o.value} aria-pressed={active === o.value} className={`${compact ? btn.filterSmall : btn.filter} ${tall ? "min-h-[54px]!" : ""}`}>
            {active === o.value ? <IconToggleCheck compact={compact} /> : null}
            {o.label}
          </button>
        ))}
      </div>
      {limit && options.length > limit ? (
        <button type="button" aria-expanded={open} aria-controls={groupId} onClick={() => setOpen(!open)} className={btn.link}>
          {open ? lessLabel : moreLabel}
        </button>
      ) : null}
      <span role="status" className="sr-only">
        {message}
      </span>
    </form>
  );
}
