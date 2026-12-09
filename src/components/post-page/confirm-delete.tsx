"use client";

import { useId, useRef } from "react";
import { IconTrash } from "@/components/ui/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn } from "@/components/ui/styles";

/** A Delete button that asks "Are you sure?" in a dialog before running a server action. */
export function ConfirmDelete({
  action,
  title,
  body,
  buttonLabel = "Delete",
  confirmLabel = "Yes, delete it",
  compact = false,
}: {
  action: () => Promise<void>;
  title: string;
  body: string;
  buttonLabel?: string;
  confirmLabel?: string;
  compact?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} aria-haspopup="dialog" className={compact ? btn.danger : btn.secondary}>
        <IconTrash size={16} />
        {buttonLabel}
      </button>
      <dialog ref={ref} aria-labelledby={titleId} className="cg-dialog">
        <form action={action} className="flex flex-col gap-md p-lg">
          <h2 id={titleId} className="text-title">
            {title}
          </h2>
          <p>{body}</p>
          <div className="flex flex-wrap gap-md">
            <SubmitButton pendingText="Deleting…">{confirmLabel}</SubmitButton>
            <button type="button" onClick={() => ref.current?.close()} className={btn.secondary}>
              Keep it
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
