"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toggleUpvote } from "@/app/actions/engage";
import { IconCheck, IconUp } from "@/components/ui/icons";
import { signInHref, useHerePath } from "@/lib/client/here";

const shape =
  "relative inline-flex min-h-8 items-center gap-xs rounded-sm px-sm text-label font-semibold tabular-nums no-underline transition-[background-color,color,box-shadow] duration-150 ease-out before:absolute before:inset-x-0 before:-inset-y-[6px] before:content-['']";
const idle = "text-soil shadow-[inset_0_0_0_1px_var(--cg-hairline)] hover:bg-wood-soft hover:text-ink active:bg-wood";
const on = "bg-[color-mix(in_srgb,var(--cg-sceptre)_10%,transparent)] text-sceptre shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cg-sceptre)_35%,transparent)]";

/**
 * A small inline vote: ↑ 3. It changes the moment you press it and quietly
 * puts itself back if saving fails. On a fix it reads "Worked for me | 3", with a thin line, not a character.
 */
export function UpvoteButton({
  itemType,
  itemId,
  count,
  upvoted,
  signedIn,
  noun = "post",
  worked = false,
}: {
  itemType: "post" | "comment" | "guide";
  itemId: string;
  count: number;
  upvoted: boolean;
  signedIn: boolean;
  /** Kept for older call sites; every vote is now the same small size */
  size?: "sm" | "md";
  noun?: string;
  /** On a fix, the vote means "this worked for me", and says so. */
  worked?: boolean;
}) {
  const here = useHerePath(itemType === "comment" ? `comment-${itemId}` : undefined);
  const [state, setState] = useState({ count, upvoted });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const spoken = worked
    ? `${state.count} ${state.count === 1 ? "person says" : "people say"} this worked`
    : `${state.count} ${state.count === 1 ? "upvote" : "upvotes"}`;

  const face = (
    <>
      {worked ? (state.upvoted ? <IconCheck size={16} /> : null) : <IconUp size={16} />}
      {worked ? <span>Worked for me</span> : null}
      {/* On a fix, a thin line keeps the count apart from the words */}
      <span key={state.count} className={`cg-arrive inline-block min-w-[1ch] ${worked ? "ml-xs border-l border-current/30 pl-sm" : ""}`}>
        {state.count}
      </span>
    </>
  );

  if (!signedIn) {
    return (
      <Link href={signInHref(here)} className={`${shape} ${idle}`} aria-label={`${spoken}. Sign in to ${worked ? "say this worked for you" : `upvote this ${noun}`}`}>
        {face}
      </Link>
    );
  }

  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        aria-pressed={state.upvoted}
        aria-label={worked ? `This worked for me. ${spoken}` : `Upvote this ${noun}, ${spoken}`}
        onClick={() => {
          if (pending) return;
          const previous = state;
          setState({ upvoted: !state.upvoted, count: state.count + (state.upvoted ? -1 : 1) });
          setError(null);
          startTransition(async () => {
            const res = await toggleUpvote(itemType, itemId);
            if (res.ok) setState(res.data);
            else {
              setState(previous);
              setError(res.message);
            }
          });
        }}
        className={`${shape} ${state.upvoted ? on : idle}`}
      >
        {face}
      </button>
      {error ? (
        <span role="alert" className="mt-xs max-w-48 text-meta text-sceptre">
          {error}
        </span>
      ) : null}
    </span>
  );
}
