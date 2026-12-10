"use client";

import { useActionState, useId, useRef, useState, useTransition } from "react";
import { setInterest, setRole, updateProfile, type ToggleResult } from "@/app/actions/settings";
import { FormMessage, idle } from "@/components/ui/form-message";
import { IconCheck } from "@/components/ui/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/field";
import { ROLE_HINTS, ROLE_LABELS } from "@/lib/format";

const ROLE_ORDER = ["lived_experience", "supporter", "tech_helper"];

type SaveStatus = { kind: "idle" } | { kind: "saving" } | { kind: "saved" } | { kind: "error"; message: string };

/**
 * Checkboxes that save the moment you tick or untick them, so nobody misses a Save button.
 * Shows "Saving…" then "Saved" next to the heading (read out by screen readers),
 * and puts the tick back if saving fails.
 */
function useAutoSave(initial: string[], save: (value: string, on: boolean) => Promise<ToggleResult>) {
  const [checked, setChecked] = useState(() => new Set(initial));
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle" });
  const [, startTransition] = useTransition();
  const inFlight = useRef(0);

  function toggle(value: string, on: boolean) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (on) next.add(value);
      else next.delete(value);
      return next;
    });
    setStatus({ kind: "saving" });
    inFlight.current += 1;
    startTransition(async () => {
      const res = await save(value, on);
      inFlight.current -= 1;
      if (!res.ok) {
        setChecked((prev) => {
          const next = new Set(prev);
          if (on) next.delete(value);
          else next.add(value);
          return next;
        });
        setStatus({ kind: "error", message: res.message });
      } else if (inFlight.current === 0) {
        setStatus({ kind: "saved" });
      }
    });
  }
  return { checked, status, toggle };
}

function SaveNote({ status }: { status: SaveStatus }) {
  return (
    <span aria-live="polite" className="text-meta text-soil">
      {status.kind === "saving" ? (
        "Saving…"
      ) : status.kind === "saved" ? (
        <span className="inline-flex items-center gap-xs text-ink">
          <IconCheck size={16} />
          Saved
        </span>
      ) : null}
    </span>
  );
}

function SaveError({ status }: { status: SaveStatus }) {
  return status.kind === "error" ? (
    <p role="alert" className="mt-sm font-semibold text-sceptre">
      {status.message}
    </p>
  ) : null;
}

export function ProfileForm({ displayName, roles }: { displayName: string; roles: string[] }) {
  const [state, action] = useActionState(updateProfile, idle);
  const values = state.status === "error" ? state.values : undefined;
  const fields = state.status === "error" ? state.fields : undefined;
  const { checked, status, toggle } = useAutoSave(roles, setRole);
  const hintId = useId();

  return (
    <div className="flex flex-col gap-xl">
      <form action={action} className="flex flex-col gap-md">
        <FormMessage state={state} />
        <TextField
          id="display_name"
          name="display_name"
          label="Your name"
          hint="Shown on your posts and replies, unless you post anonymously. It doesn't need to be your real name."
          defaultValue={values?.display_name ?? displayName}
          error={fields?.display_name}
          maxLength={50}
          autoComplete="nickname"
          required
        />
        <div>
          <SubmitButton pendingText="Saving…">Save name</SubmitButton>
        </div>
      </form>

      <fieldset aria-describedby={hintId}>
        <legend className="flex w-full flex-wrap items-baseline justify-between gap-x-md">
          <span className="font-semibold">How you take part</span>
          <SaveNote status={status} />
        </legend>
        <p id={hintId} className="mt-xs text-soil">
          Optional. Pick any that fit. A small label shows next to your name so people know where you&apos;re coming
          from.
        </p>
        <div className="mt-sm flex flex-col">
          {ROLE_ORDER.map((r) => (
            <label key={r} className="flex min-h-target cursor-pointer items-start gap-md py-xs">
              <input
                type="checkbox"
                value={r}
                checked={checked.has(r)}
                onChange={(e) => toggle(r, e.target.checked)}
                className="mt-[3px] size-5 shrink-0 accent-[var(--cg-sceptre)]"
              />
              <span>
                <span className="font-semibold">{ROLE_LABELS[r]}</span>
                <span className="block text-soil">{ROLE_HINTS[r]}</span>
              </span>
            </label>
          ))}
        </div>
        <SaveError status={status} />
      </fieldset>
    </div>
  );
}

export type InterestGroup = { label: string; tags: { id: string; name: string }[] };

export function InterestsForm({ groups, followed }: { groups: InterestGroup[]; followed: string[] }) {
  const { checked, status, toggle } = useAutoSave(followed, setInterest);
  return (
    <div className="flex flex-col gap-lg">
      {groups.map((g, i) => (
        <fieldset key={g.label}>
          <legend className="flex w-full flex-wrap items-baseline justify-between gap-x-md">
            <span className="font-semibold">{g.label}</span>
            {/* One "Saved" note for the whole list, by the first heading */}
            {i === 0 ? <SaveNote status={status} /> : null}
          </legend>
          <div className="mt-xs flex flex-wrap gap-x-lg">
            {g.tags.map((t) => (
              <label key={t.id} className="flex min-h-target cursor-pointer items-center gap-sm">
                <input
                  type="checkbox"
                  value={t.id}
                  checked={checked.has(t.id)}
                  onChange={(e) => toggle(t.id, e.target.checked)}
                  className="size-5 shrink-0 accent-[var(--cg-sceptre)]"
                />
                {t.name}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <SaveError status={status} />
    </div>
  );
}
