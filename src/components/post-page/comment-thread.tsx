"use client";

import { Component, createRef, useEffect, useState, useTransition } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { deleteComment, markAsFix } from "@/app/actions/posts";
import { RoleBadge } from "@/components/posts/badges";
import { UpvoteButton } from "@/components/posts/upvote-button";
import { Avatar } from "@/components/ui/avatar";
import { IconCheck, IconChevron, IconReply, IconClock } from "@/components/ui/icons";
import { btn } from "@/components/ui/styles";
import { useToast } from "@/components/ui/toast";
import { focusWhenReady } from "@/lib/client/here";
import { fullDate, plural, timeAgo } from "@/lib/format";
import { CommentForm } from "./comment-form";
import { ConfirmDelete } from "./confirm-delete";
import { ReportButton } from "./report-button";

export type CommentView = {
  id: string;
  parentId: string | null;
  /** The section it was posted in */
  section: string;
  body: string;
  authorName: string;
  authorRole: string | null;
  /** Written by the person who asked the question (never shown for anonymous posts) */
  isAsker: boolean;
  isMine: boolean;
  upvoteCount: number;
  upvoted: boolean;
  createdAt: string;
};

type Ctx = {
  postId: string;
  answerId: string | null;
  /** Top-voted fix when the asker hasn't chosen one */
  crowdId: string | null;
  canMarkFix: boolean;
  signedIn: boolean;
};

gsap.registerPlugin(Flip);

function reducedMotion() {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.reduceMotion === "true"
  );
}

type FlipProps = { order: string; reveal: string | null; className: string; children: React.ReactNode };
type FlipSnapshot = { flip: Flip.FlipState | null; focused: HTMLElement | null };

class FlipList extends Component<FlipProps> {
  list = createRef<HTMLUListElement>();

  getSnapshotBeforeUpdate(prev: FlipProps): FlipSnapshot | null {
    const list = this.list.current;
    if (!list || prev.order === this.props.order) return null;
    const active = document.activeElement;
    return {
      flip: reducedMotion() ? null : Flip.getState(list.children),
      focused: active instanceof HTMLElement && list.contains(active) ? active : null,
    };
  }

  componentDidUpdate(prev: FlipProps, _state: unknown, snapshot: FlipSnapshot | null) {
    const { reveal } = this.props;
    const target = reveal && reveal !== prev.reveal ? document.getElementById(`comment-${reveal}`) : null;
    const show = () => target?.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
    if (snapshot?.focused?.isConnected && document.activeElement !== snapshot.focused) {
      snapshot.focused.focus({ preventScroll: true });
    }
    if (snapshot?.flip) Flip.from(snapshot.flip, { duration: 0.18, ease: "power2.out", onComplete: show });
    else show();
  }

  render() {
    return (
      <ul ref={this.list} className={this.props.className}>
        {this.props.children}
      </ul>
    );
  }
}

const VERB: Record<string, string> = { fix: "shared a fix", resources: "shared a resource", talk: "replied" };
/** Replies shown before "Show n more replies" */
const SHOWN = 2;

