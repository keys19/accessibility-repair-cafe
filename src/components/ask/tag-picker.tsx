"use client";

import { useId, useState, useTransition } from "react";
import { createTag } from "@/app/actions/posts";
import { IconPlus } from "@/components/ui/icons";
import { btn, input } from "@/components/ui/styles";

export type PickerTag = { id: string; name: string; kind: string; parent_id: string | null };

/** Checkbox list of tags with a search box, and (optionally) a way to add a missing tag. */
export function TagPicker({
  legend,
  hint,
  tags,
  selected,
  onToggle,
  addKind,
  onAdded,
  searchPlaceholder = "Type to find, e.g. Galaxy",
}: {
  legend: string;
  hint?: string;
  tags: PickerTag[];
  selected: string[];
  onToggle: (id: string, on: boolean) => void;
  addKind?: "device" | "app" | "topic";
  onAdded?: (tag: PickerTag) => void;
  searchPlaceholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const searchId = useId();
  const addId = useId();
  const hintId = useId();

  const q = query.trim().toLowerCase();
  const roots = tags.filter((t) => !t.parent_id || !tags.some((p) => p.id === t.parent_id));
  const childrenOf = (id: string) => tags.filter((t) => t.parent_id === id);
  const matches = (t: PickerTag) => !q || t.name.toLowerCase().includes(q);
  // Each parent travels with its own versions (Android phone → Android 14), so they never get split up
  const blocks: { tag: PickerTag; kids: PickerTag[] }[] = [];
  for (const r of roots) {
    const kids = childrenOf(r.id).filter(matches);
    if (matches(r) || kids.length) blocks.push({ tag: r, kids });
  }
  const found = blocks.reduce((n, b) => n + 1 + b.kids.length, 0);

  return (
    <fieldset aria-describedby={hint ? hintId : undefined}>
      <legend className="float-left w-full text-title">{legend}</legend>
      <div className="clear-both flex flex-col gap-md pt-xs">
        {hint ? (
          <p id={hintId} className="text-soil">
            {hint}
          </p>
        ) : null}
        {tags.length > 8 ? (
          <div>
            <label htmlFor={searchId} className="font-semibold">
              Find in this list
            </label>
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className={`${input} mt-sm`}
            />
            <p role="status" className="mt-xs text-meta text-soil">
              {q ? (found ? `${found} found` : "Nothing found. You can add it below.") : ""}
            </p>
          </div>
        ) : null}
        {/* Reads down the first column, then the second, in A to Z order */}
        <div className="gap-x-lg sm:columns-2">
          {blocks.map(({ tag, kids }) => (
            <div key={tag.id} className="break-inside-avoid">
              {[tag, ...kids].map((t, i) => (
                <label key={t.id} className={`flex min-h-target cursor-pointer items-center gap-md py-xs ${i ? "pl-xl" : ""}`}>
                  <input
                    type="checkbox"
                    checked={selected.includes(t.id)}
                    onChange={(e) => onToggle(t.id, e.target.checked)}
                    className="size-5 shrink-0 accent-[var(--cg-sceptre)]"
                  />
                  <span className={selected.includes(t.id) ? "font-semibold" : ""}>{t.name}</span>
                </label>
              ))}
            </div>
          ))}
        </div>
        {addKind ? (
          <div>
            <label htmlFor={addId} className="font-semibold">
              Not listed? Add it <span className="font-normal text-soil">(optional)</span>
            </label>
            <div className="mt-sm flex gap-sm">
              <input
                id={addId}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    (e.currentTarget.nextElementSibling as HTMLButtonElement | null)?.click();
                  }
                }}
                placeholder={addKind === "device" ? "e.g. Galaxy A54" : addKind === "app" ? "e.g. WhatsApp" : "e.g. Video calls"}
                maxLength={60}
                className={input}
              />
              <button
                type="button"
                disabled={pending}
                className={btn.secondary}
                onClick={() => {
                  setError(null);
                  startTransition(async () => {
                    const res = await createTag(newName, addKind);
                    if (!res.ok) return setError(res.message);
                    onAdded?.(res.data);
                    setNewName("");
                  });
                }}
              >
                <IconPlus size={16} />
                Add
              </button>
            </div>
            {error ? (
              <p role="alert" className="mt-xs font-semibold text-sceptre">
                {error}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </fieldset>
  );
}
