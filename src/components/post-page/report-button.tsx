"use client";

import { signInHref, useHerePath } from "@/lib/client/here";
import Link from "next/link";
import { useActionState, useId, useRef } from "react";
import { reportItem } from "@/app/actions/posts";
import { FormMessage, idle } from "@/components/ui/form-message";
import { IconClose, IconFlag } from "@/components/ui/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn, input } from "@/components/ui/styles";

const REASONS = [
  "Spam or advertising",
  "Rude, unkind or hateful",
  "Advice that could cause harm",
  "Shares someone's private details",
  "Something else",
];

export function ReportButton({
  itemType,
  itemId,
  signedIn,
  compact = false,
}: {
  itemType: "post" | "comment";
  itemId: string;
  signedIn: boolean;
  compact?: boolean;
}) {
  const here = useHerePath();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, action] = useActionState(reportItem, idle);
  const titleId = useId();
  const detailsId = useId();
  const cls = compact ? btn.text : btn.secondary;
  const noun = itemType === "post" ? "post" : "reply";

  if (!signedIn) {
    return (
      <Link href={signInHref(here)} className={`${cls} no-underline`}>
        <IconFlag size={16} />
        Report<span className="sr-only"> this {noun} (sign in first)</span>
      </Link>
    );
  }

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} aria-haspopup="dialog" className={cls}>
        <IconFlag size={16} />
        Report<span className="sr-only"> this {noun}</span>
      </button>
      <dialog ref={dialogRef} aria-labelledby={titleId} className="cg-dialog">
        <div className="flex flex-col gap-md p-lg">
          <div className="flex items-start justify-between gap-md">
            <h2 id={titleId} className="text-title">
              Report this {noun}
            </h2>
            <button type="button" onClick={() => dialogRef.current?.close()} className="-mt-sm -mr-sm inline-flex min-h-target min-w-target items-center justify-center">
              <IconClose />
              <span className="sr-only">Close</span>
            </button>
          </div>
          {state.status === "success" ? (
            <>
              <FormMessage state={state} />
              <button type="button" onClick={() => dialogRef.current?.close()} className={btn.primary}>
                Done
              </button>
            </>
          ) : (
            <form action={action} className="flex flex-col gap-md">
              <input type="hidden" name="item_type" value={itemType} />
              <input type="hidden" name="item_id" value={itemId} />
              <p>An admin will check it. The person who posted it won&apos;t see who reported it.</p>
              <FormMessage state={state} />
              <fieldset>
                <legend className="font-semibold">What&apos;s wrong?</legend>
                {REASONS.map((r) => (
                  <label key={r} className="flex min-h-target cursor-pointer items-center gap-md">
                    <input type="radio" name="reason" value={r} required className="size-5 accent-[var(--cg-sceptre)]" />
                    {r}
                  </label>
                ))}
              </fieldset>
              <div>
                <label htmlFor={detailsId} className="font-semibold">
                  Anything else we should know? <span className="font-normal text-soil">(optional)</span>
                </label>
                <textarea id={detailsId} name="details" maxLength={1000} className={`${input} mt-sm min-h-24`} />
              </div>
              <SubmitButton pendingText="Sending report…">Send report</SubmitButton>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
