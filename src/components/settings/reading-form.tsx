"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveReadingPrefs } from "@/app/actions/settings";
import { FormMessage, idle } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn } from "@/components/ui/styles";
import {
  CONTRASTS,
  DEFAULT_PREFS,
  FONTS,
  LINE_SPACINGS,
  TEXT_SIZES,
  THEMES,
  prefsToHtmlAttributes,
  type ReadingPrefs,
} from "@/lib/prefs";

type Key = "text_size" | "font" | "line_spacing" | "contrast" | "theme";

/** Reading settings. Changes preview straight away across the whole page; Save keeps them. */
export function ReadingForm({ initial, signedIn }: { initial: ReadingPrefs; signedIn: boolean }) {
  const [prefs, setPrefs] = useState(initial);
  const [state, action] = useActionState(saveReadingPrefs, idle);
  const dirty = JSON.stringify(prefs) !== JSON.stringify(initial);
  // initial updates after Save (the page re-renders with the saved settings)

  const saved = useRef(initial);
  useEffect(() => {
    saved.current = initial;
  }, [initial]);

  // Live preview: apply to <html> as you choose
  useEffect(() => {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(prefsToHtmlAttributes(prefs))) root.setAttribute(k, v);
  }, [prefs]);

  // Leaving without saving puts the saved settings back
  useEffect(() => {
    const root = document.documentElement;
    return () => {
      for (const [k, v] of Object.entries(prefsToHtmlAttributes(saved.current))) root.setAttribute(k, v);
    };
  }, []);

  function group(key: Key, legend: string, options: readonly { value: string; label: string }[], hint?: string) {
    return (
      <fieldset className="border-t border-hairline pt-md">
        <legend className="float-left w-full text-title">{legend}</legend>
        <div className="clear-both pt-xs">
          {hint ? <p className="mb-sm text-soil">{hint}</p> : null}
          <div className="flex flex-wrap gap-x-lg">
            {options.map((o) => (
              <label key={o.value} className="flex min-h-target cursor-pointer items-center gap-md">
                <input
                  type="radio"
                  name={key}
                  value={o.value}
                  checked={prefs[key] === o.value}
                  onChange={() => setPrefs((p) => ({ ...p, [key]: o.value }))}
                  className="size-5 accent-[var(--cg-sceptre)]"
                />
                <span className={prefs[key] === o.value ? "font-semibold" : ""}>{o.label}</span>
              </label>
            ))}
          </div>
        </div>
      </fieldset>
    );
  }

  return (
    <div className="grid gap-xl lg:grid-cols-[minmax(0,1fr)_340px]">
      <form action={action} className="flex flex-col gap-lg">
        <FormMessage state={state} />
        {group("text_size", "Text size", TEXT_SIZES, "Makes all text and buttons bigger. Your browser's own zoom still works too.")}
        {group("font", "Font", FONTS)}
        {group("line_spacing", "Line spacing", LINE_SPACINGS, "More space between lines and paragraphs can make reading easier.")}
        {group("contrast", "Contrast", CONTRASTS, "High contrast uses darker text and stronger outlines.")}
        {group("theme", "Light or dark", THEMES)}
        <fieldset className="border-t border-hairline pt-md">
          <legend className="float-left w-full text-title">Movement</legend>
          <label className="clear-both flex min-h-target cursor-pointer items-start gap-md pt-xs">
            <input
              type="checkbox"
              name="reduce_motion"
              checked={prefs.reduce_motion}
              onChange={(e) => setPrefs((p) => ({ ...p, reduce_motion: e.target.checked }))}
              className="mt-[3px] size-5 shrink-0 accent-[var(--cg-sceptre)]"
            />
            <span>
              <span className="font-semibold">Reduce motion</span>
              <span className="block text-soil">Turns off animations and the striped awning pattern.</span>
            </span>
          </label>
        </fieldset>
        <div className="flex flex-wrap items-center gap-md border-t border-hairline pt-md">
          <SubmitButton pendingText="Saving…" name="intent" value="save">
            Save settings
          </SubmitButton>
          <button type="button" className={btn.text} onClick={() => setPrefs(DEFAULT_PREFS)}>
            Reset to standard
          </button>
          <p className="text-soil">
            {dirty ? "Previewing. Press Save settings to keep these. " : ""}
            {signedIn ? "Saved to your account." : "Saved in this browser."}
          </p>
        </div>
      </form>

      <aside aria-labelledby="preview-title" className="self-start rounded-sm border border-hairline bg-card px-lg py-lg lg:sticky lg:top-lg">
        <h2 id="preview-title" className="text-title">
          Preview
        </h2>
        <p className="mt-sm">
          My banking app ignores the font size I set. Everything else on my phone gets bigger, but the banking app stays
          tiny.
        </p>
        <p className="prose-plain mt-sm">This is how posts, replies and guides will look with your settings. The whole page is already showing them.</p>
        <p className="mt-sm text-meta text-soil">Sample text, not a real post.</p>
      </aside>
    </div>
  );
}
