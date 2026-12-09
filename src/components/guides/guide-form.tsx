"use client";

import { useActionState, useState } from "react";
import { createGuide, updateGuide } from "@/app/actions/guides";
import { TagPicker, type PickerTag } from "@/components/ask/tag-picker";
import { TextArea, TextField } from "@/components/ui/field";
import { FormMessage, idle } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";

export function GuideForm({
  mode,
  tags: initialTags,
  initial,
}: {
  mode: "new" | "edit";
  tags: PickerTag[];
  initial: { guideId?: string; sourcePostId?: string | null; title: string; body: string; tagIds: string[] };
}) {
  const [state, action] = useActionState(mode === "new" ? createGuide : updateGuide, idle);
  const [tags, setTags] = useState(initialTags);
  const [selected, setSelected] = useState(initial.tagIds);
  const fields = state.status === "error" ? state.fields ?? {} : {};
  const values = state.status === "error" ? state.values ?? {} : {};
  const toggle = (id: string, on: boolean) => setSelected((s) => (on ? [...new Set([...s, id])] : s.filter((x) => x !== id)));

  return (
    <form action={action} className="flex flex-col gap-lg" noValidate>
      {initial.guideId ? <input type="hidden" name="guide_id" value={initial.guideId} /> : null}
      {initial.sourcePostId ? <input type="hidden" name="source_post_id" value={initial.sourcePostId} /> : null}
      {selected.map((id) => (
        <input key={id} type="hidden" name="tag" value={id} />
      ))}
      <FormMessage state={state} />
      <TextField
        id="title"
        name="title"
        label="Guide title"
        hint="Say what the guide helps someone do, e.g. “Make text bigger in a banking app on Android”."
        required
        maxLength={200}
        defaultValue={values.title ?? initial.title}
        error={fields.title}
      />
      <TextArea
        id="body"
        name="body"
        label="The steps"
        hint="One step per line, in plain words. Say which device and system version you used, and what you should see at the end."
        required
        defaultValue={values.body ?? initial.body}
        error={fields.body}
        className="[&_textarea]:min-h-80"
      />
      <div className="rounded-sm bg-wood-soft px-lg py-xl">
        <TagPicker
          legend="Who and what is it for?"
          hint="Pick the devices, topics and needs it helps with, so people can find it."
          tags={tags}
          selected={selected}
          onToggle={toggle}
          addKind="device"
          onAdded={(t) => {
            setTags((l) => [...l, t]);
            toggle(t.id, true);
          }}
        />
      </div>
      <div>
        <SubmitButton pendingText="Saving…">{mode === "new" ? "Publish guide" : "Save changes"}</SubmitButton>
      </div>
    </form>
  );
}
