"use client";

import { useActionState } from "react";
import { suggestEdit } from "@/app/actions/guides";
import { TextArea } from "@/components/ui/field";
import { FormMessage, idle } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";

export function SuggestEdit({ guideId, currentBody }: { guideId: string; currentBody: string }) {
  const [state, action] = useActionState(suggestEdit, idle);
  const values = state.status === "error" ? state.values ?? {} : {};
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-md">
      <input type="hidden" name="guide_id" value={guideId} />
      <input type="hidden" name="current_body" value={currentBody} />
      <FormMessage state={state} />
      <TextArea
        id="proposed_body"
        name="proposed_body"
        label="Your improved version of the steps"
        hint="Change only what needs fixing, like a step that's different on newer phones. The author decides whether to accept it."
        defaultValue={values.proposed_body ?? currentBody}
        className="[&_textarea]:min-h-64"
      />
      <div>
        <SubmitButton pendingText="Sending…">Send suggestion</SubmitButton>
      </div>
    </form>
  );
}
