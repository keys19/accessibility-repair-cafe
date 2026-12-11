import Link from "next/link";
import type { PostCardData } from "@/lib/data";
import { tagSlug } from "@/lib/discover";
import { plural, timeAgo } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";
import { IconBook, IconChat, IconCheck, IconClock } from "@/components/ui/icons";
import { RoleBadge, StatusBadge, TagChip } from "./badges";
import { SaveButton } from "./save-button";
import { UpvoteButton } from "./upvote-button";

export const rowList = "post-list flex flex-col gap-lg pr-[9px] pb-[9px]";
export const row = "group post-card relative px-md py-md sm:px-lg";

export type CardTag = { id: string; name: string; href: string; matched?: boolean };

export function ItemCard({
  href,
  title,
  headingLevel = "h3",
  label,
  large = false,
  authorName,
  anonymous = false,
  authorRole,
  byline,
  time,
  status,
  body,
  tags,
  tagPrefix,
  save,
  upvote,
  meta,
}: {
  href: string;
  title: string;
  headingLevel?: "h2" | "h3";
  label?: string;
  large?: boolean;
  authorName: string;
  anonymous?: boolean;
  authorRole: string | null;
  byline?: React.ReactNode;
  time: string;
  status: React.ReactNode;
  body: React.ReactNode;
  tags: CardTag[];
  tagPrefix?: string;
  save: React.ReactNode;
  upvote: React.ReactNode;
  meta: React.ReactNode;
}) {
  const Heading = headingLevel;
  return (
    // The whole card opens the item: the title link stretches over it, and every other
    // link and button inside (save, upvote, tags, group) sits on top so it still works on its own.
    <article className={`${row} flex h-full cursor-pointer flex-col [&_:is(a,button):not([data-card-link])]:z-10`}>
      {save}
      {label ? <p className="section-label pr-[40px] text-left">{label}</p> : null}
      <div className="flex flex-wrap items-start justify-between gap-x-md pr-[40px]">
        <p className="flex min-h-target flex-wrap items-center gap-x-sm gap-y-xs text-meta text-soil">
          <Avatar name={authorName} size={24} anonymous={anonymous} />
          <span className="font-semibold text-ink">{authorName}</span>
          <RoleBadge role={authorRole} />
          {byline}
          <span className="ml-xs inline-flex items-center gap-xs">
            <IconClock size={14} />
            {time}
          </span>
        </p>
        <div className="flex min-h-target shrink-0 items-center text-meta">{status}</div>
      </div>

      <Heading className={`${large ? "text-section" : "text-title"} text-balance`}>
        <Link
          href={href}
          data-card-link
          className="text-ink no-underline group-hover:underline after:absolute after:inset-0 after:rounded-sm after:content-['']"
        >
          {title}
        </Link>
      </Heading>

      {body}

      {tags.length ? (
        <ul className="mt-sm flex flex-wrap gap-x-xs gap-y-sm" aria-label="Tags">
          {tags.map((t) => (
            <li key={t.id}>
              <TagChip name={t.name} matched={t.matched} href={t.href} prefix={tagPrefix} />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-x-md gap-y-xs pt-sm text-meta text-soil">
        {upvote}
        {meta}
      </div>
    </article>
  );
}

export function PostCard({
  post,
  matched = new Set<string>(),
  signedIn,
  headingLevel = "h3",
  extraMeta,
}: {
  post: PostCardData;
  matched?: Set<string>;
  signedIn: boolean;
  headingLevel?: "h2" | "h3";
  extraMeta?: React.ReactNode;
}) {
  return (
    <ItemCard
      href={`/posts/${post.id}`}
      title={post.title}
      headingLevel={headingLevel}
      authorName={post.authorName}
      anonymous={post.authorName === "Anonymous"}
      authorRole={post.authorRole}
      byline={
        post.communityName ? (
          <>
            <span aria-hidden="true">in</span>
            <Link href={`/groups/${post.communityId}`} className="relative text-soil hover:text-ink">
              {post.communityName}
            </Link>
          </>
        ) : null
      }
      time={timeAgo(post.updatedAt)}
      status={<StatusBadge status={post.status} />}
      body={post.excerpt ? <p className="mt-xs line-clamp-2 max-w-measure text-soil">{post.excerpt}</p> : null}
      tags={post.tags.map((t) => ({ id: t.id, name: t.name, href: `/discover?tag=${tagSlug(t.name)}`, matched: matched.has(t.id) }))}
      save={<SaveButton itemType="post" itemId={post.id} itemTitle={post.title} saved={post.saved} signedIn={signedIn} />}
      upvote={<UpvoteButton itemType="post" itemId={post.id} count={post.upvoteCount} upvoted={post.upvoted} signedIn={signedIn} />}
      meta={
        <>
          {post.status === "solved" ? null : post.hasChosenFix ? (
            <span className="flex items-center gap-xs font-semibold text-ink">
              <IconCheck size={16} />
              Has a fix
            </span>
          ) : post.fixCount ? (
            <span className="font-semibold text-ink">{plural(post.fixCount, "fix", "fixes")} shared</span>
          ) : post.status === "open" ? (
            <span>No fixes yet</span>
          ) : null}
          <span className="flex items-center gap-xs">
            <IconChat size={16} />
            {plural(post.commentCount, "reply", "replies")}
          </span>
          <span>{plural(post.viewCount, "view")}</span>
          {post.hasGuide ? (
            <span className="flex items-center gap-xs font-semibold text-ink">
              <IconBook size="1.25em" className="shrink-0" />
              Guide
            </span>
          ) : null}
          {extraMeta}
        </>
      }
    />
  );
}

export function PostCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-sm py-md">
      <div className="flex items-center gap-sm">
        <div className="skeleton size-6 rounded-full" />
        <div className="skeleton h-4 w-40 rounded-sm" />
      </div>
      <div className="skeleton h-6 w-3/4 rounded-sm" />
      <div className="skeleton h-4 w-full rounded-sm" />
      <div className="flex gap-xs">
        <div className="skeleton h-6 w-16 rounded-sm" />
        <div className="skeleton h-6 w-20 rounded-sm" />
      </div>
      <div className="skeleton h-4 w-1/2 rounded-sm" />
    </div>
  );
}

export function PostListSkeleton({ label = "Finding posts…", count = 3 }: { label?: string; count?: number }) {
  return (
    <div role="status">
      <p className="text-meta text-soil">{label}</p>
      <div className="divide-y divide-hairline">
        {Array.from({ length: count }, (_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
