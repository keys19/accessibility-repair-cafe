"use client";

import { useActionState, useState } from "react";
import { createPost, updatePost } from "@/app/actions/posts";
import { FormMessage, idle } from "@/components/ui/form-message";
import { TextArea, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { input } from "@/components/ui/styles";
import { ScreenshotField } from "./screenshot-field";
import type { PostImage } from "@/lib/images";
import { TagPicker, type PickerTag } from "./tag-picker";

export type AskInitial = {
  postId?: string;
  title: string;
  body: string;
  tagIds: string[];
  communityId: string | null;
  isAnonymous: boolean;
  images: PostImage[];
};

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <section className="flex gap-md rounded-sm border border-hairline bg-card px-md py-lg sm:px-lg">
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center bg-soil font-semibold text-wood">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-md">{children}</div>
    </section>
  );
}

export function AskForm({
  mode,
  tags: initialTags,
  communities,
  userId,
  initial,
}: {
  mode: "ask" | "edit";
  tags: PickerTag[];
  communities: { id: string; name: string }[];
  userId: string;
  initial: AskInitial;
}) {
  const [state, action] = useActionState(mode === "ask" ? createPost : updatePost, idle);
  const [tags, setTags] = useState(initialTags);
  const [selected, setSelected] = useState<string[]>(initial.tagIds);
  const fields = state.status === "error" ? state.fields ?? {} : {};
  const values = state.status === "error" ? state.values ?? {} : {};

  const toggle = (id: string, on: boolean) => setSelected((s) => (on ? [...new Set([...s, id])] : s.filter((x) => x !== id)));
  const added = (t: PickerTag) => {
    setTags((list) => (list.some((x) => x.id === t.id) ? list : [...list, t].sort((a, b) => a.name.localeCompare(b.name))));
    toggle(t.id, true);
  };
  const ofKind = (...kinds: string[]) => tags.filter((t) => kinds.includes(t.kind));

  return (
    <form action={action} className="flex flex-col gap-lg" noValidate>
      {initial.postId ? <input type="hidden" name="post_id" value={initial.postId} /> : null}
      {selected.map((id) => (
        <input key={id} type="hidden" name="tag" value={id} />
      ))}

      <FormMessage state={state} />

      <Step n={1}>
        <h2 className="text-title">What&apos;s happening?</h2>
        <TextField
          id="title"
          name="title"
          label="In one sentence, what's going wrong?"
          hint="Say it the way you'd say it out loud. For example: “My banking app ignores the font size I set”."
          required
          maxLength={200}
          defaultValue={values.title ?? initial.title}
          error={fields.title}
        />
        <TextArea
          id="body"
          name="body"
          label="Tell us more"
          optional
          hint="What were you trying to do? What happened instead? Have you tried anything yet? You don't need technical words."
          maxLength={20000}
          defaultValue={values.body ?? initial.body}
          error={fields.body}
        />
        <TagPicker
          legend="What's it about? (optional)"
          tags={ofKind("topic")}
          selected={selected}
          onToggle={toggle}
          addKind="topic"
          onAdded={added}
        />
      </Step>

      <Step n={2}>
        <TagPicker
          legend="Which device or app?"
          hint="Pick everything that applies. If you're not sure of the model, the type of device is fine."
          tags={ofKind("device", "app")}
          selected={selected}
          onToggle={toggle}
          addKind="device"
          onAdded={added}
        />
      </Step>

      <Step n={3}>
        <TagPicker
          legend="Who else might have this problem? (optional)"
          hint="This helps people who've been through the same thing find your question. Only pick what you're comfortable sharing."
          tags={ofKind("need")}
          selected={selected}
          onToggle={toggle}
        />
        {communities.length ? (
          <div>
            <label htmlFor="community_id" className="font-semibold">
              Post in a group <span className="font-normal text-soil">(optional)</span>
            </label>
            <span id="community_id-hint" className="mt-xs block text-soil">
              Group members see it on their home page. Everyone can still find it in Discover.
            </span>
            <select id="community_id" name="community_id" defaultValue={initial.communityId ?? ""} aria-describedby="community_id-hint" className={`${input} mt-sm`}>
              <option value="">No group</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </Step>

      <Step n={4}>
        <ScreenshotField userId={userId} initial={initial.images} values={values.image_alts ? (JSON.parse(values.image_alts) as string[]) : undefined} errors={fields} />
      </Step>

      <Step n={5}>
        <h2 className="text-title">Who sees your name?</h2>
        <label className="flex min-h-target cursor-pointer items-start gap-md">
          <input type="checkbox" name="is_anonymous" defaultChecked={initial.isAnonymous} className="mt-[3px] size-5 shrink-0 accent-[var(--cg-sceptre)]" />
          <span>
            <span className="font-semibold">Post anonymously</span>
            <span className="block text-soil">Your name won&apos;t be shown anywhere on this post. You can still edit or delete it.</span>
          </span>
        </label>
      </Step>

      <div className="flex flex-wrap items-center gap-md">
        <SubmitButton pendingText={mode === "ask" ? "Posting your question…" : "Saving…"}>
          {mode === "ask" ? "Post question" : "Save changes"}
        </SubmitButton>
        <p className="text-soil">{selected.length ? `${selected.length} ${selected.length === 1 ? "tag" : "tags"} picked.` : "No tags picked yet. That's OK."}</p>
      </div>
    </form>
  );
}
