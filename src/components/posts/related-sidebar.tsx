import Link from "next/link";
import { StatusBadge } from "@/components/posts/badges";
import { IconBook, IconPlus } from "@/components/ui/icons";
import { btn } from "@/components/ui/styles";

export type RelatedPost = { id: string; title: string; status: "open" | "solved" };

export function RelatedSidebar({
  steps = [],
  guide,
  related,
  askHref,
}: {
  steps?: { href: string; label: string }[];
  guide?: { id: string; title: string } | null;
  related: RelatedPost[];
  askHref: string;
}) {
  return (
    <aside aria-labelledby="related-title" className="flex flex-col gap-lg">
      <h2 id="related-title" className="text-section">
        More help
      </h2>

      {steps.length ? (
        <nav aria-labelledby="steps-title" className="rounded-sm bg-wood-soft px-lg py-md">
          <h3 id="steps-title" className="text-title font-bold">
            Jump to a step
          </h3>
          <ol className="mt-sm divide-y divide-hairline">
            {steps.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="flex min-h-target items-center py-sm text-ink no-underline hover:underline">
                  <span className="line-clamp-2">{s.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      {guide ? (
        <section aria-labelledby="side-guide-title" className="rounded-sm bg-wood-soft px-lg py-md">
          <h3 id="side-guide-title" className="text-title font-bold">
            Guide from this question
          </h3>
          <Link href={`/guides/${guide.id}`} className="mt-sm flex min-h-target items-center gap-sm font-semibold text-ink no-underline hover:underline">
            <IconBook size={18} className="shrink-0" />
            {guide.title}
          </Link>
        </section>
      ) : null}

      <section aria-labelledby="side-related-title" className="rounded-sm bg-wood-soft px-lg py-md">
        <h3 id="side-related-title" className="text-title font-bold">
          Posts with the same tags
        </h3>
        {related.length ? (
          <ul className="mt-sm divide-y divide-hairline">
            {related.map((r) => (
              <li key={r.id} className="flex flex-col items-start gap-xs py-sm">
                <Link href={`/posts/${r.id}`} className="flex min-h-target items-center font-semibold text-ink no-underline hover:underline">
                  {r.title}
                </Link>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-sm text-soil">No other posts share these tags yet.</p>
        )}
      </section>

      <section aria-labelledby="side-ask-title" className="flex flex-col items-start gap-sm">
        <h3 id="side-ask-title" className="text-title font-bold">
          Not quite your problem?
        </h3>
        <Link href={askHref} className={btn.secondary}>
          <IconPlus size={16} />
          Ask a similar question
        </Link>
      </section>
    </aside>
  );
}
