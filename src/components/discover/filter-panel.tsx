"use client";

import { plural } from "@/lib/format";
import Form from "next/form";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  applyFilters,
  discoverHref,
  STATUS_OPTIONS,
  statusCounts,
  tagCounts,
  tagSlug,
  type Candidate,
  type FilterTag,
  type Filters,
  type SortKey,
} from "@/lib/discover";
import { IconClose, IconFilter, IconHide } from "@/components/ui/icons";
import { btn, input } from "@/components/ui/styles";
import { AppliedInputs } from "./applied-inputs";

const GROUPS = [
  { kind: "device", label: "Device and system" },
  { kind: "topic", label: "Topics" },
  { kind: "need", label: "Who it helps" },
  { kind: "app", label: "Apps" },
  { kind: "place", label: "Places" },
];
const SHOW_FIRST = 5;

export const FILTER_FORM_ID = "discover-filters";

const posts = (n: number) => `${n} ${n === 1 ? "post" : "posts"}`;

function changes(a: string[], b: string[]) {
  return a.filter((x) => !b.includes(x)).length + b.filter((x) => !a.includes(x)).length;
}

export function FilterPanel({
  tags,
  candidates,
  filters,
  action = "/discover",
  title = "Filters",
  itemNoun,
  extraParams = {},
  defaultSort = "updated",
  statuses = STATUS_OPTIONS,
  prepend,
}: {
  tags: FilterTag[];
  candidates: Candidate[];
  filters: Filters;
  action?: string;
  title?: string;
  /** What the Show button counts ("item" on Saved). A plain string: functions can't be passed from server pages. */
  itemNoun?: string;
  extraParams?: Record<string, string>;
  defaultSort?: SortKey;
  statuses?: typeof STATUS_OPTIONS;
  prepend?: React.ReactNode;
}) {
  const [selected, setSelected] = useState<string[]>(filters.tags);
  const [hidden, setHidden] = useState<string[]>(filters.hide);
  const [status, setStatus] = useState(filters.status);
  const [hideChoice, setHideChoice] = useState("");
  const hideQuery = hideChoice.trim().toLocaleLowerCase();
  const hideMatches = hideQuery
    ? tags.filter((t) => !hidden.includes(t.id) && t.name.toLocaleLowerCase().includes(hideQuery)).slice(0, 8)
    : [];
  const [find, setFind] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const findId = useId();
  const hideId = useId();
  const titleId = useId();

  const live: Filters = useMemo(() => ({ ...filters, tags: selected, hide: hidden, status }), [filters, selected, hidden, status]);
  const matching = useMemo(() => applyFilters(candidates, live, tags).length, [candidates, live, tags]);
  const counts = useMemo(() => tagCounts(candidates, live, tags), [candidates, live, tags]);
  const orderCounts = useMemo(
    () => tagCounts(candidates, { ...filters, tags: [], hide: [], status: "all" }, tags),
    [candidates, filters, tags],
  );
  const sCounts = useMemo(() => statusCounts(candidates, live, tags), [candidates, live, tags]);
  const activeCount = filters.tags.length + filters.hide.length + (filters.status !== "all" ? 1 : 0);
  const pending =
    changes(selected, filters.tags) + changes(hidden, filters.hide) + (status !== filters.status ? 1 : 0);
  const dirty = pending > 0;

  const byId = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags]);
  const childrenOf = useMemo(() => {
    const m = new Map<string, FilterTag[]>();
    for (const t of tags) if (t.parent_id) m.set(t.parent_id, [...(m.get(t.parent_id) ?? []), t]);
    return m;
  }, [tags]);
  const findLower = find.trim().toLowerCase();
  const foundCount = findLower ? tags.filter((t) => t.name.toLowerCase().includes(findLower)).length : null;

  function undo() {
    setSelected(filters.tags);
    setHidden(filters.hide);
    setStatus(filters.status);
  }

  // Phone sheet: Escape closes, focus moves in and back out, the page behind is inert.
  // Closing without pressing Show throws away the changes, so nothing applies by surprise.
  useEffect(() => {
    if (!sheetOpen) return;
    const behind = document.querySelectorAll<HTMLElement>("header, footer, [data-discover-results]");
    behind.forEach((el) => el.setAttribute("inert", ""));
    document.body.style.overflow = "hidden";
    const opener = openButtonRef.current;
    sheetRef.current?.querySelector<HTMLElement>("h2")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSheet();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => el.removeAttribute("inert"));
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
    // closeSheet only uses state setters and the applied filters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen]);

  function closeSheet() {
    undo();
    setSheetOpen(false);
  }

  function toggle(id: string, on: boolean) {
    setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)));
  }

  function renderOption(tag: FilterTag, depth = 0) {
    const checked = selected.includes(tag.id);
    const n = counts.get(tag.id) ?? 0;
    const empty = n === 0 && !checked;
    return (
      <label key={tag.id} className={`-mx-sm flex min-h-target cursor-pointer items-center gap-sm rounded-sm px-sm transition-colors duration-150 hover:bg-wood ${depth ? "pl-xl" : ""}`}>
        <input
          type="checkbox"
          name="tag"
          value={tagSlug(tag.name)}
          checked={checked}
          onChange={(e) => toggle(tag.id, e.target.checked)}
          className="size-5 shrink-0 accent-[var(--cg-sceptre)]"
        />
        <span className={`flex-1 ${checked ? "font-semibold" : empty ? "text-soil" : ""}`}>{tag.name}</span>
        {empty ? (
          <span className="text-meta text-soil">none yet</span>
        ) : (
          <span className="text-meta tabular-nums text-soil">
            {n}
            <span className="sr-only"> {n === 1 ? "post" : "posts"}</span>
          </span>
        )}
      </label>
    );
  }

  const changeNote = dirty ? `${pending} ${pending === 1 ? "change" : "changes"} not applied yet` : null;

  const panel = (
    <Form
      id={FILTER_FORM_ID}
      action={action}
      className="flex flex-col gap-lg"
      onSubmit={() => {
        if (dirty) setSubmitting(true);
        setSheetOpen(false);
      }}
    >
      <AppliedInputs filters={filters} tags={tags} omit={["tags", "hide", "status"]} defaultSort={defaultSort} extra={extraParams} />
      {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
      {hidden.map((h) => (
        <input key={h} type="hidden" name="hide" value={byId.get(h) ? tagSlug(byId.get(h)!.name) : h} />
      ))}

      <div className="flex items-center justify-between gap-md">
        <h2 id={titleId} tabIndex={-1} className="text-title">
          {title}
        </h2>
        <div className="flex items-center gap-sm">
          {sheetOpen ? null : (
            <Link href={discoverHref({ q: filters.q, sort: filters.sort }, action, extraParams)} className={btn.link}>
              Clear all
            </Link>
          )}
          {sheetOpen ? (
            <button type="button" onClick={closeSheet} className={btn.icon}>
              <IconClose />
              <span className="sr-only">{dirty ? "Close without applying your changes" : "Close filters"}</span>
            </button>
          ) : null}
        </div>
      </div>

      {prepend}

      <div>
        <label htmlFor={findId} className="font-semibold">
          Find a tag
        </label>
        <input
          id={findId}
          type="search"
          value={find}
          onChange={(e) => setFind(e.target.value)}
          placeholder="e.g. Galaxy A54"
          className={`${input} mt-sm`}
          aria-describedby={`${findId}-result`}
        />
        <p id={`${findId}-result`} role="status" className="mt-xs text-meta text-soil">
          {foundCount === null ? "" : foundCount === 0 ? "No tags match. Try a shorter word." : `${foundCount} ${foundCount === 1 ? "tag matches" : "tags match"}`}
        </p>
      </div>

      {GROUPS.map((group) => {
        // Tags with posts first; ones with none yet go to the end
        const roots = tags
          .filter((t) => t.kind === group.kind && !t.parent_id)
          .sort((a, b) => Number((orderCounts.get(a.id) ?? 0) === 0) - Number((orderCounts.get(b.id) ?? 0) === 0));
        if (!roots.length) return null;
        // Children show under their parent once it (or one of them) is ticked, or when searching
        const flat: { tag: FilterTag; depth: number }[] = [];
        for (const r of roots) {
          flat.push({ tag: r, depth: 0 });
          const kids = childrenOf.get(r.id) ?? [];
          const open = selected.includes(r.id) || kids.some((k) => selected.includes(k.id)) || findLower;
          if (open) for (const c of kids) flat.push({ tag: c, depth: 1 });
        }
        const searchable = findLower
          ? tags
              .filter((t) => t.kind === group.kind && t.name.toLowerCase().includes(findLower))
              .map((t) => ({ tag: t, depth: t.parent_id ? 1 : 0 }))
          : null;
        const visible =
          searchable ??
          (expanded[group.kind] ? flat : flat.filter((x, i) => i < SHOW_FIRST || selected.includes(x.tag.id) || x.depth === 1));
        if (findLower && !visible.length) return null;
        const more = flat.length - visible.length;
        return (
          <fieldset key={group.kind} className="border-t border-hairline pt-md">
            <legend className="float-left mb-xs w-full font-semibold text-ink">{group.label}</legend>
            <div className="clear-both">{visible.map(({ tag, depth }) => renderOption(tag, depth))}</div>
            {!findLower && (more > 0 || expanded[group.kind]) ? (
              <button
                type="button"
                onClick={() => setExpanded((e) => ({ ...e, [group.kind]: !e[group.kind] }))}
                className={btn.text}
                aria-expanded={Boolean(expanded[group.kind])}
              >
                {expanded[group.kind] ? `Show fewer ${group.label.toLowerCase()}` : `Show ${more} more`}
              </button>
            ) : null}
          </fieldset>
        );
      })}

      <fieldset className="border-t border-hairline pt-md">
        <legend className="float-left mb-xs w-full font-semibold text-ink">Status</legend>
        <div className="clear-both">
          {statuses.map(({ value, label }) => (
            <label key={value} className="-mx-sm flex min-h-target cursor-pointer items-center gap-sm rounded-sm px-sm transition-colors duration-150 hover:bg-wood">
              <input
                type="radio"
                name="status-choice"
                form="status-choice-none"
                value={value}
                checked={status === value}
                onChange={() => setStatus(value)}
                className="size-5 accent-[var(--cg-sceptre)]"
              />
              <span className={`flex-1 ${status === value ? "font-semibold" : ""}`}>{label}</span>
              <span className="text-meta tabular-nums text-soil">
                {sCounts[value]}
                <span className="sr-only"> {sCounts[value] === 1 ? "post" : "posts"}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="border-t border-hairline pt-md">
        <p className="flex items-center gap-sm font-semibold">
          <IconHide size={18} />
          Hide posts about…
        </p>
        <p id={`${hideId}-hint`} className="mt-xs text-soil">
          Posts with these tags won&apos;t show, even if they match everything else. Handy if, say, you only want
          phone answers and not tablets.
        </p>
        <label htmlFor={hideId} className="mt-sm block font-semibold">
          Find a tag to hide
        </label>
        <input
          id={hideId}
          type="search"
          value={hideChoice}
          aria-describedby={`${hideId}-hint ${hideId}-count`}
          onChange={(e) => setHideChoice(e.target.value)}
          onKeyDown={(e) => {
            // Enter would send the whole filter form; here it hides the first match instead
            if (e.key === "Enter") {
              e.preventDefault();
              if (hideMatches[0]) {
                setHidden((h) => [...h, hideMatches[0].id]);
                setHideChoice("");
              }
            }
          }}
          placeholder="Start typing, like Tablet"
          autoComplete="off"
          className={`${input} mt-sm`}
        />
        <p id={`${hideId}-count`} aria-live="polite" className="sr-only">
          {hideChoice.trim() ? `${hideMatches.length} ${hideMatches.length === 1 ? "tag matches" : "tags match"}` : ""}
        </p>
        {hideChoice.trim() ? (
          hideMatches.length ? (
            <ul className="mt-xs flex flex-col" aria-label="Matching tags">
              {hideMatches.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    className={`${btn.quiet} w-full justify-start text-left`}
                    onClick={() => {
                      setHidden((h) => (h.includes(t.id) ? h : [...h, t.id]));
                      setHideChoice("");
                      document.getElementById(hideId)?.focus();
                    }}
                  >
                    <IconHide size={16} />
                    <span className="flex-1">Hide {t.name}</span>
                    <span className="text-meta font-normal text-soil">{GROUPS.find((g) => g.kind === t.kind)?.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-xs text-soil">No tags match &ldquo;{hideChoice.trim()}&rdquo;. Try a shorter word.</p>
          )
        ) : null}
        {hidden.length ? (
          <ul className="mt-sm flex flex-wrap gap-sm" aria-label="Hidden tags">
            {hidden.map((h) => {
              const name = byId.get(h)?.name ?? "Tag";
              return (
                <li key={h}>
                  <button
                    type="button"
                    onClick={() => setHidden((list) => list.filter((x) => x !== h))}
                    className="inline-flex min-h-target items-center gap-sm rounded-sm border border-sceptre bg-card px-md text-label text-ink"
                  >
                    {name}
                    <IconClose size={14} />
                    <span className="sr-only">Stop hiding {name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {posts(matching)} {matching === 1 ? "matches" : "match"} these choices. {changeNote ? `${changeNote}.` : ""}
      </p>

      {/* Stays at the bottom of the screen, so Show is always in reach */}
      <div
        className={
          sheetOpen
            ? "sticky bottom-0 -mx-lg flex flex-col gap-sm border-t border-hairline bg-wood-soft px-lg py-md"
            : "sticky bottom-0 -mx-lg -mb-lg flex flex-col gap-sm rounded-b-sm border-t border-hairline bg-wood-soft px-lg py-md"
        }
      >
        {changeNote ? (
          <p className="flex flex-wrap items-center justify-between gap-x-md text-label">
            <span className="font-semibold">{changeNote}</span>
            <button type="button" onClick={undo} className={btn.text}>
              Undo
            </button>
          </p>
        ) : null}
        <div className="flex gap-md">
          {sheetOpen ? (
            <Link href={discoverHref({ q: filters.q, sort: filters.sort }, action, extraParams)} className={btn.secondary}>
              Clear all
            </Link>
          ) : null}
          <button type="submit" aria-disabled={submitting || undefined} className={`${btn.primary} flex-1`}>
            {submitting ? "Finding posts…" : itemNoun ? `Show ${plural(matching, itemNoun)}` : `Show ${posts(matching)}`}
          </button>
        </div>
      </div>
    </Form>
  );

  return (
    <>
      {/* Phones and zoomed-in screens: a button opens the panel as a full-screen sheet */}
      <button ref={openButtonRef} type="button" onClick={() => setSheetOpen(true)} aria-haspopup="dialog" className={`${btn.secondary} lg:hidden`}>
        <IconFilter />
        Filters{activeCount ? ` (${activeCount} on)` : ""}
      </button>

      <div
        ref={sheetRef}
        role={sheetOpen ? "dialog" : undefined}
        aria-modal={sheetOpen || undefined}
        aria-labelledby={sheetOpen ? titleId : undefined}
        className={
          sheetOpen
            ? "cg-arrive fixed inset-0 z-50 overflow-y-auto bg-wood-soft px-lg pt-lg lg:static"
            : "hidden rounded-sm bg-wood-soft p-lg lg:block"
        }
      >
        {panel}
      </div>
    </>
  );
}
