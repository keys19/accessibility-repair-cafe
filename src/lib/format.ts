/** Small formatting helpers in plain words. */

/**
 * Capital first letter for names people type (tags, folders, groups): "unicorn lovers" → "Unicorn lovers".
 * Leaves brand-style names alone ("iPhone", "eBay") and anything that doesn't start with a letter.
 */
export function capitalFirst(text: string): string {
  const [first, second] = [...text];
  if (!first || first.toLocaleUpperCase() === first) return text;
  if (second && second.toLocaleUpperCase() === second && second.toLocaleLowerCase() !== second) return text;
  return first.toLocaleUpperCase() + text.slice(first.length);
}

const rtf = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });

export function timeAgo(iso: string, now = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return "just now";
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(seconds / 86400), "day");
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
}

export function fullDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export const ROLE_LABELS: Record<string, string> = {
  lived_experience: "Lived experience",
  supporter: "Supporter",
  tech_helper: "Tech helper",
};

export const ROLE_HINTS: Record<string, string> = {
  lived_experience: "I'm disabled, older, or new to tech and share what's worked for me",
  supporter: "I help someone else, like a parent, partner or carer",
  tech_helper: "I'm comfortable with tech and like fixing things",
};

/** ISO timestamp for "n days ago" (used in database filters). */
export function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 86400000).toISOString();
}
