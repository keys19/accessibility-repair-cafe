"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { addComment } from "@/app/actions/posts";
import { FormMessage, idle } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn, input } from "@/components/ui/styles";
import { useToast } from "@/components/ui/toast";
import { focusWhenReady, signInHref, useHerePath } from "@/lib/client/here";

/** The three kinds of reply. The person replying picks one, so fixes land under Fix. */
export const REPLY_KINDS = [
  {
    value: "fix",
    label: "Steps that fixed it",
    hint: "Write the steps that worked for you, one step per line. Say which device and system you used.",
  },
  {
    value: "talk",
    label: "A question or “me too”",
    hint: "Ask the person something, say you have the same problem, or share what you tried that didn't work.",
  },
  {
    value: "resources",
    label: "A link or guide",
    hint: "Paste the link and say what it's useful for.",
  },
] as const;

/** Event other buttons on the page send to open the reply box ("Share a fix", "I have this too"). */
export const OPEN_REPLY = "cg:open-reply";

export function CommentForm({
  postId,
  section,
  parentId,
  signedIn,
  replyingTo,
  onPosted,
  onCancel,
  autoFocus,
}: {
  postId: string;
  section: string;
  parentId?: string;
  signedIn: boolean;
  replyingTo?: string;
  onPosted?: (newId: string) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const here = useHerePath(parentId ? `comment-${parentId}` : "reply-form");
  const [state, action] = useActionState(addComment, idle);
  const fromTab = REPLY_KINDS.some((k) => k.value === section) ? section : "fix";
  const [kind, setKind] = useState(fromTab);
  // When the person switches tab, the reply type follows the tab (they can still change it)
  const [lastTab, setLastTab] = useState(fromTab);
  if (lastTab !== fromTab) {
    setLastTab(fromTab);
    setKind(fromTab);
  }
  // The main reply box starts as one field and opens when you press it
  const [open, setOpen] = useState(Boolean(parentId));
  const id = useId();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const anonRef = useRef<HTMLInputElement>(null);
  const handled = useRef<unknown>(null);
  const values = state.status === "error" ? state.values ?? {} : {};
  const fieldError = state.status === "error" ? state.fields?.body : undefined;
  const hint = REPLY_KINDS.find((k) => k.value === kind)?.hint;
  const anonKey = `cg-anon-${postId}`;

  function expand(focus = true) {
    setOpen(true);
    if (focus) requestAnimationFrame(() => textRef.current?.focus());
  }

  // After posting: show the new reply (switching tab if it went somewhere else) and move focus to it.
  useEffect(() => {
    if (state.status !== "success" || handled.current === state) return;
    handled.current = state;
    const newId = state.data?.id;
    if (!newId) return;
    if (onPosted) {
      onPosted(newId);
      return;
    }
    requestAnimationFrame(() => setOpen(false));
    toast("Reply posted.");
    const target = state.data?.section;
    if (target && target !== section) router.replace(`${pathname}?section=${target}`, { scroll: false });
    focusWhenReady(`comment-${newId}`);
  }, [state, onPosted, section, router, pathname, toast]);

  useEffect(() => {
    if (autoFocus) textRef.current?.focus();
  }, [autoFocus]);

  // "Share a fix" / "I have this too" / a link to #reply-form open the box
  useEffect(() => {
    if (parentId) return;
    if (location.hash === "#reply-form") requestAnimationFrame(() => expand(false));
    function onOpen(e: Event) {
      const k = (e as CustomEvent<string>).detail;
      if (REPLY_KINDS.some((r) => r.value === k)) setKind(k);
      expand();
    }
    window.addEventListener(OPEN_REPLY, onOpen);
    return () => window.removeEventListener(OPEN_REPLY, onOpen);
  }, [parentId]);

  // Remember "post anonymously" for this post, so people don't have to tick it on every reply.
  useEffect(() => {
    if (anonRef.current && localStorage.getItem(anonKey) === "1") anonRef.current.checked = true;
  }, [anonKey, open]);

  if (!signedIn) {
    return (
      <p className="rounded-sm bg-wood-soft px-md py-md">
        <Link href={signInHref(here)} className="font-semibold">
          Sign in
        </Link>{" "}
        or{" "}
        <Link href={`/sign-up?next=${encodeURIComponent(here)}`} className="font-semibold">
          create an account
        </Link>{" "}
        to reply.
      </p>
    );
  }

  return (
    <div>
      {!parentId && !open ? (
        <button
          type="button"
          onClick={() => expand()}
          aria-expanded={false}
          aria-controls={`${id}-form`}
          className="flex min-h-12 w-full items-center rounded-sm border border-control bg-card px-md text-left text-soil transition-[border-color] duration-150 hover:border-ink"
        >
          Write a reply…
        </button>
      ) : null}

      <div className="cg-collapse" data-open={open}>
        <div>
          <form id={`${id}-form`} action={action} hidden={!open} className="flex flex-col gap-md">
            <input type="hidden" name="post_id" value={postId} />
            {parentId ? (
              <>
                <input type="hidden" name="parent_id" value={parentId} />
                <input type="hidden" name="section" value="talk" />
              </>
            ) : (
              <fieldset>
                <legend className="font-semibold">What are you sharing?</legend>
                <div className="mt-sm flex flex-wrap gap-sm">
                  {REPLY_KINDS.map((k) => (
                    <label
                      key={k.value}
                      className="relative inline-flex min-h-target cursor-pointer items-center gap-sm rounded-sm border border-control bg-card px-md text-ink transition-colors duration-150 hover:bg-wood-soft has-[:checked]:border-ink has-[:checked]:bg-cerulean-mist has-[:checked]:font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sceptre"
                    >
                      <input
                        type="radio"
                        name="section"
                        value={k.value}
                        checked={kind === k.value}
                        onChange={() => setKind(k.value)}
                        className="size-4 shrink-0 accent-[var(--cg-sceptre)]"
                      />
                      {k.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="flex flex-col gap-xs">
              <label htmlFor={id} className={replyingTo ? "sr-only" : "font-semibold"}>
                {replyingTo ? `Reply to ${replyingTo}` : "Your reply"}
              </label>
              {replyingTo ? null : (
                <p id={`${id}-hint`} className="text-soil">
                  {hint}
                </p>
              )}
              {fieldError ? (
                <p id={`${id}-error`} className="font-semibold text-sceptre">
                  <span aria-hidden="true">! </span>
                  {fieldError}
                </p>
              ) : null}
              <textarea
                ref={textRef}
                id={id}
                name="body"
                required
                maxLength={10000}
                defaultValue={values.body}
                placeholder={replyingTo ? `Reply to ${replyingTo}…` : undefined}
                aria-describedby={[replyingTo ? null : `${id}-hint`, fieldError ? `${id}-error` : null].filter(Boolean).join(" ") || undefined}
                aria-invalid={fieldError ? true : undefined}
                className={`${input} ${replyingTo ? "min-h-24" : "min-h-32"} leading-[var(--cg-leading)]`}
              />
            </div>

            <label className="flex min-h-target cursor-pointer items-start gap-sm">
              <input
                ref={anonRef}
                type="checkbox"
                name="is_anonymous"
                onChange={(e) => localStorage.setItem(anonKey, e.target.checked ? "1" : "0")}
                className="mt-[5px] size-4 shrink-0 accent-[var(--cg-sceptre)]"
              />
              <span>
                Post anonymously
                <span className="block text-meta text-soil">
                  Others see “Anonymous”. Admins can still see who posted, to keep everyone safe.
                </span>
              </span>
            </label>

            <FormMessage state={state.status === "success" ? idle : state} />
            <div className="flex flex-wrap items-center gap-sm">
              <SubmitButton pendingText="Posting…">Post reply</SubmitButton>
              <button
                type="button"
                className={btn.secondary}
                onClick={() => {
                  if (onCancel) onCancel();
                  else setOpen(false);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/** "Share a fix" / "I have this too": opens the reply box with the right kind picked. A plain link without JavaScript. */
export function OpenReplyLink({
  kind,
  className,
  children,
}: {
  kind: "fix" | "talk" | "resources";
  className: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={`?section=${kind}#reply-form`}
      scroll={false}
      className={className}
      onClick={() => {
        // Let the tab change first, then open and scroll to the box
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent(OPEN_REPLY, { detail: kind }));
          document.getElementById("reply-form")?.scrollIntoView({ block: "start" });
        }, 0);
      }}
    >
      {children}
    </Link>
  );
}
