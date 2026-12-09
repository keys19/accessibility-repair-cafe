/** Reading settings: the options people can pick (stored in profile_prefs or a browser cookie). */

export const TEXT_SIZES = [
  { value: "default", label: "Standard" },
  { value: "large", label: "Large" },
  { value: "larger", label: "Larger" },
  { value: "largest", label: "Largest" },
] as const;

export const FONTS = [
  { value: "default", label: "Atkinson Hyperlegible (Common Ground's font)" },
  { value: "verdana", label: "Verdana" },
  { value: "arial", label: "Arial" },
] as const;

export const LINE_SPACINGS = [
  { value: "default", label: "Standard" },
  { value: "wide", label: "Wide" },
  { value: "widest", label: "Widest" },
] as const;

export const CONTRASTS = [
  { value: "default", label: "Standard" },
  { value: "high", label: "High contrast" },
] as const;

export const THEMES = [
  { value: "system", label: "Match my device" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export type ReadingPrefs = {
  text_size: string;
  font: string;
  line_spacing: string;
  contrast: "default" | "high";
  theme: "light" | "dark" | "system";
  reduce_motion: boolean;
};

export const DEFAULT_PREFS: ReadingPrefs = {
  text_size: "default",
  font: "default",
  line_spacing: "default",
  contrast: "default",
  theme: "system",
  reduce_motion: false,
};

/** Cookie used for signed-out visitors (and as a fast copy for signed-in people). */
export const PREFS_COOKIE = "cg_reading_prefs";

function pick<T extends readonly { value: string }[]>(options: T, value: unknown, fallback: string) {
  return options.some((o) => o.value === value) ? (value as string) : fallback;
}

/** Turn anything (cookie JSON, form data, DB row) into safe, known values. */
export function normalizePrefs(input: Partial<Record<keyof ReadingPrefs, unknown>> | null | undefined): ReadingPrefs {
  const i = input ?? {};
  return {
    text_size: pick(TEXT_SIZES, i.text_size, "default"),
    font: pick(FONTS, i.font, "default"),
    line_spacing: pick(LINE_SPACINGS, i.line_spacing, "default"),
    contrast: pick(CONTRASTS, i.contrast, "default") as ReadingPrefs["contrast"],
    theme: pick(THEMES, i.theme, "system") as ReadingPrefs["theme"],
    reduce_motion: i.reduce_motion === true || i.reduce_motion === "true" || i.reduce_motion === "on",
  };
}

export function parsePrefsCookie(raw: string | undefined): ReadingPrefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    return normalizePrefs(JSON.parse(raw));
  } catch {
    return DEFAULT_PREFS;
  }
}

/** data-* attributes for <html> */
export function prefsToHtmlAttributes(p: ReadingPrefs) {
  return {
    "data-text-size": p.text_size,
    "data-font": p.font,
    "data-line-spacing": p.line_spacing,
    "data-contrast": p.contrast,
    "data-theme": p.theme,
    "data-reduce-motion": p.reduce_motion ? "true" : "false",
  } as const;
}
