/** Shared class names so every button and control looks and behaves the same (DESIGN.md). */

const motion = "transition-[background-color,color,border-color,opacity] duration-150 ease-out";
const base = `inline-flex min-h-target items-center justify-center gap-sm text-center font-semibold no-underline ${motion} disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-progress`;

/**
 * A quiet control looks 32px tall but keeps a 44px hit area (the ::before stretches it),
 * so rows of secondary actions stay small and calm without being hard to tap.
 */
const quietBase = `relative inline-flex min-h-8 items-center gap-xs rounded-sm px-sm text-label font-semibold text-soil no-underline ${motion} before:absolute before:inset-x-0 before:-inset-y-[6px] before:content-[''] hover:bg-wood-soft hover:text-ink active:bg-wood disabled:cursor-not-allowed disabled:opacity-60`;

/** Hover and pressed look shared by every small button: a light awning-blue tint, darker when pressed. */
export const tint = "hover:bg-cerulean-mist hover:text-ink active:bg-cerulean-press";

const toggleOn =
  "aria-pressed:bg-cerulean aria-pressed:text-on-cerulean aria-pressed:hover:bg-cerulean-deep aria-pressed:hover:text-on-cerulean aria-pressed:active:bg-cerulean-deep";

export const btn = {
  /** The main action in an area: logo brown with cream text, the same in light and dark */
  primary: `${base} rounded-sm border border-primary-edge bg-awning-soil px-lg py-sm text-awning-wood hover:bg-awning-ink active:bg-awning-ink`,
  /** Cream with a brown outline: an alternative to the main action */
  secondary: `${base} rounded-sm border-2 border-control bg-wood-soft px-md py-sm text-control ${tint} hover:border-ink`,
  /** Toggle (filters, sort): secondary when off, awning blue with a tick when pressed */
  filter: `${base} rounded-sm border-2 border-control bg-wood-soft px-md py-sm text-control ${tint} hover:border-ink ${toggleOn}`,
  /** The same toggle, compact: looks 32px tall but keeps a 44px hit area */
  filterSmall: `relative inline-flex min-h-8 items-center justify-center gap-xs rounded-sm border-2 border-control bg-wood-soft px-sm text-label font-normal text-control no-underline ${motion} before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[''] ${tint} hover:border-ink aria-pressed:font-semibold ${toggleOn}`,
  /** Primary on the awning and the blue band, which keep their colours in dark mode */
  header: `${base} rounded-sm border border-awning-soil bg-awning-soil px-lg py-sm text-awning-wood hover:bg-awning-ink active:bg-awning-ink`,
  /** Text link: underlined words, no button shape ("Sign in", "Clear all") */
  link: "inline-flex min-h-target items-center gap-xs font-semibold text-ink underline underline-offset-4 hover:decoration-2",
  /** Quiet: icon + text in Soil, no border. Reply, Save, Report, Edit, "Show more", "Clear all" */
  text: quietBase,
  quiet: quietBase,
  /** Quiet, but turns Sceptre on hover so it's clear it removes something */
  danger: `${quietBase} hover:text-sceptre`,
  /** Square icon button */
  icon: `inline-flex min-h-target min-w-target items-center justify-center rounded-sm text-ink ${motion} ${tint}`,
};

export const tag = "inline-flex items-center rounded-full border-[1.5px] border-control bg-wood-soft px-[10px] py-px text-label font-normal text-ink";
export const tagLink = `${tag} relative no-underline ${motion} before:absolute before:inset-x-0 before:-inset-y-[12px] before:content-[''] ${tint} hover:border-ink hover:underline`;

export const input =
  "min-h-target w-full rounded-sm border border-control bg-card px-md py-[10px] text-body text-ink placeholder:text-soil transition-[border-color] duration-150 hover:border-ink";

export const label = "block font-semibold text-ink";
export const hint = "mt-xs block text-soil";

export const card = "rounded-sm border border-hairline bg-card";
export const panel = "rounded-sm bg-wood-soft";

/** Page wrappers */
export const pageMain = "mx-auto w-full max-w-site px-md py-xl sm:px-lg";
export const pageBody = "mx-auto w-full max-w-site px-md pt-md pb-xl sm:px-lg";

/** Full-width tabs: equal widths, 3px Sceptre underline on the current one, a hairline under all. */
export const tabList = "flex border-b border-hairline";
export const tabItem = "flex-1";
export const tab = (current: boolean) =>
  `-mb-px flex min-h-12 items-center justify-center gap-sm border-b-[3px] px-xs text-center no-underline transition-colors duration-150 ${
    current ? "border-sceptre font-semibold text-ink" : "border-transparent text-soil hover:border-hairline hover:text-ink"
  }`;

/** A soft panel for empty states and notes: tint, no border. */
export const emptyState = "flex flex-col items-start gap-sm rounded-sm bg-wood-soft px-lg py-xl";
