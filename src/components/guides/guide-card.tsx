import Link from "next/link";
import type { GuideCardData } from "@/lib/guides";
import { timeAgo } from "@/lib/format";
import { RoleBadge, TagChip } from "@/components/posts/badges";
import { SaveButton } from "@/components/posts/save-button";
import { UpvoteButton } from "@/components/posts/upvote-button";
import { row } from "@/components/posts/post-card";
import { IconBook, IconClock } from "@/components/ui/icons";

export function GuideCard({
  guide,
  signedIn,
  matched = new Set<string>(),
  headingLevel = "h3",
  extraMeta,
}: {
  guide: GuideCardData;
  signedIn: boolean;
  matched?: Set<string>;
  headingLevel?: "h2" | "h3";
  extraMeta?: React.ReactNode;
}) {
  const Heading = headingLevel;
  return (
    <article className={row}>
      <div className="flex items-start justify-between gap-md">
        <p className="flex min-h-target flex-wrap items-center gap-x-sm gap-y-xs text-meta text-soil">
          <span className="inline-flex items-center gap-xs rounded-sm bg-cerulean px-sm py-[2px] text-label text-on-cerulean">
            <IconBook size={14} />
            Guide
          </span>
          <span className="font-semibold text-ink">{guide.authorName}</span>
          <RoleBadge role={guide.authorRole} />
          <span className="ml-xs inline-flex items-center gap-xs">
            <IconClock size={14} />
            Updated {timeAgo(guide.updatedAt)}
          </span>
        </p>
        <div className="relative z-10 -mr-sm shrink-0">
          <SaveButton itemType="guide" itemId={guide.id} itemTitle={guide.title} saved={guide.saved} signedIn={signedIn} />
        </div>
      </div>
      <Heading className="text-title text-balance">
        <Link href={`/guides/${guide.id}`} className="text-ink no-underline after:absolute after:inset-0 after:rounded-sm group-hover:underline">
          {guide.title}
        </Link>
      </Heading>
      {guide.excerpt ? <p className="mt-xs line-clamp-2 max-w-measure text-soil">{guide.excerpt}</p> : null}
      {guide.tags.length ? (
        <ul className="mt-sm flex flex-wrap gap-xs" aria-label="Tags">
          {guide.tags.map((t) => (
            <li key={t.id}>
              <TagChip name={t.name} matched={matched.has(t.id)} />
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-sm flex flex-wrap items-center gap-x-md gap-y-xs text-meta text-soil">
        <span className="relative z-10">
          <UpvoteButton itemType="guide" itemId={guide.id} count={guide.upvoteCount} upvoted={guide.upvoted} signedIn={signedIn} noun="guide" />
        </span>
        {extraMeta}
      </div>
    </article>
  );
}
