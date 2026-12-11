import Link from "next/link";
import { ROLE_LABELS } from "@/lib/format";
import { IconCheck } from "@/components/ui/icons";
import { tag, tagLink } from "@/components/ui/styles";

const statusLabel = "inline-flex items-center gap-xs rounded-sm px-sm py-[2px] text-label text-ink shadow-[inset_0_0_0_1.5px_var(--cg-ink)]";

/** Outlined labels, not buttons: a tick and "Solved", or a hollow dot and "Open". Never colour alone. */
export function StatusBadge({ status, drawn }: { status: "open" | "solved"; drawn?: boolean }) {
  return status === "solved" ? (
    <span className={statusLabel}>
      <IconCheck size={14} className={drawn ? "cg-draw" : undefined} />
      Solved
    </span>
  ) : (
    <span className={statusLabel}>
      <span aria-hidden="true" className="flex size-[14px] items-center justify-center">
        <span className="size-2 rounded-full border-[1.5px] border-ink" />
      </span>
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

/** Tag chip: cerulean when it matches your filters, outlined otherwise. With href it links to posts with that tag. */
export function TagChip({ name, matched, href, prefix = "Posts tagged " }: { name: string; matched?: boolean; href?: string; prefix?: string }) {
  const look = matched ? "bg-cerulean! font-semibold! text-on-cerulean!" : "";
  const label = (
    <>
      {matched ? <span className="sr-only">Matches your filter: </span> : null}
      {name}
    </>
  );
  return href ? (
    <Link
      href={href}
      className={`${tagLink} ${look}`}
    >
      <span className="sr-only">{prefix}</span>
      {label}
    </Link>
  ) : (
    <span className={`${tag} ${look}`}>{label}</span>
  );
}
