/** Shared class names so every button and control looks and behaves the same (DESIGN.md). */

const motion = "transition-[background-color,color,border-color,opacity] duration-150 ease-out";
const base = `inline-flex min-h-target items-center justify-center gap-sm text-center font-semibold no-underline ${motion} disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-progress`;

/**
 * A quiet control looks 32px tall but keeps a 44px hit area (the ::before stretches it),
 * so rows of secondary actions stay small and calm without being hard to tap.
 */
const quietBase = `relative inline-flex min-h-8 items-center gap-xs rounded-sm px-sm text-label font-semibold text-soil no-underline ${motion} before:absolute before:inset-x-0 before:-inset-y-[6px] before:content-[''] hover:bg-wood-soft hover:text-ink active:bg-wood disabled:cursor-not-allowed disabled:opacity-60`;

export const btn = {
  /** Sceptre Red: the one main action in an area */
  primary: `${base} rounded-sm bg-sceptre px-lg py-sm text-on-dark hover:bg-[color-mix(in_srgb,var(--cg-sceptre)_88%,black)] active:bg-[color-mix(in_srgb,var(--cg-sceptre)_78%,black)]`,
  /** Outlined: an alternative to the main action ("Cancel", "Sort") */
  secondary: `${base} rounded-sm border border-control bg-transparent px-md py-sm text-ink hover:bg-wood-soft active:bg-wood`,
  /** Potting Soil block, Transparent Yellow text (header) */
  header: `${base} rounded-sm bg-awning-soil px-lg py-sm text-awning-wood hover:bg-awning-ink`,
  /** Quiet: icon + text in Soil, no border. Reply, Save, Report, Edit, "Show more", "Clear all" */
  text: quietBase,
  quiet: quietBase,
  /** Quiet, but turns Sceptre on hover so it's clear it removes something */
  danger: `${quietBase} hover:text-sceptre`,
  /** Square icon button */
  icon: `inline-flex min-h-target min-w-target items-center justify-center rounded-sm text-ink ${motion} hover:bg-wood-soft active:bg-wood`,
};

export const input =
  "min-h-target w-full rounded-sm border border-control bg-card px-md py-[10px] text-body text-ink placeholder:text-soil transition-[border-color] duration-150 hover:border-ink";

export const label = "block font-semibold text-ink";
export const hint = "mt-xs block text-soil";

export const card = "rounded-sm border border-hairline bg-card";
export const panel = "rounded-sm bg-wood-soft";

/** Page wrappers */
export const pageMain = "mx-auto w-full max-w-site px-md py-xl sm:px-lg";

/** Full-width tabs: equal widths, 3px Sceptre underline on the current one, a hairline under all. */
export const tabList = "flex border-b border-hairline";
export const tabItem = "flex-1";
export const tab = (current: boolean) =>
  `-mb-px flex min-h-12 items-center justify-center gap-sm border-b-[3px] px-xs text-center no-underline transition-colors duration-150 ${
    current ? "border-sceptre font-semibold text-ink" : "border-transparent text-soil hover:border-hairline hover:text-ink"
  }`;

/** A soft panel for empty states and notes: tint, no border. */
export const emptyState = "flex flex-col items-start gap-sm rounded-sm bg-wood-soft px-lg py-xl";
