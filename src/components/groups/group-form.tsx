"use client";

import { useActionState } from "react";
import { saveGroup } from "@/app/actions/guides";
import { TextArea, TextField } from "@/components/ui/field";
import { FormMessage, idle } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { input } from "@/components/ui/styles";

type Group = { id?: string; name: string; type: "topic" | "local"; description: string; rules: string; start_guide: string };

/** Admin-only form to create or edit a group. */
export function GroupForm({ group }: { group?: Group }) {
  const [state, action] = useActionState(saveGroup, idle);
  const fields = state.status === "error" ? state.fields ?? {} : {};
  return (
    <form action={action} className="flex flex-col gap-md">
      {group?.id ? <input type="hidden" name="community_id" value={group.id} /> : null}
      <FormMessage state={state} />
      <TextField id="group-name" name="name" label="Group name" required maxLength={80} defaultValue={group?.name} error={fields.name} />
      <div>
        <label htmlFor="group-type" className="font-semibold">
          Kind of group
        </label>
        <select id="group-type" name="type" defaultValue={group?.type ?? "topic"} className={`${input} mt-sm`}>
          <option value="topic">About a topic or device</option>
          <option value="local">For a local area</option>
        </select>
      </div>
      <TextArea id="group-description" name="description" label="What it's for" optional defaultValue={group?.description} className="[&_textarea]:min-h-24" />
      <TextArea id="group-start" name="start_guide" label="Start here (shown to new members)" optional defaultValue={group?.start_guide} />
      <TextArea id="group-rules" name="rules" label="Group rules" optional hint="One rule per line." defaultValue={group?.rules} />
      <div>
        <SubmitButton pendingText="Saving…">{group?.id ? "Save group" : "Create group"}</SubmitButton>
      </div>
    </form>
  );
}
