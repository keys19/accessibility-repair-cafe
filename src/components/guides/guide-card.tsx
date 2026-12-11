import type { GuideCardData } from "@/lib/guides";
import { tagSlug } from "@/lib/discover";
import { plural, timeAgo } from "@/lib/format";
import { SaveButton } from "@/components/posts/save-button";
import { UpvoteButton } from "@/components/posts/upvote-button";
import { ItemCard } from "@/components/posts/post-card";
import { IconBook } from "@/components/ui/icons";

export function GuideCard({
  guide,
  signedIn,
  matched = new Set<string>(),
  headingLevel = "h3",
  featured = false,
  extraMeta,
}: {
  guide: GuideCardData;
  signedIn: boolean;
  matched?: Set<string>;
  headingLevel?: "h2" | "h3";
  featured?: boolean;
  extraMeta?: React.ReactNode;
}) {
  const shown = featured ? 3 : 2;
  const more = guide.steps.length - shown;
  return (
    <ItemCard
      href={`/guides/${guide.id}`}
      title={guide.title}
      headingLevel={headingLevel}
      label={featured ? "Most helpful right now" : undefined}
      large={featured}
      authorName={guide.authorName}
      authorRole={guide.authorRole}
      time={`Updated ${timeAgo(guide.updatedAt)}`}
      status={
        <span className="inline-flex items-center gap-xs font-semibold text-ink">
          <IconBook size="1.25em" className="shrink-0" />
          Guide
          {guide.steps.length ? (
            <>
              <span aria-hidden="true">·</span>
              {plural(guide.steps.length, "step")}
            </>
          ) : null}
        </span>
      }
      body={
        guide.steps.length ? (
          <ol className="mt-xs flex list-decimal flex-col gap-xs pl-lg">
            {guide.steps.slice(0, shown).map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        ) : guide.excerpt ? (
          <p className="mt-xs line-clamp-2 max-w-measure text-soil">{guide.excerpt}</p>
        ) : null
      }
      tags={guide.tags.map((t) => ({ id: t.id, name: t.name, href: `/guides?tag=${tagSlug(t.name)}`, matched: matched.has(t.id) }))}
      tagPrefix="Guides tagged "
      save={<SaveButton itemType="guide" itemId={guide.id} itemTitle={guide.title} saved={guide.saved} signedIn={signedIn} />}
      upvote={<UpvoteButton itemType="guide" itemId={guide.id} count={guide.upvoteCount} upvoted={guide.upvoted} signedIn={signedIn} noun="guide" />}
      meta={
        <>
          {more > 0 ? <span>+ {plural(more, "more step")}</span> : null}
          {extraMeta}
        </>
      }
    />
  );
}
