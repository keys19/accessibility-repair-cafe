/**
 * Discover filtering, shared by the server (results) and the browser (live counts).
 * Rules:
 *  - Tags in the SAME group (e.g. two devices) mean "either".
 *  - Tags in DIFFERENT groups mean "both" (Android phone AND Dyslexia).
 *  - Picking a parent tag (Android phone) also matches its children (Android 15).
 *  - Hidden tags remove any post that has them.
 */

export type FilterTag = { id: string; name: string; kind: string; parent_id: string | null };
export type Candidate = {
  id: string;
  tag_ids: string[];
  status: "open" | "solved" | "guide";
  upvote_count: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
  /** Top-level replies in the Fix section */
  fix_count?: number;
};

export type SortKey = "upvoted" | "newest" | "updated" | "replies" | "saved";
export const SORTS: { value: SortKey; label: string }[] = [
  { value: "updated", label: "Recently active" },
  { value: "newest", label: "Newest" },
  { value: "upvoted", label: "Most upvoted" },
  { value: "replies", label: "Most replies" },
];

export type Filters = {
  tags: string[];
  hide: string[];
  /** "needs": open and nobody has shared a fix yet */
  status: "all" | "open" | "solved" | "needs";
  sort: SortKey;
  q: string;
  page: number;
};

/** Tags can be given by id or by a readable slug ("android-phone"); pages turn slugs into ids. */
function many(v: string | string[] | undefined): string[] {
  if (!v) return [];
  return (Array.isArray(v) ? v : [v]).filter((x) => /^[0-9a-f-]{36}$/i.test(x) || /^[a-z0-9-]{1,80}$/.test(x));
}

/** Readable URL name for a tag: "Android phone" → "android-phone". */
export function tagSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Swap any tag slugs in the filters for tag ids (unknown ones are dropped). */
export function resolveTagRefs<T extends Pick<Filters, "tags" | "hide">>(f: T, allTags: { id: string; name: string }[]): T {
  const ids = new Set(allTags.map((t) => t.id));
  const bySlug = new Map<string, string>();
  for (const t of allTags) if (!bySlug.has(tagSlug(t.name))) bySlug.set(tagSlug(t.name), t.id);
  const fix = (list: string[]) => [...new Set(list.map((x) => (ids.has(x) ? x : bySlug.get(x))).filter((x): x is string => Boolean(x)))];
  return { ...f, tags: fix(f.tags), hide: fix(f.hide) };
}

export function parseFilters(sp: Record<string, string | string[] | undefined>, defaultSort: SortKey = "updated"): Filters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) as string | undefined;
  const status = one("status");
  const sort = one("sort");
  const page = Number.parseInt(one("page") ?? "1", 10);
  return {
    tags: [...new Set(many(sp.tag))],
    hide: [...new Set(many(sp.hide))],
    status: status === "open" || status === "solved" || status === "needs" ? status : "all",
    sort: [...SORTS.map((s) => s.value), "saved"].includes(sort as SortKey) ? (sort as SortKey) : defaultSort,
    q: (one("q") ?? "").slice(0, 100),
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** Build a /discover URL from filters (drops defaults). */
export function discoverHref(f: Partial<Filters>, base = "/discover", extra: Record<string, string> = {}): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
  if (f.q) p.set("q", f.q);
  for (const t of f.tags ?? []) p.append("tag", t);
  for (const t of f.hide ?? []) p.append("hide", t);
  if (f.status && f.status !== "all") p.set("status", f.status);
  if (f.sort && f.sort !== "updated" && !(base === "/saved" && f.sort === "saved")) p.set("sort", f.sort);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}

/** Selected tags grouped by kind, each expanded with its children. */
export function tagGroups(selected: string[], allTags: FilterTag[]): Map<string, Set<string>> {
  const byId = new Map(allTags.map((t) => [t.id, t]));
  const childrenOf = new Map<string, string[]>();
  for (const t of allTags) if (t.parent_id) childrenOf.set(t.parent_id, [...(childrenOf.get(t.parent_id) ?? []), t.id]);
  const selectedSet = new Set(selected);
  const groups = new Map<string, Set<string>>();
  for (const id of selected) {
    const tag = byId.get(id);
    if (!tag) continue;
    // A parent with one of its children also picked narrows to the child.
    const kids = childrenOf.get(id) ?? [];
    if (kids.some((k) => selectedSet.has(k))) continue;
    const set = groups.get(tag.kind) ?? new Set<string>();
    set.add(id);
    for (const k of kids) set.add(k);
    groups.set(tag.kind, set);
  }
  return groups;
}

function matchesStatus(c: Candidate, status: Filters["status"]) {
  if (status === "all") return true;
  if (status === "needs") return c.status === "open" && !c.fix_count;
  return c.status === status;
}

