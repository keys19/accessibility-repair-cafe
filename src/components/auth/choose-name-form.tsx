"use client";

import { useActionState } from "react";
import { chooseName } from "@/app/actions/settings";
import { FormMessage, idle } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/field";

export function ChooseNameForm({ suggested, next }: { suggested: string; next: string }) {
  const [state, action] = useActionState(chooseName, idle);
  const fields = state.status === "error" ? state.fields ?? {} : {};
  const values = state.status === "error" ? state.values ?? {} : {};
  return (
    <form action={action} className="flex flex-col gap-lg" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next} />
      <TextField
        id="display_name"
        name="display_name"
        label="Your name on Common Ground"
        hint="Other people will see this. A first name or nickname is fine. You can change it later in your profile."
        autoComplete="nickname"
        maxLength={50}
        defaultValue={values.display_name ?? suggested}
        required
        error={fields.display_name}
      />
      <div>
        <SubmitButton pendingText="Saving…">Save and continue</SubmitButton>
      </div>
    </form>
  );
}