function Comment({
  c,
  ctx,
  nested,
  replyTo,
  onReplied,
}: {
  c: CommentView;
  ctx: Ctx;
  nested: boolean;
  /** For flattened deep replies: who this one answers */
  replyTo?: string;
  onReplied: () => void;
}) {
  const { toast } = useToast();
  const [replying, setReplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const isFix = ctx.answerId === c.id;
  const [seenFix, setSeenFix] = useState(isFix);
  const [justFixed, setJustFixed] = useState(false);
  if (isFix !== seenFix) {
    setSeenFix(isFix);
    setJustFixed(isFix);
  }
  const isCrowd = ctx.crowdId === c.id;
  const isFixReply = !nested && c.section === "fix";
  const Heading = nested ? "h4" : "h3";
  const headingId = `comment-${c.id}-by`;
  const canMark = ctx.canMarkFix && !c.isMine && (isFix || isFixReply);

  const body = (
    <>
      <div className="flex flex-wrap items-center gap-x-sm gap-y-xs">
        <Heading id={headingId} className="text-body font-semibold text-ink">
          {c.authorName}
          <span className="sr-only">
            {" "}
            {nested ? "replied" : VERB[c.section] ?? "replied"}
            {isFix ? ", chosen as the fix" : ""}
          </span>
        </Heading>
        <RoleBadge role={c.authorRole} />
        {c.isAsker ? <span className="rounded-sm bg-wood px-[6px] text-label text-ink">Asked this</span> : null}
        <span className="ml-xs inline-flex items-center gap-xs text-meta text-soil">
          <IconClock size={14} />
          <time dateTime={c.createdAt} title={fullDate(c.createdAt)}>
            {timeAgo(c.createdAt)}
          </time>
        </span>
      </div>
      {replyTo ? (
        <p className="text-meta text-soil">
          <span aria-hidden="true">↳ </span>Replying to {replyTo}
        </p>
      ) : null}
      <p className="prose-plain mt-xs text-body">{c.body}</p>

      <div className="mt-sm -ml-sm flex flex-wrap items-center gap-x-xs gap-y-sm">
        <span className="ml-sm">
          <UpvoteButton
            itemType="comment"
            itemId={c.id}
            count={c.upvoteCount}
            upvoted={c.upvoted}
            signedIn={ctx.signedIn}
            noun="reply"
            worked={isFixReply || isFix}
          />
        </span>
        {ctx.signedIn ? (
          <button type="button" className={btn.quiet} aria-expanded={replying} onClick={() => setReplying((r) => !r)}>
            <IconReply size={16} />
            {replying ? "Cancel" : "Reply"}
            <span className="sr-only"> to {c.authorName}</span>
          </button>
        ) : null}
        {canMark ? (
          <button
            type="button"
            className={isFix ? btn.quiet : `${btn.quiet} text-ink`}
            aria-disabled={pending || undefined}
            onClick={() => {
              if (pending) return;
              startTransition(async () => {
                setError(null);
                const res = await markAsFix(ctx.postId, isFix ? null : c.id);
                if (!res.ok) setError(res.message);
                else toast(isFix ? "Unmarked. Your question is open again." : "Marked as the fix. Your question shows as solved.");
              });
            }}
          >
            <IconCheck size={16} />
            {pending ? "Saving…" : isFix ? "Unmark as the fix" : "Mark as the fix"}
          </button>
        ) : null}
        <span className="ml-auto flex items-center">
          {c.isMine ? (
            <ConfirmDelete
              compact
              action={async () => {
                const res = await deleteComment(c.id, ctx.postId);
                if (!res.ok) setError(res.message);
                else toast("Reply deleted.");
              }}
              title="Delete this reply?"
              body="Your reply and any replies to it will be deleted. This can't be undone."
            />
          ) : (
            <ReportButton itemType="comment" itemId={c.id} signedIn={ctx.signedIn} compact />
          )}
        </span>
      </div>
      {error ? (
        <p role="alert" className="mt-xs text-meta font-semibold text-sceptre">
          {error}
        </p>
      ) : null}
      {replying ? (
        <div className="cg-arrive mt-sm">
          <CommentForm
            postId={ctx.postId}
            section="talk"
            parentId={c.id}
            signedIn={ctx.signedIn}
            replyingTo={c.authorName}
            onCancel={() => setReplying(false)}
            onPosted={(newId) => {
              setReplying(false);
              onReplied();
              toast("Reply posted.");
              focusWhenReady(`comment-${newId}`);
            }}
            autoFocus
          />
        </div>
      ) : null}
    </>
  );

  return (
    <article
      id={`comment-${c.id}`}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={`cg-comment relative grid scroll-mt-lg grid-cols-[2rem_minmax(0,1fr)] gap-x-sm rounded-sm ${
        isFix || isCrowd ? "bg-cerulean-mist p-md sm:p-md" : "-mx-sm px-sm py-sm"
      }`}
    >
      {isFix || isCrowd ? (
        <p className="col-span-2 mb-sm flex flex-wrap items-center gap-x-sm text-label text-ink">
          <span className="inline-flex items-center gap-xs rounded-sm bg-ink px-sm py-[2px] text-on-dark">
            <IconCheck size={14} className={justFixed ? "cg-draw" : undefined} />
            {isFix ? "This fixed it" : "Most people say this worked"}
          </span>
          <span className="text-meta text-soil">
            {isFix
              ? "Chosen by the person who asked"
              : `${plural(c.upvoteCount, "person", "people")} said it worked. The person who asked hasn't chosen yet.`}
          </span>
        </p>
      ) : null}
      <Avatar name={c.authorName} anonymous={c.authorName === "Anonymous"} />
      <div className="min-w-0">{body}</div>
    </article>
  );
}

/** A top-level reply and everything under it. Deeper replies sit flat under the first level. */
function Thread({ root, ctx, childrenOf }: { root: CommentView; ctx: Ctx; childrenOf: Map<string, CommentView[]> }) {
  // Every reply in this thread, oldest first, with who it answers when it's deeper than one level.
  const flat: { c: CommentView; replyTo?: string }[] = [];
  const walk = (parent: CommentView, depth: number) => {
    for (const r of childrenOf.get(parent.id) ?? []) {
      flat.push({ c: r, replyTo: depth > 0 ? parent.authorName : undefined });
      walk(r, depth + 1);
    }
  };
  walk(root, 0);
  flat.sort((a, b) => a.c.createdAt.localeCompare(b.c.createdAt));

  const [open, setOpen] = useState(false);
  const hidden = Math.max(0, flat.length - SHOWN);

  // Opening a link to a hidden reply (or posting one) shows the rest of the thread.
  useEffect(() => {
    const check = () => {
      const id = location.hash.replace("#comment-", "");
      if (id && flat.slice(SHOWN).some((f) => f.c.id === id)) {
        setOpen(true);
        focusWhenReady(`comment-${id}`);
      }
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat.length]);

  const item = (f: (typeof flat)[number]) => (
    <li key={f.c.id}>
      <Comment c={f.c} ctx={ctx} nested replyTo={f.replyTo} onReplied={() => setOpen(true)} />
    </li>
  );

  return (
    <li className="py-md first:pt-0">
      <Comment c={root} ctx={ctx} nested={false} onReplied={() => setOpen(true)} />
      {flat.length ? (
        <div className="relative mt-xs ml-[15px] border-l-2 border-hairline pl-md sm:pl-lg">
          <ul aria-label={`Replies to ${root.authorName}`} className="flex flex-col gap-xs">
            {flat.slice(0, SHOWN).map(item)}
          </ul>
          {hidden ? (
            <>
              <div className="cg-collapse" data-open={open}>
                <div>
                  <ul aria-label={`More replies to ${root.authorName}`} className="flex flex-col gap-xs" hidden={!open}>
                    {flat.slice(SHOWN).map(item)}
                  </ul>
                </div>
              </div>
              <button type="button" className={`${btn.quiet} mt-xs`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
                <IconChevron size={16} open={open} />
                {open ? "Show fewer replies" : `Show ${plural(hidden, "more reply", "more replies")}`}
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

export function CommentThread({
  comments,
  postId,
  answerId,
  canMarkFix,
  signedIn,
  sortByVotes = false,
}: {
  comments: CommentView[];
  postId: string;
  answerId: string | null;
  canMarkFix: boolean;
  signedIn: boolean;
  /** Fixes: the chosen fix first, then the ones most people say worked */
  sortByVotes?: boolean;
}) {
  const ids = new Set(comments.map((c) => c.id));
  const childrenOf = new Map<string, CommentView[]>();
  let roots: CommentView[] = [];
  for (const c of comments) {
    // Replies whose parent was hidden or deleted show at the top level
    if (c.parentId && ids.has(c.parentId)) childrenOf.set(c.parentId, [...(childrenOf.get(c.parentId) ?? []), c]);
    else roots.push(c);
  }
  if (sortByVotes) {
    roots = [...roots].sort(
      (a, b) =>
        Number(b.id === answerId) - Number(a.id === answerId) ||
        b.upvoteCount - a.upvoteCount ||
        a.createdAt.localeCompare(b.createdAt),
    );
  }
  const top = roots[0];
  const crowdId =
    sortByVotes && !answerId && top && top.section === "fix" && top.upvoteCount > 0 ? top.id : null;
  const ctx: Ctx = {
    postId,
    answerId,
    crowdId,
    canMarkFix,
    signedIn,
  };
  return (
    <FlipList order={roots.map((c) => c.id).join()} reveal={answerId} className="flex flex-col divide-y divide-hairline">
      {roots.map((c) => (
        <Thread key={c.id} root={c} ctx={ctx} childrenOf={childrenOf} />
      ))}
    </FlipList>
  );
}
