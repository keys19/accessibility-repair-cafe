"use client";

import { useId, useRef, useState, useTransition } from "react";
import { setPostStatus } from "@/app/actions/posts";
import { IconCheck } from "@/components/ui/icons";
import { btn } from "@/components/ui/styles";
import { useToast } from "@/components/ui/toast";

/**
 * The asker can mark the post solved without choosing a reply (e.g. they fixed it themselves),
 * or reopen it. Reopening also unmarks the chosen fix, so it asks first.
 */
export function StatusToggle({
  postId,
  status,
  fixAuthor,
  primary = false,
}: {
  postId: string;
  status: "open" | "solved";
  /** Name of the person whose reply is marked as the fix, if any */
  fixAuthor?: string | null;
  /** The main action in its area (Mark as solved for an open question) */
  primary?: boolean;
}) {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const next = status === "open" ? "solved" : "open";

  function change() {
    startTransition(async () => {
      setError(null);
      const res = await setPostStatus(postId, next);
      dialog.current?.close();
      if (!res.ok) setError(res.message);
      else toast(next === "solved" ? "Marked as solved." : "Your question is open again.");
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        className={primary ? btn.primary : btn.quiet}
        aria-haspopup={status === "solved" && fixAuthor ? "dialog" : undefined}
        onClick={() => (status === "solved" && fixAuthor ? dialog.current?.showModal() : change())}
      >
        {status === "open" ? <IconCheck size={primary ? 20 : 16} /> : null}
        {pending ? "Saving…" : status === "open" ? "Mark as solved" : "Reopen"}
      </button>
      {error ? (
        <p role="alert" className="text-meta font-semibold text-sceptre">
          {error}
        </p>
      ) : null}
      {fixAuthor ? (
        <dialog ref={dialog} aria-labelledby={titleId} className="cg-dialog">
          <div className="flex flex-col gap-md p-lg">
            <h2 id={titleId} className="text-title">
              Reopen this question?
            </h2>
            <p>
              This also unmarks {fixAuthor}&apos;s reply as the fix. It stays in the replies, but it won&apos;t show at the
              top any more.
            </p>
            <div className="flex flex-wrap gap-md">
              <button type="button" className={btn.primary} disabled={pending} onClick={change}>
                {pending ? "Reopening…" : "Yes, reopen it"}
              </button>
              <button type="button" className={btn.secondary} onClick={() => dialog.current?.close()}>
                Keep it solved
              </button>
            </div>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
