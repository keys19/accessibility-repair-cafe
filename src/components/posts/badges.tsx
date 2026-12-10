import { ROLE_LABELS } from "@/lib/format";
import { IconCheck } from "@/components/ui/icons";

/** "✓ Solved" is a filled Java block; "Open" is a soft tint with a hollow dot. Never colour alone. */
export function StatusBadge({ status, drawn }: { status: "open" | "solved"; drawn?: boolean }) {
  return status === "solved" ? (
    <span className="inline-flex items-center gap-xs rounded-sm bg-ink px-sm py-[2px] text-label text-on-dark">
      <IconCheck size={14} className={drawn ? "cg-draw" : undefined} />
      Solved
    </span>
  ) : (
    <span className="inline-flex items-center gap-xs rounded-sm bg-wood px-sm py-[2px] text-label text-ink">
      <span aria-hidden="true" className="size-2 rounded-full border-[1.5px] border-ink" />
      Open
    </span>
  );
}

export function RoleBadge({ role }: { role: string | null }) {
  if (!role) return null;
  return (
    <span className="inline-flex items-center rounded-sm bg-cerulean-mist px-[6px] text-label text-ink">
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}

/** Tag chip: cerulean when it matches your filters, outlined otherwise. */
export function TagChip({ name, matched }: { name: string; matched?: boolean }) {
  return matched ? (
    <span className="inline-flex items-center rounded-sm bg-cerulean px-sm py-[2px] text-label text-on-cerulean">
      <span className="sr-only">Matches your filter: </span>
      {name}
    </span>
  ) : (
    <span className="inline-flex items-center rounded-sm bg-wood-soft px-sm py-[2px] text-label font-normal text-ink shadow-[inset_0_0_0_1px_var(--cg-hairline)]">
      {name}
    </span>
  );
}