function hasAny(c: Candidate, set: Set<string>) {
  return c.tag_ids.some((t) => set.has(t));
}

export function applyFilters(
  candidates: Candidate[],
  f: Pick<Filters, "tags" | "hide" | "status">,
  allTags: FilterTag[],
  opts: { ignoreKind?: string; ignoreStatus?: boolean } = {},
): Candidate[] {
  const groups = tagGroups(f.tags, allTags);
  const hide = new Set(f.hide);
  return candidates.filter((c) => {
    if (hide.size && hasAny(c, hide)) return false;
    if (!opts.ignoreStatus && !matchesStatus(c, f.status)) return false;
    for (const [kind, set] of groups) {
      if (kind === opts.ignoreKind) continue;
      if (!hasAny(c, set)) return false;
    }
    return true;
  });
}

/** How many posts each tag would show, given every other filter. */
export function tagCounts(candidates: Candidate[], f: Filters, allTags: FilterTag[]): Map<string, number> {
  const counts = new Map<string, number>();
  const kinds = [...new Set(allTags.map((t) => t.kind))];
  const childrenOf = new Map<string, string[]>();
  for (const t of allTags) if (t.parent_id) childrenOf.set(t.parent_id, [...(childrenOf.get(t.parent_id) ?? []), t.id]);
  for (const kind of kinds) {
    const base = applyFilters(candidates, f, allTags, { ignoreKind: kind });
    for (const t of allTags.filter((x) => x.kind === kind)) {
      const set = new Set([t.id, ...(childrenOf.get(t.id) ?? [])]);
      counts.set(t.id, base.filter((c) => hasAny(c, set)).length);
    }
  }
  return counts;
}

export function statusCounts(candidates: Candidate[], f: Filters, allTags: FilterTag[]) {
  const base = applyFilters(candidates, f, allTags, { ignoreStatus: true });
  return {
    all: base.length,
    open: base.filter((c) => c.status === "open").length,
    solved: base.filter((c) => c.status === "solved").length,
    needs: base.filter((c) => matchesStatus(c, "needs")).length,
  };
}

export function sortCandidates(list: Candidate[], sort: SortKey): Candidate[] {
  const by = {
    upvoted: (a: Candidate, b: Candidate) => b.upvote_count - a.upvote_count || b.created_at.localeCompare(a.created_at),
    newest: (a: Candidate, b: Candidate) => b.created_at.localeCompare(a.created_at),
    updated: (a: Candidate, b: Candidate) => b.updated_at.localeCompare(a.updated_at),
    replies: (a: Candidate, b: Candidate) => b.comment_count - a.comment_count || b.created_at.localeCompare(a.created_at),
    // On the Saved page, updated_at holds the time it was saved
    saved: (a: Candidate, b: Candidate) => b.updated_at.localeCompare(a.updated_at),
  }[sort];
  return [...list].sort(by);
}

export const PAGE_SIZE = 10;

export const STATUS_OPTIONS: { value: Filters["status"]; label: string; chip: string }[] = [
  { value: "all", label: "All", chip: "" },
  { value: "open", label: "Open", chip: "Open only" },
  { value: "solved", label: "Solved", chip: "Solved only" },
  { value: "needs", label: "Needs an answer", chip: "Needs an answer" },
];

/* ---------- Search in your own words ---------- */

const STOP = new Set(
  "a an and are as at be but by can cant can't do does doesnt dont for from has have how i im in is it its my me no not of on or so that the this to too was what when why will with won't wont you your".split(" "),
);

/** Words that mean the same thing to the people asking. Each word also searches its partners. */
const SAME = [
  ["wifi", "wi-fi", "wireless", "internet"],
  ["font", "text", "writing", "letters"],
  ["small", "tiny", "little"],
  ["big", "bigger", "large", "larger", "zoom"],
  ["email", "e-mail", "mail", "gmail", "outlook"],
  ["phone", "mobile", "smartphone"],
  ["app", "application"],
  ["screen", "display"],
  ["read", "reading"],
  ["type", "typing", "keyboard"],
  ["bank", "banking"],
  ["call", "calls", "calling"],
  ["password", "passcode", "pin"],
];

/** Split a search into meaningful words, each with its alternatives. */
export function searchWords(q: string): string[][] {
  const words = q
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .map((w) => w.replace(/^-+|-+$/g, ""))
    .filter((w) => w.length > 1 && !STOP.has(w));
  return [...new Set(words)].slice(0, 8).map((w) => {
    const group = SAME.find((g) => g.includes(w) || g.includes(w.replace(/s$/, "")));
    return [...new Set([w, ...(group ?? [])])];
  });
}
