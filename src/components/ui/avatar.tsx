/** A round avatar with the person's initial. Decorative: their name is always written next to it. */
const TINTS = ["bg-cerulean-mist", "bg-wood", "bg-cerulean", "bg-wood-soft"];

export function Avatar({ name, size = 32, anonymous = false }: { name: string; size?: 24 | 32 | 36 | 56; anonymous?: boolean }) {
  const clean = name.trim();
  const initial = anonymous || !clean ? "?" : clean.charAt(0).toUpperCase();
  let hash = 0;
  for (const ch of clean) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const tint = anonymous ? "bg-hairline" : TINTS[hash % TINTS.length];
  const sizes = {
    24: "size-6 text-[0.75rem]",
    32: "size-8 text-label",
    36: "size-9 text-body",
    56: "size-14 text-section",
  } as const;
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-ink ring-1 ring-inset ring-[color-mix(in_srgb,var(--cg-ink)_12%,transparent)] ${tint} ${sizes[size]}`}
    >
      {initial}
    </span>
  );
}
