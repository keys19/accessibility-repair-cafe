import Link from "next/link";
import type { PostCardData } from "@/lib/data";
import { plural, timeAgo } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";
import { IconBook, IconChat, IconCheck, IconClock } from "@/components/ui/icons";
import { RoleBadge, StatusBadge, TagChip } from "./badges";
import { SaveButton } from "./save-button";
import { UpvoteButton } from "./upvote-button";

/** Lists of posts and guides: rows split by hairlines, no boxes. */
export const rowList = "flex flex-col divide-y divide-hairline";
/** A row lights up softly on hover; the negative margin keeps its text lined up with the page. */
export const row =
  "group relative -mx-sm rounded-sm px-sm py-md transition-colors duration-150 hover:bg-wood-soft sm:-mx-md sm:px-md";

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
  const Heading = headingLevel;
  return (
    // The whole row opens the post (a stretched title link); buttons and links inside sit above it.
    <article className={row}>
      <div className="flex items-start justify-between gap-md">
        <p className="flex min-h-target flex-wrap items-center gap-x-sm gap-y-xs text-meta text-soil">
          <Avatar name={post.authorName} size={24} anonymous={post.authorName === "Anonymous"} />
          <span className="font-semibold text-ink">{post.authorName}</span>
          <RoleBadge role={post.authorRole} />
          {post.communityName ? (
            <>
              <span aria-hidden="true">in</span>
              <Link href={`/groups/${post.communityId}`} className="relative z-10 text-soil hover:text-ink">
                {post.communityName}
              </Link>
            </>
          ) : null}
          <span className="ml-xs inline-flex items-center gap-xs">
            <IconClock size={14} />
            {timeAgo(post.updatedAt)}
          </span>
        </p>
        <div className="relative z-10 -mr-sm flex shrink-0 items-center gap-xs">
          <StatusBadge status={post.status} />
          <SaveButton itemType="post" itemId={post.id} itemTitle={post.title} saved={post.saved} signedIn={signedIn} />
        </div>
      </div>

      <Heading className="text-title text-balance">
        <Link href={`/posts/${post.id}`} className="text-ink no-underline after:absolute after:inset-0 after:rounded-sm group-hover:underline">
          {post.title}
        </Link>
      </Heading>

      {post.excerpt ? <p className="mt-xs line-clamp-2 max-w-measure text-soil">{post.excerpt}</p> : null}

      {post.tags.length ? (
        <ul className="mt-sm flex flex-wrap gap-xs" aria-label="Tags">
          {post.tags.map((t) => (
            <li key={t.id}>
              <TagChip name={t.name} matched={matched.has(t.id)} />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-sm flex flex-wrap items-center gap-x-md gap-y-xs text-meta text-soil">
        <span className="relative z-10">
          <UpvoteButton itemType="post" itemId={post.id} count={post.upvoteCount} upvoted={post.upvoted} signedIn={signedIn} />
        </span>
        {post.hasChosenFix ? (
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
            <IconBook size={16} />
            Guide
          </span>
        ) : null}
        {extraMeta}
      </div>
    </article>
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
