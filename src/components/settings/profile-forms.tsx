"use client";

import { useActionState, useState } from "react";
import { updateInterests, updateProfile } from "@/app/actions/settings";
import { FormMessage, idle } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/field";
import { ROLE_HINTS, ROLE_LABELS } from "@/lib/format";

const ROLE_ORDER = ["lived_experience", "supporter", "tech_helper"];

export function ProfileForm({ displayName, roles }: { displayName: string; roles: string[] }) {
  const [state, action] = useActionState(updateProfile, idle);
  const values = state.status === "error" ? state.values : undefined;
  const fields = state.status === "error" ? state.fields : undefined;
  return (
    <form action={action} className="flex flex-col gap-lg">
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
      <fieldset>
        <legend className="font-semibold">How you take part</legend>
        <p className="mt-xs text-soil">Optional. Pick any that fit. A small label shows next to your name so people know where you&apos;re coming from.</p>
        <div className="mt-sm flex flex-col">
          {ROLE_ORDER.map((r) => (
            <label key={r} className="flex min-h-target cursor-pointer items-start gap-md py-xs">
              <input type="checkbox" name="role" value={r} defaultChecked={roles.includes(r)} className="mt-[3px] size-5 shrink-0 accent-[var(--cg-sceptre)]" />
              <span>
                <span className="font-semibold">{ROLE_LABELS[r]}</span>
                <span className="block text-soil">{ROLE_HINTS[r]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <SubmitButton pendingText="Saving…">Save profile</SubmitButton>
      </div>
    </form>
  );
}

export type InterestGroup = { label: string; tags: { id: string; name: string }[] };

export function InterestsForm({ groups, followed }: { groups: InterestGroup[]; followed: string[] }) {
  const [state, action] = useActionState(updateInterests, idle);
  const [count, setCount] = useState(followed.length);
  return (
    <form
      action={action}
      className="flex flex-col gap-lg"
      onChange={(e) => setCount(e.currentTarget.querySelectorAll('input[name="tag"]:checked').length)}
    >
      <FormMessage state={state} />
      {groups.map((g) => (
        <fieldset key={g.label}>
          <legend className="font-semibold">{g.label}</legend>
          <div className="mt-xs flex flex-wrap gap-x-lg">
            {g.tags.map((t) => (
              <label key={t.id} className="flex min-h-target cursor-pointer items-center gap-sm">
                <input type="checkbox" name="tag" value={t.id} defaultChecked={followed.includes(t.id)} className="size-5 shrink-0 accent-[var(--cg-sceptre)]" />
                {t.name}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-md">
        <SubmitButton pendingText="Saving…">Save interests</SubmitButton>
        <p className="text-soil" aria-live="polite">
          {count === 0 ? "None picked" : `${count} picked`}
        </p>
      </div>
    </form>
  );
}
